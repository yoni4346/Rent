
const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, updateBookings, verifyBookings, getCanceledBookings, getAllBookings, getAllBookingsCars, resendReceipt } = require('../controllers/bookingsController');
const authenticate = require('../middlewares/auth');
const admin = require('../middlewares/admin');
router.post('/', authenticate, createBooking);
router.get('/my-bookings', authenticate, getMyBookings);
router.get('/verify-bookings/:tx_ref', authenticate, verifyBookings);
router.put('/update-bookings/:booking_id', authenticate, updateBookings);
router.put('/canceled-bookings/:booking_id', authenticate, getCanceledBookings);
router.get('/Get-All-Bookings', authenticate, admin, getAllBookings);
router.get('/Get-All-Bookings-Cars/:id', getAllBookingsCars); // Keeps public for now but will filter data in controller
router.post('/resend-receipt/:tx_ref', authenticate, resendReceipt);
module.exports = router;
