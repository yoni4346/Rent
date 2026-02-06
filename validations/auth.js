const validator = require('validator');

exports.validateRegisterInput = (name, email, password) => {
    const errors = {};

    if (!name || name.trim() === '') {
        errors.name = 'Name is required';
    }

    if (!email || !validator.isEmail(email)) {
        errors.email = 'Valid email is required';
    }

    if (!password) {
        errors.password = 'Password is required';
    } else if (password.length < 6) {
        errors.password = 'Password must be at least 6 characters';
    }
    return {
        errors,
        valid: Object.keys(errors).length === 0,
    };
};

exports.validateLoginInput = (email, password) => {
    const errors = {};

    if (!email || !validator.isEmail(email)) {
        errors.email = 'Valid email is required';
    }

    if (!password || password === '') {
        errors.password = 'Password is required';
    }

    return {
        errors,
        valid: Object.keys(errors).length === 0,
    };
};