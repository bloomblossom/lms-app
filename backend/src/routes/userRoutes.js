const router = require('express').Router();
const { body, param, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/userController');
const { profileRules } = require('../validators/userValidators');
const c = require('../controllers/adminController');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ success: false, message: errors.array()[0].msg });
};
const id = param('id').isMongoId().withMessage('Invalid user ID');
const admin = authorize('admin');

router.use(protect);
router.get('/profile', getProfile);
router.put('/profile', profileRules, updateProfile);
router.get('/', admin, c.listUsers);
router.patch('/:id/status', admin, id,
  body('isActive').custom((v) => typeof v === 'boolean').withMessage('isActive must be true or false'),
  validate, c.setActive);
router.patch('/:id/role', admin, id,
  body('role').isIn(['member', 'admin']).withMessage('role must be member or admin'),
  validate, c.setRole);

module.exports = router;
