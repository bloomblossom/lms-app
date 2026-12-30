const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  const [type, token] = (req.headers.authorization || '').split(' ');
  let data;
  try {
    if (type !== 'Bearer') throw new Error();
    data = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Please log in' });
  }
  const user = await User.findById(data.id);
  if (!user) return res.status(401).json({ success: false, message: 'User not found' });
  if (!user.isActive) return res.status(403).json({ success: false, message: 'Account is deactivated' });
  req.user = user;
  next();
};

exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : res.status(403).json({ success: false, message: 'Access denied' });
