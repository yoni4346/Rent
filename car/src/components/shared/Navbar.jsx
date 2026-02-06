import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FaUser, FaCar, FaBars, FaTimes } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './Navbar.css';
import { FaCog, FaGlobe } from 'react-icons/fa';
const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const { user, logout } = useAuth();
  const { t, toggleLanguage, language } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`navbar navbar-expand-lg fixed-top ${scrolled ? 'scrolled' : ''}`}>
      <div className="container">
        <Link className="navbar-brand" to="/browse">
          <FaCar className="me-2" /> RentACar
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          aria-expanded={isOpen}
          aria-label="Toggle navigation"
        >
          {isOpen ? <FaTimes /> : <FaBars />}
        </button>

        <div className={`collapse navbar-collapse ${isOpen ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            {!user && (
              <li className="nav-item">
                <Link
                  className={`nav-link ${location.pathname === '/' ? 'active' : ''}`}
                  to="/"
                  onClick={() => setIsOpen(false)}
                  id="home"
                >
                  {t('home')}
                </Link>
              </li>
            )}

            {/* Public Links */}
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/browse' ? 'active' : ''}`}
                to="/browse"
                onClick={() => setIsOpen(false)}
                id="browse"
              >
                {t('browse')}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/contact' ? 'active' : ''}`}
                to="/contact"
                onClick={() => setIsOpen(false)}
                id="contact"
              >
                {t('contact')}
              </Link>
            </li>
            <li className="nav-item">
              <Link
                className={`nav-link ${location.pathname === '/about' ? 'active' : ''}`}
                to="/about"
                onClick={() => setIsOpen(false)}
                id="about"
              >
                {t('about')}
              </Link>
            </li>

            {/* Show these routes only when user is logged in */}
            {user && (
              <>
                <li className="nav-item">
                  <Link
                    className={`nav-link ${location.pathname === '/my-bookings' ? 'active' : ''}`}
                    to="/my-bookings"
                    onClick={() => setIsOpen(false)}
                    id='booking'
                  >
                    {t('myBookings')}
                  </Link>
                </li>
                {user.role === 'admin' && (
                  <li className="nav-item">
                    <Link className="nav-link" to="/admin">
                      <FaCog className="me-1" /> {t('admin')}
                    </Link>
                  </li>
                )}
              </>
            )}
          </ul>

          <div className="d-flex">
            {user ? (
              <div className="d-flex align-items-center">
                <span className="me-3 text-white">{t('welcome')}, {user.name}</span>
                <button className="btn btn-danger me-2" onClick={handleLogout}>{t('logout')}</button>
              </div>
            ) : (
              <Link
                className="btn btn-outline-light me-2"
                to="/auth"
                onClick={() => setIsOpen(false)}
              >
                <FaUser className="me-2" /> {t('loginRegister')}
              </Link>
            )}

            <button
              className="btn btn-sm btn-info d-flex align-items-center"
              onClick={toggleLanguage}
              style={{ fontWeight: 'bold' }}
            >
              <FaGlobe className="me-1" />
              {language === 'en' ? 'EN' : language === 'am' ? 'አማ' : 'OM'}
            </button>
          </div>
        </div>
      </div>

    </nav>
  );
};

export default Navbar;