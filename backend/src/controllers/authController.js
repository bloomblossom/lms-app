const User = require('../models/User');
const generateToken = require('../utils/generateToken');

exports.signup = async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (await User.findOne({ email })) {
    return res.status(400).json({ success: false, message: 'Email is already registered' });
  }
  const user = await User.create({ name, email, password, phone });
  res.status(201).json({ success: true, user });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }
  if (!user.isActive) {
    return res.status(403).json({ success: false, message: 'Account is deactivated' });
  }
  res.json({ success: true, token: generateToken(user), user });
};
