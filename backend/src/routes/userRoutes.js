const router = require('express').Router();
const { protect } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/userController');
const { profileRules } = require('../validators/userValidators');

router.get('/profile', protect, getProfile);
router.put('/profile', protect, profileRules, updateProfile);

module.exports = router;
