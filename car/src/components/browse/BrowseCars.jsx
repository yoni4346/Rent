
// import { useState, useEffect } from 'react';
// import { Link } from 'react-router-dom';
// import { Form, Row, Col, Card, Button, Container, Spinner, Alert } from 'react-bootstrap';
// import { FaFilter, FaCar } from 'react-icons/fa';
// import axios from 'axios';
// import './BrowseCars.css';

// const BrowseCars = () => {
//     const [cars, setCars] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [error, setError] = useState('');
//     const [filter, setFilter] = useState({
//         type: '',
//         priceRange: '',
//         transmission: ''
//     });

//     useEffect(() => {
//         const fetchCars = async () => {
//             try {
//                 setLoading(true);
//                 const res = await axios.get('http://localhost:5000/api/cars');
//                 setCars(res.data);
//             } catch (err) {
//                 setError('Could not fetch cars from the server. Please try again later.');
//                 console.error(err);
//             } finally {
//                 setLoading(false);
//             }
//         };
//         fetchCars();
//     }, []); // Empty array ensures this runs only once on component mount

//     const filteredCars = cars.filter(car => {
//         return (
//             (filter.type === '' || car.type === filter.type) &&
//             (filter.transmission === '' || car.transmission === filter.transmission) &&
//             (filter.priceRange === '' ||
//                 (filter.priceRange === '0-50' && car.price <= 50) ||
//                 (filter.priceRange === '50-100' && car.price > 50 && car.price <= 100) ||
//                 (filter.priceRange === '100+' && car.price > 100)
//             )
//         );
//     });

//     // --- UI Logic ---
//     if (loading) {
//         return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
//     }

//     if (error) {
//         return <Container className="text-center py-5"><Alert variant="danger">{error}</Alert></Container>;
//     }

//     return (
//         <Container className="browse-cars py-5">
//             <h1 className="text-center mb-5">Browse Our Fleet</h1>
//             <Row>
//                 <Col md={3} className="mb-4">
//                     {/* ... Your filter card JSX remains the same ... */}
//                 </Col>
//                 <Col md={9}>
//                     <Row xs={1} md={2} lg={3} className="g-4">
//                         {filteredCars.length > 0 ? (
//                             filteredCars.map(car => (
//                                 // Use car._id from MongoDB as the key
//                                 <Col key={car._id}>
//                                     <Card className="h-100 car-card">
//                                         <Card.Img variant="top" src={car.image} />
//                                         <Card.Body>
//                                             <Card.Title>{car.make} {car.model}</Card.Title>
//                                             <Card.Text className="text-primary fw-bold">${car.price}/day</Card.Text>
//                                             <div className="car-features mb-3">
//                                                 <span className="badge bg-secondary me-2">{car.transmission}</span>
//                                                 <span className="badge bg-secondary me-2">{car.seats} seats</span>
//                                                 <span className="badge bg-secondary">{car.type}</span>
//                                             </div>
//                                             {/* Use car._id for the link */}
//                                             <Link to={`/cars/${car._id}`} className="btn btn-primary w-100">
//                                                 View Details
//                                             </Link>
//                                         </Card.Body>
//                                     </Card>
//                                 </Col>
//                             ))
//                         ) : (
//                             <Col className="text-center py-5">
//                                 <FaCar size={48} className="mb-3 text-muted" />
//                                 <h4>No cars match your filters</h4>
//                             </Col>
//                         )}
//                     </Row>
//                 </Col>
//             </Row>
//         </Container>
//     );
// };

