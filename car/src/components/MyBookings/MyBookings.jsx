// src/components/MyBookings/MyBookings.jsx
import { useState, useEffect } from 'react';
import { Table, Button, Container, Card, Alert, Spinner } from 'react-bootstrap';
import { FaTrash, FaCar } from 'react-icons/fa';
import { MdDone } from 'react-icons/md';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import './MyBookings.css';
import { API_BASE_URL } from '../../config';

const MyBookings = () => {
    const { user } = useAuth();
    const { t } = useLanguage();
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');


    useEffect(() => {
        const fetchMyBookings = async () => {
            if (!user) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const token = localStorage.getItem('token');
                const config = {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                };
                const res = await axios.get(`${API_BASE_URL}/bookings/my-bookings`, config);
                setBookings(res.data);
            } catch (err) {
                setError('Failed to fetch your bookings. Please try again later.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchMyBookings();
    }, [user]);

    const handleCancel = async (bookingId) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            // 1. Get cancellation details (this calculates penalty etc on backend or we just trigger it)
            // But wait, the original code called canceled-bookings first. 
            // In my updated controller, updateBookings handles everything.

            const ress = await axios.put(`${API_BASE_URL}/bookings/canceled-bookings/${bookingId}`, {}, config);
            if (ress.data.success) {
                const p = ress.data.booking.totalPrice * 10
                const Penalty = p / 100
                const Refund_amount = ress.data.booking.totalPrice - Penalty

                const res = await axios.put(`${API_BASE_URL}/bookings/update-bookings/${bookingId}`, {
                    Penalty,
                    Refund_amount,
                    action: "cancel"
                }, config);

                if (res.data.success) {
                    const resFetch = await axios.get(`${API_BASE_URL}/bookings/my-bookings`, config);
                    setBookings(resFetch.data);
                }
            } else {
                setError('Could not process cancellation.');
            }
        } catch (err) {
            console.error("Cancel error:", err);
            setError(err.response?.data?.message || 'Could not cancel the booking.');
        } finally {
            setLoading(false);
        }
    };

    const handleDone = async (bookingId) => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };

            const Booking_Data = await axios.put(`${API_BASE_URL}/bookings/canceled-bookings/${bookingId}`, {}, config);
            if (Booking_Data.data.success) {
                const Car_Data = await axios.get(`${API_BASE_URL}/cars/${Booking_Data.data.booking.car}`);

                const endDate = new Date(Booking_Data.data.booking.endDate);
                const today = new Date();

                let extraDays = 0;
                let extraAmount = 0;
                let totalPenalty = 0;

                if (today > endDate) {
                    const diffMs = today - endDate;
                    extraDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
                    const penaltyPercent = 10;
                    totalPenalty = ((Booking_Data.data.booking.totalPrice || 0) * penaltyPercent / 100) * extraDays;
                    const extraAmountPerDay = Car_Data.data.price || 0;
                    extraAmount = extraDays * extraAmountPerDay;
                }

                const res = await axios.put(`${API_BASE_URL}/bookings/update-bookings/${bookingId}`, {
                    Penalty: totalPenalty,
                    Extra_amount: extraAmount,
                    Refund_amount: 0,
                    action: "complete"
                }, config);

                if (res.data.success) {
                    const resFetch = await axios.get(`${API_BASE_URL}/bookings/my-bookings`, config);
                    setBookings(resFetch.data);
                }
            } else {
                setError('Could not process completion.');
            }
        } catch (err) {
            console.error("Done error:", err);
            setError(err.response?.data?.message || 'Could not complete the booking.');
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <Container className="my-bookings py-5 text-center">
                <Alert variant="warning">Please login to view your bookings.</Alert>
            </Container>
        );
    }

    if (loading) {
        return <Container className="text-center py-5"><Spinner animation="border" /></Container>;
    }

    if (error) {
        return <Container className="text-center py-5"><Alert variant="danger">{error}</Alert></Container>;
    }

    return (
        <>
            <Container className="my-bookings py-5" >
                <h1 className="mb-4">{t('activeBookings')}</h1>

                {bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'Completed').length === 0 ? (
                    <Card className="text-center py-5">
                        <FaCar size={48} className="mb-3 text-muted mx-auto" />
                        <h4>{t('noActiveBookings')}</h4>
                        <p className="text-muted">{t('noActiveDesc')}</p>
                        <Button href="/browse" variant="primary" className="mt-3">
                            {t('browse')}
                        </Button>
                    </Card>
                ) : (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>{t('car')}</th>
                                    <th>{t('rentalDates')}</th>
                                    <th>{t('totalPrice')}</th>
                                    <th>{t('status')}</th>
                                    <th>{t('actions')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map(booking => (
                                    booking.status !== 'Cancelled' && booking.status !== 'Completed' &&
                                    <tr key={booking._id}>
                                        <td>
                                            {booking.car ? (
                                                <div className="d-flex align-items-center">
                                                    <img
                                                        src={booking.car.image}
                                                        alt={`${booking.car.make} ${booking.car.model}`}
                                                        className="booking-car-image me-3"
                                                    />
                                                    <div>
                                                        <strong>{booking.car.make} {booking.car.model}</strong>
                                                        <div className="text-muted">${booking.car.price}/{t('all') === 'ሁሉም' ? 'ቀን' : 'day'}</div>
                                                    </div>
                                                </div>
                                            ) : (
                                                t('carInfoNotAvail')
                                            )}
                                        </td>
                                        <td>
                                            {new Date(booking.startDate).toLocaleDateString()} - {' '}
                                            {new Date(booking.endDate).toLocaleDateString()}
                                        </td>
                                        <td>${booking.totalPrice}</td>
                                        <td>
                                            <span className={`badge ${booking.status === 'Confirmed' ? 'bg-success' : 'bg-secondary'}`}>
                                                {booking.status === 'Confirmed' ? (t('all') === 'ሁሉም' ? 'የተረጋገጠ' : 'Confirmed') : booking.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className='d-flex gap-2'>
                                                {booking.status === 'Confirmed' && (
                                                    <Button
                                                        variant="danger"
                                                        size="sm"
                                                        onClick={() => handleCancel(booking._id)}
                                                        className="d-flex align-items-center gap-1"
                                                    >
                                                        <FaTrash size={12} /> {t('cancelBooking')}
                                                    </Button>
                                                )}
                                                {booking.status === 'Confirmed' && (
                                                    <Button
                                                        variant="success"
                                                        size="sm"
                                                        onClick={() => handleDone(booking._id)}
                                                        className="d-flex align-items-center gap-1"
                                                    >
                                                        <MdDone size={14} /> {t('markDone')}
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                )}
            </Container>

            <Container className="my-bookings py-5 ">
                <h1 className="mb-4">{t('cancelledBookings')}</h1>

                {bookings.filter(b => b.status === 'Cancelled').length > 0 && (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>{t('car')}</th>
                                    <th>{t('rentalDates')}</th>
                                    <th>{t('totalPrice')}</th>
                                    <th>{t('penalty')}</th>
                                    <th>{t('refundAmount')}</th>
                                    <th>{t('status')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map(booking => (
                                    booking.status === 'Cancelled' &&
                                    <tr key={booking._id}>
                                        <td>
                                            {booking.car ? (
                                                <div className="d-flex align-items-center">
                                                    <img
                                                        src={booking.car.image}
                                                        alt={`${booking.car.make} ${booking.car.model}`}
                                                        className="booking-car-image me-3"
                                                    />
                                                    <div>
                                                        <strong>{booking.car.make} {booking.car.model}</strong>
                                                        <div className="text-muted">${booking.car.price}/day</div>
                                                    </div>
                                                </div>
                                            ) : (
                                                "Car information not available"
                                            )}
                                        </td>
                                        <td>
                                            {new Date(booking.startDate).toLocaleDateString()} - {' '}
                                            {new Date(booking.endDate).toLocaleDateString()}
                                        </td>
                                        <td>${booking.totalPrice}</td>
                                        <td>${booking.Penalty}</td>
                                        <td>${booking.Refund_amount}</td>
                                        <td>
                                            <span className="badge bg-secondary">
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                )}
            </Container>

            <Container className="my-bookings py-5">
                <h1 className="mb-4">{t('completedBookings')}</h1>

                {bookings.filter(b => b.status === 'Completed').length > 0 && (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>{t('car')}</th>
                                    <th>{t('rentalDates')}</th>
                                    <th>{t('totalPrice')}</th>
                                    <th>{t('penalty')}</th>
                                    <th>{t('extraAmount')}</th>
                                    <th>{t('totalUnpaid')}</th>
                                    <th>{t('status')}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings.map(booking => (
                                    booking.status === 'Completed' &&
                                    <tr key={booking._id}>
                                        <td>
                                            {booking.car ? (
                                                <div className="d-flex align-items-center">
                                                    <img
                                                        src={booking.car.image}
                                                        alt={`${booking.car.make} ${booking.car.model}`}
                                                        className="booking-car-image me-3"
                                                    />
                                                    <div>
                                                        <strong>{booking.car.make} {booking.car.model}</strong>
                                                        <div className="text-muted">${booking.car.price}/day</div>
                                                    </div>
                                                </div>
                                            ) : (
                                                "Car information not available"
                                            )}
                                        </td>
                                        <td>
                                            {new Date(booking.startDate).toLocaleDateString()} - {' '}
                                            {new Date(booking.endDate).toLocaleDateString()}
                                        </td>
                                        <td>${booking.totalPrice}</td>
                                        <td>${booking.Penalty}</td>
                                        <td>${booking.Extra_amount}</td>
                                        <td>${booking.Penalty + booking.Extra_amount}</td>
                                        <td>
                                            <span className={`badge bg-info text-dark`}>
                                                {booking.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </Table>
                    </div>
                )}
            </Container>
        </>
    );
};

export default MyBookings;