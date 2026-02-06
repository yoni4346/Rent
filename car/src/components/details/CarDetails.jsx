// import { useParams, Link } from 'react-router-dom';
// import { Row, Col, Card, Button, Container, ListGroup, Badge } from 'react-bootstrap';
// import { FaCar, FaGasPump, FaCogs, FaUsers, FaCalendarAlt } from 'react-icons/fa';
// import carData from '../../data/carData';
// import './CarDetails.css';

// const CarDetails = () => {
//   const { id } = useParams();
//   const car = carData.find(car => car.id === parseInt(id));

//   if (!car) {
//     return (
//       <Container className="py-5 text-center">
//         <h2>Car not found</h2>
//         <Link to="/browse" className="btn btn-primary mt-3">
//           Browse Available Cars
//         </Link>
//       </Container>
//     );
//   }

// src/components/details/CarDetails.jsx
// src/components/details/CarDetails.jsx

import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Row, Col, Card, Button, Container, ListGroup, Badge, Spinner, Alert } from 'react-bootstrap';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './CarDetails.css';
import { API_BASE_URL } from '../../config';

// --- THE FIX: Import all the icons you are using from react-icons/fa ---
import { FaCar, FaGasPump, FaCogs, FaUsers, FaCalendarAlt } from 'react-icons/fa';


const CarDetails = () => {
    const { t } = useLanguage();
    const { id } = useParams();
    const [car, setCar] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCarDetails = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_BASE_URL}/cars/${id}`);
                setCar(res.data);
            } catch (err) {
                setError('Could not find the requested car.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCarDetails();
    }, [id]);

    if (loading) {
        return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    }

    if (error || !car) {
        return (
            <Container className="py-5 text-center">
                <Alert variant="danger">{error || t('carNotFound')}</Alert>
                <Link to="/browse" className="btn btn-primary mt-3">
                    {t('backToBrowse')}
                </Link>
            </Container>
        );
    }

    const { user } = useAuth();

    // Now this JSX will work because all the Fa... icons have been imported.
    return (
        <Container className="car-details py-5">
            <Row>
                <Col lg={6} className="mb-4">
                    <div className="car-image-container">
                        <img src={car.image} alt={`${car.make} ${car.model}`} className="img-fluid rounded" />
                    </div>
                </Col>
                <Col lg={6}>
                    <Card className="details-card">
                        <Card.Body>
                            <h2 className="mb-3">{car.make} {car.model}</h2>
                            <h4 className="text-primary mb-4">${car.price} <small className="text-muted">/ day</small></h4>

                            <ListGroup variant="flush" className="mb-4">
                                <ListGroup.Item className="d-flex align-items-center">
                                    <FaCar className="me-3 text-muted" />
                                    <span>{t('type')}: <strong>{car.type}</strong></span>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex align-items-center">
                                    <FaGasPump className="me-3 text-muted" />
                                    <span>{t('fuel')}: <strong>{car.fuelType}</strong></span>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex align-items-center">
                                    <FaCogs className="me-3 text-muted" />
                                    <span>{t('transmission')}: <strong>{car.transmission}</strong></span>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex align-items-center">
                                    <FaUsers className="me-3 text-muted" />
                                    <span>{t('seats')}: <strong>{car.seats}</strong></span>
                                </ListGroup.Item>
                                <ListGroup.Item className="d-flex align-items-center">
                                    <Badge bg={car.available ? "success" : "danger"} className="me-3">
                                        {car.available ? t('available') : t('unavailable')}
                                    </Badge>
                                </ListGroup.Item>
                            </ListGroup>

                            {car.features && car.features.length > 0 && (
                                <div className="features-section mb-4">
                                    <h5>{t('features')}</h5>
                                    <div className="d-flex flex-wrap gap-2">
                                        {car.features.map((feature, index) => (
                                            <Badge key={index} bg="info">
                                                {feature}
                                            </Badge>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="d-grid gap-2">
                                <Button
                                    as={Link}
                                    to={`/book/${car._id}`}
                                    variant="primary"
                                    size="lg"
                                    disabled={!car.available}
                                >
                                    <FaCalendarAlt className="me-2" />
                                    {car.available ? (user ? t('bookNow') : t('loginToBook')) : t('unavailable')}
                                </Button>
                                <Button as={Link} to="/browse" variant="outline-secondary">
                                    {t('backToBrowse')}
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col >
            </Row >
        </Container >
    );
};

export default CarDetails;