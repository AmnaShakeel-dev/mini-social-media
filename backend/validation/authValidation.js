const { body } = require('express-validator');

const registerValidation = [
    body('username')
        .trim()
        .notEmpty().withMessage('Username required')
        .isLength({ min: 3, max: 30 }).withMessage('3-30 characters'),

    body('email')
        .trim()
        .isEmail().withMessage('Valid email required')
        .normalizeEmail(),

    body('password')
        .isLength({ min: 6 }).withMessage('Min 6 characters')
];

const loginValidation = [
    body('email').trim().isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required')
];

module.exports = { registerValidation, loginValidation };