const Booking = require('../models/Booking');
const Car = require('../models/Car'); // We need this to get the car's price
const axios = require("axios")
const { sendReceiptEmail } = require('../utils/emailService');

// @desc    Create a new booking
// @route   POST /api/bookings
// @access  Private (only logged-in users can book)
exports.createBooking = async (req, res) => {
    try {
        // Get data from the request
        const { carId, startDate, endDate, phone, address, gender } = req.body;
        const userId = req.userId; // This comes from our 'authenticate' middleware

        // --- Server-side validation ---
        if (!carId || !startDate || !endDate || !phone || !address || !gender) {
            return res.status(400).json({ error: 'Please provide all required fields.' });
        }

        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({ error: 'Car not found.' });
        }

        // --- Calculate total days and price on the server (never trust the client) ---
        const sDate = new Date(startDate);
        const eDate = new Date(endDate);
        const timeDifference = eDate.getTime() - sDate.getTime();
        const totalDays = Math.ceil(timeDifference / (1000 * 3600 * 24));

        if (totalDays <= 0) {
            return res.status(400).json({ error: 'End date must be after the start date.' });
        }

        const totalPrice = totalDays * car.price;

        // Create the new booking object
        const newBooking = new Booking({
            car: carId,
            user: userId,
            startDate,
            endDate,
            phone,
            address,
            gender,
            totalDays,
            totalPrice
        });

        await newBooking.save();

        const data = {
            amount: totalPrice,
            currency: "ETB",
            tx_ref: newBooking._id.toString(),
            callback_url: `${process.env.BACKEND_URL}/api/payment/callback/${newBooking._id}`,
            return_url: `${process.env.FRONTEND_URL}/Booking_Success/${newBooking._id}`,
        }

        const response = await axios.post(
            'https://api.chapa.co/v1/transaction/initialize',
            data,
            { headers: { Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}` } }
        )

        res.status(201).json({ paymentUrl: response.data.data.checkout_url, paymentId: newBooking._id, booking: newBooking })

    } catch (error) {
        console.error("CREATE BOOKING ERROR:", error);
        res.status(500).json({ error: 'Server error while creating booking.' });
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        // Find all bookings where the 'user' field matches the ID from the token
        const bookings = await Booking.find({ user: req.userId })
            // Sort by creation date to show the newest bookings first
            .sort({ createdAt: -1 })
            // *** This is the magic part ***
            // Replace the car's ID with its actual details.
            // We select only the fields we need to keep the response lightweight.
            .populate('car', 'make model image price');

        res.status(200).json(bookings);

    } catch (error) {
        console.error("GET MY BOOKINGS ERROR:", error);
        res.status(500).json({ error: 'Server error while fetching bookings.' });
    }
};

exports.getCanceledBookings = async (req, res) => {
    try {

        const { booking_id } = req.params;

        const booking = await Booking.findById(booking_id);

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // --- SECURITY: Check if user owns the booking or is admin ---
        const user = await require('../models/User').findById(req.userId);
        if (booking.user.toString() !== req.userId && (!user || user.role !== 'admin')) {
            return res.status(403).json({ success: false, message: "Forbidden: You do not own this booking" });
        }

        res.status(200).json({ success: true, booking });

    } catch (error) {
        console.error("GET CANCELED BOOKING ERROR:", error);
        res.status(500).json({ error: 'Server error while fetching booking.' });
    }
};

exports.verifyBookings = async (req, res) => {
    try {
        const { tx_ref } = req.params; // This is actually the Mongo _id

        // 1. Verify payment with Chapa using tx_ref (which is your _id)
        const response = await axios.get(
            `https://api.chapa.co/v1/transaction/verify/${tx_ref}`,
            {
                headers: {
                    Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}`
                }
            }
        );

        // 2. Lookup by _id, since tx_ref === _id in your setup
        const payment = await Booking.findById(tx_ref);

        if (!payment) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // 3. Check payment status
        if (response.data.data.status === "success") {
            // Update car availability to false when booking is confirmed
            console.log(`[AVAILABILITY] Setting car ${payment.car} to UNAVAILABLE for booking ${tx_ref}`);
            await Car.findByIdAndUpdate(payment.car, { available: false });

            // Populating car AND user details for the email and frontend
            const confirmedBooking = await Booking.findById(tx_ref).populate('car').populate('user');

            // Send Email Receipt to User and Notification to Admin
            await sendReceiptEmail(confirmedBooking);

            return res.status(200).json({
                success: true,
                message: "Payment successful",
                payment: confirmedBooking
            });
        } else {
            const failedBooking = await Booking.findById(tx_ref).populate('car').populate('user');
            return res.status(200).json({
                success: false,
                message: "Payment failed",
                payment: failedBooking
            });
        }

    } catch (error) {
        console.error("VERIFY BOOKINGS ERROR:", error);
        return res.status(500).json({
            success: false,
            error: 'Server error while verifying booking.'
        });
    }
};

exports.updateBookings = async (req, res) => {
    try {
        const { booking_id } = req.params;
        const { Penalty, Refund_amount, action, Extra_amount } = req.body

        const booking = await Booking.findById(booking_id);

        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        // --- SECURITY: Check if user owns the booking or is admin ---
        const user = await require('../models/User').findById(req.userId);
        if (booking.user.toString() !== req.userId && (!user || user.role !== 'admin')) {
            return res.status(403).json({ success: false, message: "Forbidden: You do not have permission to update this booking" });
        }

        if (action === "cancel") {
            booking.status = "Cancelled";
            booking.Penalty = Penalty || 0;
            booking.Refund_amount = Refund_amount || 0;
            await booking.save();

            // Automatically make car available
            console.log(`[AVAILABILITY] Setting car ${booking.car} to AVAILABLE (Cancellation)`);
            await Car.findByIdAndUpdate(booking.car, { available: true });
        }

        if (action === "complete") {
            booking.status = "Completed";
            booking.Penalty = Penalty || 0;
            booking.Extra_amount = Extra_amount || 0;
            booking.Refund_amount = Refund_amount || 0;
            await booking.save();

            // Automatically make car available
            console.log(`[AVAILABILITY] Setting car ${booking.car} to AVAILABLE (Completion)`);
            await Car.findByIdAndUpdate(booking.car, { available: true });
        }

        res.status(200).json({ success: true, booking });
    } catch (error) {
        console.error("UPDATE BOOKING ERROR:", error);
        res.status(500).json({ error: 'Server error while updating booking.' });
    }
};

exports.getAllBookings = async (req, res) => {
    try {

        const bookings = await Booking.find({})
            .sort({ createdAt: -1 })
            .populate('car', 'make model image price');

        res.status(200).json(bookings);

    } catch (error) {
        console.error("GET MY BOOKINGS ERROR:", error);
        res.status(500).json({ error: 'Server error while fetching bookings.' });
    }
};

exports.getAllBookingsCars = async (req, res) => {

    const { id } = req.params

    try {

        const bookings = await Booking.find({ car: id })

        let data = null
        let lowestDiff = Infinity; // start with a very large number
        const now = new Date();

        bookings.map((car) => {
            if (car.startDate >= now) {
                const carDeff = car.startDate - now
                if (carDeff < lowestDiff) {
                    lowestDiff = carDeff
                    data = car
                }
            }
        })

        if (data) {
            // --- SECURITY: Only send back the startDate to avoid leaking user info ---
            const safeData = {
                startDate: data.startDate
            };
            return res.status(200).json({ success: true, data: safeData });
        }

        res.status(200).json({ success: true, data: null });

    } catch (error) {
        console.error("GET ALL BOOKINGS CARS ERROR:", error);
        res.status(500).json({ error: 'Server error while fetching bookings.' });
    }
};
exports.resendReceipt = async (req, res) => {
    try {
        const { tx_ref } = req.params;
        console.log(`[RESEND] Request: TX=${tx_ref}, User=${req.userId}`);
        const booking = await Booking.findById(tx_ref).populate('car').populate('user');

        if (!booking) {
            console.error(`[RESEND] Booking not found: ${tx_ref}`);
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        console.log(`[RESEND] Data: User=${booking.user?.name || '??'}, Email=${booking.user?.email || '??'}`);

        const bookingUserId = booking.user?._id?.toString() || booking.user?.toString();
        const isOwner = bookingUserId === req.userId;
        console.log(`[RESEND] Security: isOwner=${isOwner}`);

        if (!isOwner) {
            const requestingUser = await require('../models/User').findById(req.userId);
            if (!requestingUser || requestingUser.role !== 'admin') {
                console.error(`[RESEND] Forbidden: ${req.userId} attempted to access ${bookingUserId}`);
                return res.status(403).json({ success: false, message: "Forbidden" });
            }
        }

        console.log(`[RESEND] Triggering sendReceiptEmail...`);
        const sent = await sendReceiptEmail(booking);
        console.log(`[RESEND] sendReceiptEmail result: ${sent}`);

        if (sent) {
            res.status(200).json({ success: true, message: "Receipt resent successfully" });
        } else {
            res.status(500).json({ success: false, message: "Failed to send receipt" });
        }
    } catch (error) {
        console.error("[RESEND] CONTROLLER ERROR:", error);
        res.status(500).json({ success: false, error: 'Server error while resending receipt.' });
    }
};
