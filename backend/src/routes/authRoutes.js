const router = require('express').Router();
const { signup, login } = require('../controllers/authController');
const { signupRules, loginRules } = require('../validators/authValidators');

router.post('/signup', signupRules, signup);
router.post('/login', loginRules, login);

module.exports = router;
