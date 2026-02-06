const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 465,
    secure: true, // Use SSL
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

// Verify connection on startup
transporter.verify(function (error, success) {
    if (error) {
        console.error("Transporter connection error:", error);
    } else {
        console.log("Transporter is ready to take our messages");
    }
});

/**
 * Sends a booking receipt to the user and a notification to the admin.
 * @param {Object} booking - The populated booking object.
 */
exports.sendReceiptEmail = async (booking) => {
    console.log(`--- EMAIL SERVICE TRIGGERED ---`);
    console.log(`Booking ID: ${booking._id}`);
    console.log(`EMAIL_USER: ${process.env.EMAIL_USER}`);
    console.log(`EMAIL_PASS provided: ${!!process.env.EMAIL_PASS}`);

    // Check environment variables
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.error("CRITICAL ERROR: EMAIL_USER or EMAIL_PASS environment variables are missing.");
        return false;
    }

    try {
        // Safety check for populated data
        if (!booking.user || typeof booking.user === 'string') {
            console.error(`ERROR: User data not populated for booking ${booking._id}. Receipt cannot be sent.`);
            return false;
        }

        const userEmail = booking.user.email;
        const adminEmail = process.env.EMAIL_USER;

        const receiptHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #ddd; border-radius: 10px; overflow: hidden;">
                <div style="background-color: #28a745; color: white; padding: 20px; text-align: center;">
                    <h1>Booking Confirmed!</h1>
                    <p>Thank you for choosing our service.</p>
                </div>
                <div style="padding: 20px;">
                    <h2>Receipt Details</h2>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Transaction ID:</strong></td>
                            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${booking._id}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Vehicle:</strong></td>
                            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${booking.car.make} ${booking.car.model}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Rental Dates:</strong></td>
                            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">${new Date(booking.startDate).toLocaleDateString()} - ${new Date(booking.endDate).toLocaleDateString()}</td>
                        </tr>
                        <tr>
                            <td style="padding: 10px; border-bottom: 1px solid #eee;"><strong>Total Price:</strong></td>
                            <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right; color: #28a745; font-size: 1.2em;"><strong>$${booking.totalPrice}</strong></td>
                        </tr>
                    </table>
                    <div style="margin-top: 20px; text-align: center; color: #666;">
                        <p>Have a safe trip!</p>
                    </div>
                </div>
                <div style="background-color: #f8f9fa; padding: 10px; text-align: center; font-size: 0.8em; color: #999;">
                    &copy; ${new Date().getFullYear()} Car Rental System
                </div>
            </div>
        `;

        // 1. Send to User
        if (userEmail) {
            try {
                await transporter.sendMail({
                    from: `"Car Rental System" <${process.env.EMAIL_USER}>`,
                    to: userEmail,
                    subject: `Booking Receipt - ${booking.car.make} ${booking.car.model}`,
                    html: receiptHtml
                });
                console.log(`Receipt sent to user: ${userEmail}`);
            } catch (userEmailErr) {
                console.error(`FAILED to send receipt to user ${userEmail}:`, userEmailErr);
            }
        } else {
            console.warn("No user email found to send receipt.");
        }

        // 2. Send to Admin
        try {
            await transporter.sendMail({
                from: `"Car Rental System" <${process.env.EMAIL_USER}>`,
                to: adminEmail,
                subject: `NEW BOOKING CONFIRMED - ${booking._id}`,
                html: `
                    <div style="font-family: sans-serif;">
                        <h2 style="color: #007bff;">New Booking Notification</h2>
                        <p>A new booking has been successfully paid and confirmed.</p>
                        <ul>
                            <li><strong>Booking ID:</strong> ${booking._id}</li>
                            <li><strong>Customer:</strong> ${booking.user.name} (${booking.user.email})</li>
                            <li><strong>Phone:</strong> ${booking.phone}</li>
                            <li><strong>Vehicle:</strong> ${booking.car.make} ${booking.car.model}</li>
                            <li><strong>Amount:</strong> $${booking.totalPrice}</li>
                        </ul>
                        <a href="${process.env.FRONTEND_URL}/admin" style="display: inline-block; padding: 10px 20px; background-color: #007bff; color: white; text-decoration: none; border-radius: 5px;">Go to Admin Dashboard</a>
                    </div>
                `
            });
            console.log(`Admin notification sent to: ${adminEmail}`);
        } catch (adminEmailErr) {
            console.error(`FAILED to send booking notification to admin ${adminEmail}:`, adminEmailErr);
        }

        return true;
    } catch (globalError) {
        console.error("GLOBAL EMAIL SERVICE ERROR:", globalError);
        return false;
    }
};
