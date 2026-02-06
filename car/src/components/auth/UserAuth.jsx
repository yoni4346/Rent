import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Button, Container, Alert } from 'react-bootstrap';
import { FaUser, FaLock, FaEnvelope } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './UserAuth.css';

const UserAuth = () => {
  const [activeTab, setActiveTab] = useState('login');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [successMessage, setSuccessMessage] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');
    setLoading(true);

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        if (result.user.role === 'admin') {
          navigate('/admin');
        } else {
          navigate('/browse');
        }
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.log(err);
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const result = await register(formData.name, formData.email, formData.password);
      if (result.success) {
        // User requested: "not redirect to the user page"
        // We logout immediately so they stay here and can see the message (or login manually)
        logout();
        setSuccessMessage('Successfully registered! Please login.');
        setFormData({ name: '', email: '', password: '' });
        // Optional: Switch to login tab?
        // setActiveTab('login'); // Maybe better to let them see the message first on the register tab?
        // Actually, usually "Successfully registered" implies moving to login.
        // I will switch to LOGIN tab and show success message THERE.
        setActiveTab('login');
      } else {
        throw new Error(result.error);
      }
    } catch (err) {
      console.log(err);
      setError(err.message || 'Registration failed. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  const toggleView = (view) => {
    setActiveTab(view);
    setError('');
    setSuccessMessage(''); // Clear success message when switching manually
    setFormData({ name: '', email: '', password: '' });
  };

  return (
    <Container className="auth-page py-5">
      <div className="auth-container mx-auto">
        {activeTab === 'login' ? (
          <>
            <h2 className="text-center mb-4">{t('loginTitle')}</h2>

            {successMessage && <Alert variant="success">{successMessage}</Alert>}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleLogin}>
              <Form.Group className="mb-3">
                <Form.Label>{t('email')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaEnvelope />
                  </span>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>{t('password')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaLock />
                  </span>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 mb-3"
                disabled={loading}
              >
                {loading ? t('sending') : t('loginTitle').split(' ')[0]}
              </Button>

              <div className="text-center">
                <p className="mb-2">
                  <Button
                    variant="link"
                    className="p-0 text-decoration-none"
                    onClick={() => toggleView('reset')}
                  >
                    {t('forgotPassword')}
                  </Button>
                </p>
                <p className="mb-0">
                  {t('noAccount')}{' '}
                  <Button
                    variant="link"
                    className="p-0 text-decoration-none"
                    onClick={() => toggleView('register')}
                  >
                    {t('registerHere')}
                  </Button>
                </p>
              </div>
            </Form>
          </>
        ) : activeTab === 'register' ? (
          <>
            <h2 className="text-center mb-4">{t('registerTitle')}</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={handleRegister}>
              <Form.Group className="mb-3">
                <Form.Label>{t('fullName')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaUser />
                  </span>
                  <Form.Control
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>{t('email')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaEnvelope />
                  </span>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>

              <Form.Group className="mb-3">
                <Form.Label>{t('password')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaLock />
                  </span>
                  <Form.Control
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                  />
                </div>
                <Form.Text className="text-muted">
                  {t('passMin')}
                </Form.Text>
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 mb-3"
                disabled={loading}
              >
                {loading ? t('sending') : t('registerTitle').split(' ')[0]}
              </Button>

              <div className="text-center">
                <p className="mb-0">
                  {t('hasAccount')}{' '}
                  <Button
                    variant="link"
                    className="p-0 text-decoration-none"
                    onClick={() => toggleView('login')}
                  >
                    {t('loginHere')}
                  </Button>
                </p>
              </div>
            </Form>
          </>
        ) : (
          <>
            <h2 className="text-center mb-4">{t('resetPassword')}</h2>

            {successMessage && <Alert variant="success">{successMessage}</Alert>}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={async (e) => {
              e.preventDefault();
              setError('');
              setSuccessMessage('');
              setLoading(true);
              try {
                const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ email: formData.email }),
                });
                const data = await res.json();
                if (res.ok) {
                  setSuccessMessage(t('linkSent'));
                } else {
                  setError(data.error || 'Failed to send reset link');
                }
              } catch (err) {
                setError('Network error. Please try again.');
              } finally {
                setLoading(false);
              }
            }}>
              <Form.Group className="mb-3">
                <Form.Label>{t('email')}</Form.Label>
                <div className="input-group">
                  <span className="input-group-text">
                    <FaEnvelope />
                  </span>
                  <Form.Control
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </Form.Group>

              <Button
                variant="primary"
                type="submit"
                className="w-100 mb-3"
                disabled={loading}
              >
                {loading ? t('sending') : t('sendMessage')}
              </Button>

              <div className="text-center">
                <Button
                  variant="link"
                  className="p-0 text-decoration-none"
                  onClick={() => toggleView('login')}
                >
                  {t('loginHere')}
                </Button>
              </div>
            </Form>
          </>
        )}
      </div>
    </Container>
  );
};

export default UserAuth;