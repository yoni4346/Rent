import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col } from 'react-bootstrap';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './Homepage.css'
import bgImage1 from '../../assets/images/car1.webp';
import bgImage2 from '../../assets/images/car2.webp';
import bgImage3 from '../../assets/images/car3.webp';
import bgImage4 from '../../assets/images/car4.webp';
import bgImage5 from '../../assets/images/car5.jfif';
import bgImage6 from '../../assets/images/car6.jfif';
import bgImag7 from '../../assets/images/car7.jfif';
import bgImage8 from '../../assets/images/car8.jfif';

const backgroundImages = [bgImage1, bgImage2, bgImage3, bgImage4, bgImage5, bgImage6, bgImag7, bgImage8];
const Homepage = () => {
  const [currentBgIndex, setCurrentBgIndex] = useState(0);
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/browse');
      }
    }
  }, [user, navigate]);

  const nextBackground = () => {
    setCurrentBgIndex((prevIndex) => (prevIndex + 1) % backgroundImages.length);
  };

  const prevBackground = () => {
    setCurrentBgIndex((prevIndex) => (prevIndex - 1 + backgroundImages.length) % backgroundImages.length);
  };

  useEffect(() => {
    const timer = setTimeout(nextBackground, 5000);
    return () => clearTimeout(timer);
  }, [currentBgIndex]);

  return (
    <div className="homepage">
      <section className="hero-section">
        {/* Background Image Slider */}
        <div className="background-slider">
          {backgroundImages.map((image, index) => (
            <div
              key={index}
              className={`background-image ${index === currentBgIndex ? 'active' : ''}`}
              style={{ backgroundImage: `url(${image})` }}
            />
          ))}
        </div>
        <div className="hero-overlay"></div>

        <Container className="hero-container d-flex align-items-center justify-content-center min-vh-100">
          <div className="hero-content text-center">
            <div className="hero-glass-panel p-5">
              <h1 className="hero-title-main">
                CAR RENTAL <span className="accent-text">SYSTEM</span>
              </h1>
              <p className="hero-subtitle-main">
                {t('heroSubtitle')}
              </p>
              <div className="mt-5">
                <button
                  className="btn-neon"
                  onClick={() => navigate('/browse')}
                >
                  RENT NOW
                </button>
              </div>
            </div>
          </div>
        </Container>

        {/* Navigation Arrows */}
        <button className="nav-arrow prev-arrow" onClick={prevBackground}>
          <FaChevronLeft />
        </button>
        <button className="nav-arrow next-arrow" onClick={nextBackground}>
          <FaChevronRight />
        </button>
      </section>
    </div>
  );
};

export default Homepage;