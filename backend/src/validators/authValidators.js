const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ success: false, message: errors.array()[0].msg });
};

const email = body('email').trim().isEmail().withMessage('A valid email is required')
  .customSanitizer((v) => String(v).toLowerCase());

exports.signupRules = [
  body('name').isString().trim().notEmpty().withMessage('Name is required'),
  email,
  body('password').isString().isLength({ min: 6 }).withMessage('Password needs 6 or more characters'),
  validate,
];
exports.loginRules = [
  email,
  body('password').isString().notEmpty().withMessage('Password is required'),
  validate,
];
