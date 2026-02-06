const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { register, login, forgotPassword } = require('../controllers/auth');
const authenticate = require('../middlewares/auth');

router.post('/register', register);

router.post('/login', login);

router.post('/forgot-password', forgotPassword);


router.get('/me', authenticate, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        res.json({ user });
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;