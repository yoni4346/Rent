// src/components/booking/BookingSystem.jsx
import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { Form, Button, Card, Container, Row, Col, Alert, Spinner } from 'react-bootstrap';
import { FaCalendarAlt, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import './BookingSystem.css';
import { API_BASE_URL } from '../../config';

const BookingSystem = () => {
    const { id: carId } = useParams(); // Rename id to carId for clarity
    const navigate = useNavigate();
    const { user } = useAuth(); // Get the logged-in user

    // State for car data
    const [car, setCar] = useState(null);

    // State for form inputs
    const [maxDate, setMaxDate] = useState(null);
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [formData, setFormData] = useState({
        phone: '',
        address: '',
        gender: 'Male', // Default value
    });

    // State for UI feedback
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showReview, setShowReview] = useState(false); // New state for review step

    // Fetch car details when the component mounts
    useEffect(() => {
        if (!carId || carId === 'undefined') {
            console.warn('Invalid carId, skipping fetch:', carId);
            return;
        }

        const fetchCar = async () => {
            try {
                const res = await axios.get(`${API_BASE_URL}/cars/${carId}`);
                setCar(res.data);

                const Car_Date = await axios.get(
                    `${API_BASE_URL}/bookings/Get-All-Bookings-Cars/${carId}`
                );

                if (Car_Date.data.success && Car_Date.data.data) {
                    const start_dates = Car_Date.data.data.startDate;
                    const now_date = new Date();
                    now_date.setDate(now_date.getDate() + 2);

                    const start_date = new Date(start_dates);

                    if (start_date > now_date) {
                        setMaxDate(start_date);
                    } else {
                        setMaxDate(null);
                    }
                }

            } catch (err) {
                setError('Could not find the car.');
            } finally {
                setLoading(false);
            }
        };

        fetchCar();
    }, [carId]);



    const handleFormChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleProceedToReview = (e) => {
        e.preventDefault();
        setError('');

        if (!user) {
            setError('Please login to book a car.');
            return;
        }

        const missingFields = [];
        if (!startDate) missingFields.push('Pickup Date');
        if (!endDate) missingFields.push('Return Date');
        if (!formData.phone) missingFields.push('Phone Number');
        if (!formData.address) missingFields.push('Full Address');

        if (missingFields.length > 0) {
            setError(`Please fill in the following required fields: ${missingFields.join(', ')}.`);
            return;
        }

        // Calculate total days and price for display
        const diffTime = Math.abs(endDate - startDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        if (diffDays <= 0) {
            setError('End date must be after start date.');
            return;
        }

        setShowReview(true);
    };

    const handleConfirmBooking = async () => {
        setLoading(true);
        setError('');

        const bookingData = {
            carId: car._id,
            startDate,
            endDate,
            ...formData,
        };

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(`${API_BASE_URL}/bookings`, bookingData, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const { paymentUrl } = response.data;

            if (!paymentUrl) {
                throw new Error("Payment URL missing from response.");
            }

            window.location.href = paymentUrl;

        } catch (err) {
            setError(err.response?.data?.error || 'Booking failed. Please try again.');
            setShowReview(false); // Go back to edit if it fails
        } finally {
            setLoading(false);
        }
    };

    // --- RENDER LOGIC ---

    if (loading && !car) {
        return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    }

    if (error && !car) {
        return <Container className="text-center py-5"><Alert variant="danger">{error}</Alert></Container>;
    }

    // Helper to calculate summary data
    const totalDays = startDate && endDate ? Math.ceil(Math.abs(endDate - startDate) / (1000 * 60 * 60 * 24)) : 0;
    const totalPrice = totalDays * (car?.price || 0);

    return (
        <Container className="booking-system py-5">
            <Button
                variant="link"
                className="mb-4 text-decoration-none d-flex align-items-center gap-2 p-0"
                onClick={() => navigate(-1)}
            >
                <FaArrowLeft /> Back to Details
            </Button>

            <Row>
                <Col lg={5} className="mb-4">
                    <Card className="car-summary-card shadow-sm border-0">
                        {car?.image && (
                            <Card.Img variant="top" src={car.image} alt={car.make} style={{ height: '200px', objectFit: 'cover' }} />
                        )}
                        <Card.Body>
                            <h4>{car?.make} {car?.model}</h4>
                            <p className="text-muted">{car?.year} | {car?.transmission}</p>
                            <hr />
                            <div className="d-flex justify-content-between align-items-center">
                                <span>Daily Rate:</span>
                                <strong>${car?.price}</strong>
                            </div>
                            {startDate && endDate && (
                                <>
                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                        <span>Duration:</span>
                                        <strong>{totalDays} days</strong>
                                    </div>
                                    <div className="d-flex justify-content-between align-items-center mt-3 pt-3 border-top">
                                        <h5 className="mb-0">Estimated Total:</h5>
                                        <h5 className="mb-0 text-primary">${totalPrice}</h5>
                                    </div>
                                </>
                            )}
                        </Card.Body>
                    </Card>
                </Col>

                <Col lg={7}>
                    <Card className="booking-form-card shadow-sm border-0 bg-light">
                        <Card.Body className="p-4">
                            {!showReview ? (
                                <>
                                    <h3 className="mb-4">Complete Your Information</h3>
                                    {error && <Alert variant="danger">{error}</Alert>}
                                    <Form onSubmit={handleProceedToReview} noValidate>
                                        <h5 className="mb-3">User Information</h5>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Full Name</Form.Label>
                                            <Form.Control type="text" value={user ? user.name : ''} readOnly disabled className="bg-white" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Email Address</Form.Label>
                                            <Form.Control type="email" value={user ? user.email : ''} readOnly disabled className="bg-white" />
                                        </Form.Group>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Phone Number</Form.Label>
                                            <Form.Control type="tel" name="phone" value={formData.phone} onChange={handleFormChange} required placeholder="09xxxxxxxx" />
                                        </Form.Group>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label>Gender</Form.Label>
                                                    <Form.Select name="gender" value={formData.gender} onChange={handleFormChange}>
                                                        <option>Male</option>
                                                        <option>Female</option>
                                                        <option>Other</option>
                                                    </Form.Select>
                                                </Form.Group>
                                            </Col>
                                        </Row>
                                        <Form.Group className="mb-3">
                                            <Form.Label>Full Address</Form.Label>
                                            <Form.Control as="textarea" rows={2} name="address" value={formData.address} onChange={handleFormChange} required placeholder="Your delivery location..." />
                                        </Form.Group>

                                        <hr className="my-4" />
                                        <h5 className="mb-3">Rental Dates</h5>
                                        <Row>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label className="d-block">Pickup Date</Form.Label>
                                                    <DatePicker
                                                        selected={startDate}
                                                        onChange={date => setStartDate(date)}
                                                        minDate={new Date()}
                                                        maxDate={maxDate}
                                                        className="form-control"
                                                        placeholderText="Select date"
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                            <Col md={6}>
                                                <Form.Group className="mb-3">
                                                    <Form.Label className="d-block">Return Date</Form.Label>
                                                    <DatePicker
                                                        selected={endDate}
                                                        onChange={date => setEndDate(date)}
                                                        minDate={startDate || new Date()}
                                                        maxDate={maxDate}
                                                        className="form-control"
                                                        placeholderText="Select date"
                                                        required
                                                    />
                                                </Form.Group>
                                            </Col>
                                        </Row>

                                        <Button variant="primary" type="submit" size="lg" className="w-100 mt-4 py-3 fw-bold">
                                            Review My Booking
                                        </Button>
                                    </Form>
                                </>
                            ) : (
                                <div className="review-summary">
                                    <h3 className="mb-4">Review Your Booking</h3>
                                    {error && <Alert variant="danger">{error}</Alert>}

                                    <div className="summary-details bg-white rounded p-3 mb-4 shadow-sm">
                                        <Row className="mb-2">
                                            <Col sm={4} className="text-muted">Customer:</Col>
                                            <Col sm={8}><strong>{user?.name}</strong></Col>
                                        </Row>
                                        <Row className="mb-2">
                                            <Col sm={4} className="text-muted">Contact:</Col>
                                            <Col sm={8}><strong>{formData.phone}</strong></Col>
                                        </Row>
                                        <Row className="mb-2">
                                            <Col sm={4} className="text-muted">Address:</Col>
                                            <Col sm={8}><strong>{formData.address}</strong></Col>
                                        </Row>
                                        <hr />
                                        <Row className="mb-2">
                                            <Col sm={4} className="text-muted">Rental Period:</Col>
                                            <Col sm={8}>
                                                <strong>
                                                    {startDate.toLocaleDateString()} to {endDate.toLocaleDateString()}
                                                    <br />
                                                    <small className="text-primary">({totalDays} days total)</small>
                                                </strong>
                                            </Col>
                                        </Row>
                                    </div>

                                    <div className="d-flex flex-column gap-3">
                                        <Button
                                            variant="success"
                                            size="lg"
                                            className="w-100 py-3 fw-bold shadow"
                                            onClick={handleConfirmBooking}
                                            disabled={loading}
                                        >
                                            {loading ? <Spinner size="sm" className="me-2" /> : <FaCheckCircle className="me-2" />}
                                            {loading ? 'Processing...' : 'Proceed to Payment'}
                                        </Button>
                                        <Button
                                            variant="outline-secondary"
                                            onClick={() => setShowReview(false)}
                                            disabled={loading}
                                        >
                                            Change Information
                                        </Button>
                                    </div>

                                    <p className="text-center text-muted mt-4 small">
                                        By clicking "Proceed to Payment", you will be redirected to our secure payment provider (Chapa).
                                    </p>
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
};

export default BookingSystem;
