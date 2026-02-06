const nodemailer = require('nodemailer');

exports.sendContactEmail = async (req, res) => {
    const { name, email, phone, message } = req.body;

    console.log('Attempting to send email...');

    if (!process.env.EMAIL_USER || process.env.EMAIL_USER === 'your_email@gmail.com') {
        return res.status(500).json({ success: false, error: 'Server email not configured. Check .env file.' });
    }

    try {
        // Create Transporter
        // NOTE: For Gmail, you must use an App Password if 2FA is on, or allow less secure apps (deprecated). 
        // Best practice: Use OAuth2 or App Password.
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER, // Your Gmail
                pass: process.env.EMAIL_PASS  // Your Gmail App Password
            }
        });

        // Email Options
        const mailOptions = {
            from: `"${name}" <${email}>`, // "Name" <sender@email.com>
            to: 'yotilahun1221@gmail.com', // The requested recipient
            subject: `New Contact Form Submission from ${name}`,
            html: `
                <h3>New Contact Message</h3>
                <p><strong>Name:</strong> ${name}</p>
                <p><strong>Email:</strong> ${email}</p>
                <p><strong>Phone:</strong> ${phone}</p>
                <p><strong>Message:</strong></p>
                <p>${message}</p>
            `
        };

        // Send Email
        await transporter.sendMail(mailOptions);

        res.status(200).json({ success: true, message: 'Email sent successfully!' });
    } catch (error) {
        console.error('Email send error:', error);
        res.status(500).json({ success: false, error: 'Failed to send email. Please try again later.' });
    }
};
