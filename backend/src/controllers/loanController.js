const Loan = require('../models/Loan');
const Resource = require('../models/Resource');
const { MAX_ACTIVE_LOANS, LOAN_PERIOD_DAYS, ACTIVE_LOAN_STATUSES } = require('../config/constants');

const NEXT = {
  Pending: ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Borrowed', 'Cancelled'],
  Borrowed: ['Returned'],
};
const fail = (res, status, message) => res.status(status).json({ success: false, message });

exports.request = async (req, res) => {
  const { resourceId } = req.body;
  const resource = await Resource.findOne({ _id: resourceId, isPublished: true });
  if (!resource) return fail(res, 404, 'Resource not found');
  if (resource.availableCopies < 1) return fail(res, 400, 'No copies available');
  const active = { user: req.user._id, status: { $in: ACTIVE_LOAN_STATUSES } };
  if (await Loan.exists({ ...active, resource: resourceId })) {
    return fail(res, 400, 'You already have an active loan for this resource');
  }
  if ((await Loan.countDocuments(active)) >= MAX_ACTIVE_LOANS) {
    return fail(res, 400, `Loan limit of ${MAX_ACTIVE_LOANS} reached`);
  }
  const loan = await Loan.create({ user: req.user._id, resource: resourceId });
  res.status(201).json({ success: true, loan });
};

exports.mine = async (req, res) => {
  const loans = await Loan.find({ user: req.user._id }).populate('resource', 'title author').sort('-createdAt');
  res.json({ success: true, loans });
};

exports.all = async (req, res) => {
  const filter = req.query.status ? { status: String(req.query.status) } : {};
  const loans = await Loan.find(filter)
    .populate('user', 'name email').populate('resource', 'title author').sort('-createdAt');
  res.json({ success: true, loans });
};

exports.one = async (req, res) => {
  const loan = await Loan.findById(req.params.id);
  if (!loan) return fail(res, 404, 'Loan not found');
  if (req.user.role !== 'admin' && !loan.user.equals(req.user._id)) return fail(res, 403, 'Access denied');
  res.json({ success: true, loan });
};

const change = async (res, loan, to) => {
  const from = loan.status;
  if (!(NEXT[from] || []).includes(to)) return fail(res, 400, `Cannot change ${from} to ${to}`);
  const data = { status: to };
  if (to === 'Borrowed') {
    data.borrowedAt = new Date();
    data.dueDate = new Date(Date.now() + LOAN_PERIOD_DAYS * 86400000);
  }
  if (to === 'Returned') data.returnedAt = new Date();
  const updated = await Loan.findOneAndUpdate({ _id: loan._id, status: from }, data, { returnDocument: 'after' });
  if (!updated) return fail(res, 400, 'Loan was just changed, please try again');
  if (to === 'Approved') {
    const copy = await Resource.findOneAndUpdate(
      { _id: loan.resource, availableCopies: { $gt: 0 } }, { $inc: { availableCopies: -1 } });
    if (!copy) {
      await Loan.updateOne({ _id: loan._id }, { status: from });
      return fail(res, 400, 'No copies left to approve');
    }
  }
  if (to === 'Returned' || (from === 'Approved' && to === 'Cancelled')) {
    await Resource.updateOne({ _id: loan.resource }, { $inc: { availableCopies: 1 } });
  }
  res.json({ success: true, loan: updated });
};

exports.cancel = async (req, res) => {
  const loan = await Loan.findOne({ _id: req.params.id, user: req.user._id });
  if (!loan) return fail(res, 404, 'Loan not found');
  if (loan.status !== 'Pending') return fail(res, 400, 'Only Pending loans can be cancelled');
  await change(res, loan, 'Cancelled');
};

exports.setStatus = async (req, res) => {
  const loan = await Loan.findById(req.params.id);
  if (!loan) return fail(res, 404, 'Loan not found');
  await change(res, loan, req.body.status);
};
