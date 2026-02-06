import { useState } from 'react';
import axios from 'axios';
import { Form, Button, Container, Row, Col, Alert, Card, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { FaEnvelope, FaPhone, FaMapMarkerAlt } from 'react-icons/fa';
import './ContactUsPage.css';
import { API_BASE_URL } from '../../config';

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError(null);

    try {
      await axios.post(`${API_BASE_URL}/contact`, formData);
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        phone: '',
        message: ''
      });
    } catch (err) {
      console.error('Contact error:', err);
      setError(err.response?.data?.error || 'Failed to send message. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="contact-us py-5">
      <Row className="mb-5">
        <Col className="text-center">
          <h1 className="display-4">{t('contactTitle')}</h1>
          <p className="lead text-muted">{t('getInTouch')}</p>
        </Col>
      </Row>

      <Row>
        <Col lg={5} className="mb-4">
          <div className="contact-info p-4 h-100">
            <h3 className="mb-4">{t('getInTouch')}</h3>

            <div className="d-flex mb-4">
              <div className="icon-box me-3">
                <FaEnvelope />
              </div>
              <div>
                <h5>{t('email')}</h5>
                <p>yotilahun1221@gmail.com</p>
              </div>
            </div>

            <div className="d-flex mb-4">
              <div className="icon-box me-3">
                <FaPhone />
              </div>
              <div>
                <h5>{t('phoneNumber')}</h5>
                <p>+251920379242</p>
              </div>
            </div>

            <div className="d-flex">
              <div className="icon-box me-3">
                <FaMapMarkerAlt />
              </div>
              <div>
                <h5>{t('addressLabel')}</h5>
                <p>ethiopia, bahr dar, CC 12345</p>
              </div>
            </div>
          </div>
        </Col>

        <Col lg={7}>
          <Card className="shadow-sm border-0 p-4 mb-4">
            <h3 className="mb-4">{t('sendUsMessage')}</h3>

            {submitted ? (
              <Alert variant="success" className="py-4 text-center">
                <h4 className="alert-heading">{t('thankYou')}</h4>
                <p>{t('messageSent')}</p>
                <hr />
                <Button variant="outline-success" onClick={() => setSubmitted(false)}>
                  {t('sendAnother')}
                </Button>
              </Alert>
            ) : (
              <>
                {error && <Alert variant="danger">{error}</Alert>}

                <Form onSubmit={handleSubmit}>
                  <Row>
                    <Col md={6} className="mb-3">
                      <Form.Label>{t('yourName')}</Form.Label>
                      <Form.Control
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                    <Col md={6} className="mb-3">
                      <Form.Label>{t('email')}</Form.Label>
                      <Form.Control
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                      />
                    </Col>
                  </Row>

                  <Form.Group className="mb-3">
                    <Form.Label>{t('phoneNumber')}</Form.Label>
                    <Form.Control
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4">
                    <Form.Label>{t('message')}</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={5}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Button
                    variant="primary"
                    type="submit"
                    size="lg"
                    className="px-5 w-100"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        {t('sending')}
                      </>
                    ) : t('sendMessage')}
                  </Button>
                </Form>
              </>
            )}
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default ContactUsPage;