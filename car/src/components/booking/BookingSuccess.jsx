import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';
import { Container, Button, Spinner, Row, Col, Card } from 'react-bootstrap';
import axios from 'axios';
import { API_BASE_URL } from "../../config";

const BookingSuccess = () => {
    const { tx_ref } = useParams();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [success, setSuccess] = useState(false);
    const [failed, setFailed] = useState(false);
    const [booking, setBooking] = useState(null);

    useEffect(() => {
        const verify = async () => {
            if (!tx_ref) {
                setLoading(false);
                setFailed(true);
                return;
            }

            try {
                const token = localStorage.getItem('token');
                const response = await axios.get(`${API_BASE_URL}/bookings/verify-bookings/${tx_ref}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.data.success && response.data.payment) {
                    setSuccess(true);
                    setBooking(response.data.payment);
                } else if (response.data.payment) {
                    setFailed(true);
                    setBooking(response.data.payment);
                } else {
                    setFailed(true);
                }
            } catch (error) {
                setFailed(true);
                console.error("Verification failed:", error);
            } finally {
                setLoading(false);
            }
        };
        verify();
    }, [tx_ref]);

    if (loading) {
        return (
            <Container className="py-5 text-center">
                <FaClock size={64} className="text-warning mb-4" />
                <h2>Verifying Payment...</h2>
                <p className="lead mb-4">Please wait while we confirm your transaction with Chapa.</p>
                <Spinner animation="border" variant="warning" />
            </Container>
        );
    }

    return (
        <Container className="py-5">
            {success && booking ? (
                <div className="booking-receipt-container mx-auto" style={{ maxWidth: '600px' }}>
                    <Card className="shadow-lg border-0 overflow-hidden">
                        <div className="bg-success text-white text-center py-4">
                            <FaCheckCircle size={50} className="mb-2" />
                            <h2>Payment Successful!</h2>
                            <p className="mb-0">Thank you for your booking</p>
                        </div>
                        <Card.Body className="p-4">
                            <h4 className="mb-4 border-bottom pb-2">Booking Receipt</h4>
                            <Row className="mb-3">
                                <Col xs={6} className="text-muted">Transaction ID:</Col>
                                <Col xs={6} className="text-end fw-bold">{tx_ref}</Col>
                            </Row>
                            <Row className="mb-3">
                                <Col xs={6} className="text-muted">Vehicle:</Col>
                                <Col xs={6} className="text-end fw-bold text-primary">
                                    {booking?.car?.make} {booking?.car?.model || 'Car'}
                                </Col>
                            </Row>
                            <Row className="mb-3">
                                <Col xs={6} className="text-muted">Rental Dates:</Col>
                                <Col xs={6} className="text-end fw-bold">
                                    {new Date(booking?.startDate).toLocaleDateString()} - {new Date(booking?.endDate).toLocaleDateString()}
                                </Col>
                            </Row>
                            <hr />
                            <Row className="mb-3">
                                <Col xs={6} className="text-muted">Amount Paid:</Col>
                                <Col xs={6} className="text-end fw-bold fs-5 text-success">${booking?.totalPrice}</Col>
                            </Row>

                            <div className="d-grid gap-2 mt-4">
                                <Button variant="primary" size="lg" onClick={() => navigate('/my-bookings')}>
                                    View My Bookings
                                </Button>
                                <Button variant="outline-secondary" onClick={() => window.print()}>
                                    Print Receipt
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </div>
            ) : (
                <div className="text-center py-5">
                    <FaTimesCircle size={64} className="text-danger mb-4" />
                    <h2>Payment Verification Failed</h2>
                    <p className="lead mb-4">
                        We couldn't verify your payment details. If you've been charged, please contact support with your Transaction ID: <strong>{tx_ref}</strong>
                    </p>
                    <div className="d-flex justify-content-center gap-2">
                        {booking?.paymentUrl && (
                            <Button variant="danger" onClick={() => window.location.href = booking.paymentUrl}>
                                Try Again
                            </Button>
                        )}
                        <Button variant="outline-primary" onClick={() => navigate('/')}>
                            Back to Home
                        </Button>
                    </div>
                </div>
            )}
        </Container>
    );
};

export default BookingSuccess;
