const router = require('express').Router();
const { body, query, param, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { TIME_SLOTS } = require('../config/constants');
const c = require('../controllers/visitController');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ success: false, message: errors.array()[0].msg });
};
const date = (field) => field.matches(/^\d{4}-\d{2}-\d{2}$/).bail().isISO8601({ strict: true })
  .withMessage('date must be YYYY-MM-DD');
const id = param('id').isMongoId().withMessage('Invalid visit ID');
const admin = authorize('admin');

router.use(protect);
router.get('/availability', date(query('date')), validate, c.availability);
router.post('/', date(body('date')),
  body('timeSlot').isIn(TIME_SLOTS).withMessage('Invalid time slot'),
  body('resources').optional().isArray().withMessage('resources must be a list'),
  body('resources.*').isMongoId().withMessage('Invalid resource ID'),
  validate, c.book);
router.get('/my-visits', c.mine);
router.get('/', admin, c.all);
router.patch('/:id/cancel', id, validate, c.cancel);
router.patch('/:id/status', admin, id,
  body('status').isIn(['Completed', 'Cancelled']).withMessage('status must be Completed or Cancelled'),
  validate, c.setStatus);

module.exports = router;
