const router = require('express').Router();
const { protect, authorize } = require('../middleware/auth');
const { stats } = require('../controllers/adminController');

router.get('/stats', protect, authorize('admin'), stats);

module.exports = router;