// export default BrowseCars;

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Form, Row, Col, Card, Button, Container, Spinner, Alert } from 'react-bootstrap';
import { FaFilter, FaCar, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { useLanguage } from '../../context/LanguageContext';
import './BrowseCars.css';
import { API_BASE_URL } from '../../config';

const BrowseCars = () => {
    const { t } = useLanguage();
    const [cars, setCars] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState({
        type: '',
        priceRange: '',
        transmission: ''
    });

    useEffect(() => {
        const fetchCars = async () => {
            try {
                setLoading(true);
                const res = await axios.get(`${API_BASE_URL}/cars`);
                setCars(res.data);
            } catch (err) {
                setError('Could not fetch cars from the server. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchCars();
    }, []); // Empty array ensures this runs only once on component mount

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilter(prevFilter => ({ ...prevFilter, [name]: value }));
    };

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
    };

    const handleResetFilters = () => {
        setFilter({ type: '', priceRange: '', transmission: '' });
        setSearchTerm('');
    };

    const filteredCars = cars.filter(car => {
        // Search term filter (checks make and model)
        const matchesSearchTerm = `${car.make} ${car.model}`
            .toLowerCase()
            .includes(searchTerm.toLowerCase());

        // Dropdown filters
        const matchesType = filter.type === '' || car.type === filter.type;
        const matchesTransmission = filter.transmission === '' || car.transmission === filter.transmission;
        const matchesPriceRange =
            filter.priceRange === '' ||
            (filter.priceRange === '0-50' && car.price <= 50) ||
            (filter.priceRange === '50-100' && car.price > 50 && car.price <= 100) ||
            (filter.priceRange === '100+' && car.price > 100);

        return matchesSearchTerm && matchesType && matchesTransmission && matchesPriceRange && car.available;
    });

    if (loading) {
        return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    }

    if (error) {
        return <Container className="text-center py-5"><Alert variant="danger">{error}</Alert></Container>;
    }

    return (
        <Container className="browse-cars py-5">
            <h1 className="text-center mb-5">{t('browseFleet')}</h1>
            <Row>
                <Col md={3} className="mb-4">
                    <Card className="filter-card">
                        <Card.Body>
                            <Card.Title className="d-flex align-items-center">
                                <FaFilter className="me-2" /> {t('filters')}
                            </Card.Title>
                            <hr />
                            <Form>
                                <Form.Group className="mb-3" controlId="search">
                                    <Form.Label><FaSearch /> {t('search')}</Form.Label>
                                    <Form.Control
                                        type="text"
                                        placeholder={t('placeholderSearch')}
                                        value={searchTerm}
                                        onChange={handleSearchChange}
                                    />
                                </Form.Group>

                                <Form.Group className="mb-3" controlId="carType">
                                    <Form.Label>{t('type')}</Form.Label>
                                    <Form.Select name="type" value={filter.type} onChange={handleFilterChange}>
                                        <option value="">{t('all')}</option>
                                        <option value="Sedan">{t('all') === 'ሁሉም' ? 'ሰዳን' : 'Sedan'}</option>
                                        <option value="SUV">{t('all') === 'ሁሉም' ? 'ኤስ.ዩ.ቪ' : 'SUV'}</option>
                                        <option value="Hatchback">{t('all') === 'ሁሉም' ? 'ሃችባክ' : 'Hatchback'}</option>
                                        <option value="Truck">{t('all') === 'ሁሉም' ? 'ትራክ' : 'Truck'}</option>
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-3" controlId="priceRange">
                                    <Form.Label>{t('priceRange')}</Form.Label>
                                    <Form.Select name="priceRange" value={filter.priceRange} onChange={handleFilterChange}>
                                        <option value="">{t('all')}</option>
                                        <option value="0-50">$0 - $50</option>
                                        <option value="50-100">$50 - $100</option>
                                        <option value="100+">$100+</option>
                                    </Form.Select>
                                </Form.Group>

                                <Form.Group className="mb-4" controlId="transmission">
                                    <Form.Label>{t('transmission')}</Form.Label>
                                    <Form.Select name="transmission" value={filter.transmission} onChange={handleFilterChange}>
                                        <option value="">{t('all')}</option>
                                        <option value="Automatic">{t('all') === 'ሁሉም' ? 'አውቶማቲክ' : 'Automatic'}</option>
                                        <option value="Manual">{t('all') === 'ሁሉም' ? 'ማኑዋል' : 'Manual'}</option>
                                    </Form.Select>
                                </Form.Group>

                                <Button variant="secondary" className="w-100" onClick={handleResetFilters}>
                                    {t('reset')}
                                </Button>
                            </Form>
                        </Card.Body>
                    </Card>
                </Col>
                <Col md={9}>
                    <Row xs={1} md={2} lg={3} className="g-4">
                        {filteredCars.length > 0 ? (
                            filteredCars.map(car => (
                                <Col key={car._id}>
                                    <Card className="h-100 car-card">
                                        <Card.Img variant="top" src={car.image} alt={`${car.make} ${car.model}`} />
                                        <Card.Body className="d-flex flex-column">
                                            <Card.Title>{car.make} {car.model}</Card.Title>
                                            <Card.Text className="text-primary fw-bold">${car.price}/day</Card.Text>
                                            <div className="car-features mb-2">
                                                <span className={`badge ${car.available ? 'bg-success' : 'bg-danger'} me-2`}>
                                                    {car.available ? t('available') : t('unavailable')}
                                                </span>
                                            </div>
                                            <div className="car-features mb-3">
                                                <span className="badge bg-secondary me-2">{car.transmission}</span>
                                                <span className="badge bg-secondary me-2">{car.seats} seats</span>
                                                <span className="badge bg-secondary">{car.type}</span>
                                            </div>
                                            <Link
                                                to={`/cars/${car._id}`}
                                                className={`btn ${car.available ? 'btn-primary' : 'btn-outline-secondary'} w-100 mt-auto`}
                                            >
                                                {car.available ? t('viewDetails') : `${t('viewDetails')} (${t('unavailable')})`}
                                            </Link>
                                        </Card.Body>
                                    </Card>
                                </Col>
                            ))
                        ) : (
                            <Col xs={12} className="text-center py-5">
                                <FaCar size={48} className="mb-3 text-muted" />
                                <h4>{t('noMatch')}</h4>
                                <p className="text-muted">{t('tryAdjusting')}</p>
                            </Col>
                        )}
                    </Row>
                </Col>
            </Row>
        </Container>
    );
};

export default BrowseCars;
