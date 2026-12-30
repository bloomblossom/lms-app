const router = require('express').Router();
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const c = require('../controllers/resourceController');

const admin = [protect, authorize('admin')];
const checkId = (req, res, next) =>
  mongoose.isValidObjectId(req.params.id)
    ? next()
    : res.status(404).json({ success: false, message: 'Resource not found' });
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();
  res.status(400).json({ success: false, message: errors.array()[0].msg });
};
const rules = (isUpdate) => [
  ...['title', 'author', 'description'].map((f) => {
    const rule = body(f);
    if (isUpdate) rule.optional();
    return rule.isString().trim().notEmpty().withMessage(`${f} is required`);
  }),
  (isUpdate ? body('totalCopies').optional() : body('totalCopies'))
    .isInt({ min: 1 }).withMessage('totalCopies must be at least 1'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be true or false'),
  validate,
];

router.get('/', c.list);
router.get('/admin/all', admin, c.listAll);
router.get('/:id', checkId, c.getOne);
router.post('/', admin, rules(false), c.create);
router.put('/:id', admin, checkId, rules(true), c.update);
router.delete('/:id', admin, checkId, c.remove);

module.exports = router;
