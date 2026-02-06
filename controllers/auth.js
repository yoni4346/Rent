const User = require('../models/User');
const jwt = require('jsonwebtoken');
const {
    validateRegisterInput,
    validateLoginInput
} = require('../validations/auth');

// This function is for creating new users.
exports.register = async (req, res) => {
    const { name, email, password } = req.body;

    const { errors, valid } = validateRegisterInput(name, email, password);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: 'Email already in use' });
        }

        const user = await User.create({ name, email, password, role: 'user' });

        const token = jwt.sign(
            { userId: user._id, role: user.role }, // <-- FIXED
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        // Send a response that includes the user's details AND their role
        res.status(201).json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role // <-- FIXED
            },
            token
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        // NOTE: In a real app, we would send an email with a reset link here.
        // For now, we simulate success for demonstration.
        res.json({ message: 'If an account with that email exists, a reset link has been sent.' });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};


exports.login = async (req, res) => {
    const { email, password } = req.body;

    const { errors, valid } = validateLoginInput(email, password);
    if (!valid) {
        return res.status(400).json({ errors });
    }

    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: user._id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );

        res.json({
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            },
            token
        });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
};