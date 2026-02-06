
// src/components/MyBookings/MyBookings.jsx
import { useState, useEffect } from 'react';
import { Table, Button, Container, Card, Alert, Spinner } from 'react-bootstrap';
import { FaTrash, FaCar } from 'react-icons/fa';
import { MdDone } from 'react-icons/md';
import axios from 'axios';
import { useAuth } from '../../context/AuthContext';
import '../MyBookings/MyBookings.css';
import { API_BASE_URL } from '../../config';

const OrderManagement = () => {
    const { user } = useAuth();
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
                const res = await axios.get(`${API_BASE_URL}/bookings/Get-All-Bookings`, config);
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
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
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
                    setLoading(true);
                    const token = localStorage.getItem('token');
                    const config = {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    };
                    const resFetch = await axios.get(`${API_BASE_URL}/bookings/Get-All-Bookings`, config);
                    setBookings(resFetch.data);
                }
            } else {
                console.log("can not get the booking car data")
            }
        } catch (err) {
            setError('Could not find the car.');
        } finally {
            setLoading(false);
        }

    };
    const handleDone = async (bookingId) => {

        try {
            const token = localStorage.getItem('token');
            const config = {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            };
            const Booking_Data = await axios.put(`${API_BASE_URL}/bookings/canceled-bookings/${bookingId}`, {}, config);
            if (Booking_Data.data.success) {
                const Car_Data = await axios.get(`${API_BASE_URL}/cars/${Booking_Data.data.booking.car}`);

                // Convert endDate and current date to Date objects
                const endDate = new Date(Booking_Data.data.booking.endDate);
                const today = new Date();

                // Initialize
                let extraDays = 0;
                let extraAmount = 0;
                let totalPenalty = 0;

                // Only calculate if booking has ended
                if (today > endDate) {
                    // Difference in milliseconds
                    const diffMs = today - endDate;

                    // Convert to full days
                    extraDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

                    // Calculate penalty (10% of total price per day)
                    const penaltyPercent = 10;
                    totalPenalty = ((Booking_Data.data.booking.totalPrice || 0) * penaltyPercent / 100) * extraDays;

                    // Calculate extra amount for car per day
                    const extraAmountPerDay = Car_Data.data.price || 0;
                    extraAmount = extraDays * extraAmountPerDay;
                }

                // Total
                const total = extraAmount + totalPenalty;

                console.log({ extraDays, extraAmount, totalPenalty, total });


                const Refund_amount = 0
                const res = await axios.put(`${API_BASE_URL}/bookings/update-bookings/${bookingId}`, {
                    Penalty: totalPenalty,
                    Extra_amount: extraAmount,
                    Refund_amount,
                    action: "complete"
                }, config);
                if (res.data.success) {
                    setLoading(true);
                    const token = localStorage.getItem('token');
                    const config = {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    };
                    const resFetch = await axios.get(`${API_BASE_URL}/bookings/Get-All-Bookings`, config);
                    setBookings(resFetch.data);
                }
            } else {
                console.log("can not get the booking car data")
            }
        } catch (err) {
            setError('Could not find the car.');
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
            <Container className="my-bookings py-5 mt-5" >
                <h1 className="mb-4">My Bookings</h1>

                {bookings.filter(b => b.status !== 'Cancelled' && b.status !== 'Completed').length === 0 ? (
                    <Card className="text-center py-5">
                        <FaCar size={48} className="mb-3 text-muted mx-auto" />
                        <h4>No active orders</h4>
                        <p className="text-muted">There are no active car rental orders at the moment.</p>
                        <Button href="/browse" variant="primary" className="mt-3">
                            Browse Cars
                        </Button>
                    </Card>
                ) : (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>Car</th>
                                    <th>Rental Dates</th>
                                    <th>Total Price</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings
                                    .filter(booking => booking.car) // Filter out missing car info
                                    .map(booking => (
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
                                            <td>
                                                <span className={`badge ${booking.status === 'Confirmed' ? 'bg-success' : 'bg-secondary'}`}>
                                                    {booking.status}
                                                </span>
                                            </td>
                                            <td>
                                                <div className='d-flex gap-4'>
                                                    {booking.status === 'Confirmed' && (
                                                        <Button
                                                            variant="outline-danger"
                                                            size="sm"
                                                            onClick={() => handleCancel(booking._id)}
                                                        >
                                                            <FaTrash className="me-1" /> Cancel
                                                        </Button>
                                                    )}

                                                    {booking.status === 'Confirmed' && (
                                                        <Button
                                                            variant="outline-success"
                                                            size="sm"
                                                            onClick={() => handleDone(booking._id)}
                                                        >
                                                            <MdDone className="me-1" /> Done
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

            <Container className="my-bookings py-5">
                <h1 className="mb-4">Cancelled Bookings</h1>

                {bookings.filter(b => b.status === 'Cancelled').length > 0 && (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>Car</th>
                                    <th>Rental Dates</th>
                                    <th>Total Price</th>
                                    <th>Penality</th>
                                    <th>Refund_amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings
                                    .filter(booking => booking.car) // Filter out missing car info
                                    .map(booking => (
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
                <h1 className="mb-4">Completed Bookings</h1>

                {bookings.filter(b => b.status === 'Completed').length > 0 && (
                    <div className="table-responsive">
                        <Table striped bordered hover>
                            <thead>
                                <tr>
                                    <th>Car</th>
                                    <th>Rental Dates</th>
                                    <th>Total Price</th>
                                    <th>Penality</th>
                                    <th>Extra Amount</th>
                                    <th>Total Unpaid</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {bookings
                                    .filter(booking => booking.car) // Filter out missing car info
                                    .map(booking => (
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

export default OrderManagement;