const User = require('../models/User');
const Resource = require('../models/Resource');
const Loan = require('../models/Loan');
const Visit = require('../models/Visit');

const fail = (res, status, message) => res.status(status).json({ success: false, message });

exports.listUsers = async (req, res) =>
  res.json({ success: true, users: await User.find().sort('name') });

const changeUser = async (req, res, data) => {
  if (req.user._id.equals(req.params.id)) return fail(res, 400, 'You cannot change your own account');
  const user = await User.findByIdAndUpdate(req.params.id, data, { returnDocument: 'after' });
  if (!user) return fail(res, 404, 'User not found');
  res.json({ success: true, user });
};
exports.setActive = (req, res) => changeUser(req, res, { isActive: req.body.isActive });
exports.setRole = (req, res) => changeUser(req, res, { role: req.body.role });

exports.stats = async (req, res) => {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date());
  const [totalResources, totalMembers, pendingLoans, borrowedLoans, todaysVisits] = await Promise.all([
    Resource.countDocuments(),
    User.countDocuments({ role: 'member' }),
    Loan.countDocuments({ status: 'Pending' }),
    Loan.countDocuments({ status: 'Borrowed' }),
    Visit.countDocuments({ date: today, status: 'Booked' }),
  ]);
  res.json({ success: true, stats: { totalResources, totalMembers, pendingLoans, borrowedLoans, todaysVisits } });
};
