const Resource = require('../models/Resource');
const Loan = require('../models/Loan');
const { ACTIVE_LOAN_STATUSES } = require('../config/constants');

const fields = ['title', 'author', 'category', 'description', 'isbn', 'coverImageUrl', 'totalCopies', 'isPublished'];
const pick = (body = {}) =>
  Object.fromEntries(fields.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));
const fail = (res, status, message) => res.status(status).json({ success: false, message });

exports.list = async (req, res) => {
  const { search, category, available } = req.query;
  const filter = { isPublished: true };
  if (search) {
    const text = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: text }, { author: text }];
  }
  if (category) filter.category = String(category);
  if (available === 'true') filter.availableCopies = { $gt: 0 };
  res.json({ success: true, resources: await Resource.find(filter).sort('title') });
};

exports.listAll = async (req, res) =>
  res.json({ success: true, resources: await Resource.find().sort('title') });

exports.getOne = async (req, res) => {
  const resource = await Resource.findOne({ _id: req.params.id, isPublished: true });
  if (!resource) return fail(res, 404, 'Resource not found');
  res.json({ success: true, resource });
};

exports.create = async (req, res) => {
  const data = pick(req.body);
  const resource = await Resource.create({ ...data, availableCopies: data.totalCopies });
  res.status(201).json({ success: true, resource });
};

exports.update = async (req, res) => {
  const resource = await Resource.findById(req.params.id);
  if (!resource) return fail(res, 404, 'Resource not found');
  const data = pick(req.body);
  if (data.totalCopies !== undefined) {
    const lentOut = resource.totalCopies - resource.availableCopies;
    if (Number(data.totalCopies) < lentOut) return fail(res, 400, 'Total copies is less than copies on loan');
    resource.availableCopies = Number(data.totalCopies) - lentOut;
  }
  Object.assign(resource, data);
  await resource.save();
  res.json({ success: true, resource });
};

exports.remove = async (req, res) => {
  if (await Loan.exists({ resource: req.params.id, status: { $in: ACTIVE_LOAN_STATUSES } })) {
    return fail(res, 400, 'Cannot delete a resource with active loans');
  }
  const resource = await Resource.findByIdAndDelete(req.params.id);
  if (!resource) return fail(res, 404, 'Resource not found');
  res.json({ success: true, message: 'Resource deleted' });
};
