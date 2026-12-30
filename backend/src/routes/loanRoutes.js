const router = require('express').Router();
const { body, param, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/loanController');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ success: false, message: errors.array()[0].msg });
};
const id = param('id').isMongoId().withMessage('Invalid loan ID');
const admin = authorize('admin');

router.use(protect);
router.post('/', body('resourceId').isMongoId().withMessage('A valid resourceId is required'), validate, c.request);
router.get('/my-loans', c.mine);
router.get('/', admin, c.all);
router.get('/:id', id, validate, c.one);
router.patch('/:id/cancel', id, validate, c.cancel);
router.patch('/:id/status', admin, id, body('status').isString().withMessage('status is required'), validate, c.setStatus);

module.exports = router;
