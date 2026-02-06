const express = require('express');
const router = express.Router();
const { sendContactEmail } = require('../controllers/contact');

router.post('/', sendContactEmail);

module.exports = router;
