const Visit = require('../models/Visit');
const Resource = require('../models/Resource');
const { TIME_SLOTS, SLOT_CAPACITY, MAX_BOOKING_DAYS_AHEAD } = require('../config/constants');

const fail = (res, status, message) => res.status(status).json({ success: false, message });
const day = (offset = 0) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(Date.now() + offset * 86400000);

exports.availability = async (req, res) => {
  const { date } = req.query;
  const slots = await Promise.all(TIME_SLOTS.map(async (timeSlot) => {
    const booked = await Visit.countDocuments({ date, timeSlot, status: 'Booked' });
    return { timeSlot, spacesLeft: Math.max(SLOT_CAPACITY - booked, 0) };
  }));
  res.json({ success: true, date, slots });
};

exports.book = async (req, res) => {
  const { date, timeSlot, note } = req.body;
  const ids = [...new Set((req.body.resources || []).map((id) => id.toLowerCase()))];
  if (date < day() || date > day(MAX_BOOKING_DAYS_AHEAD)) {
    return fail(res, 400, `Choose a date from today to ${MAX_BOOKING_DAYS_AHEAD} days ahead`);
  }
  const slot = { date, timeSlot, status: 'Booked' };
  if (await Visit.exists({ ...slot, user: req.user._id })) return fail(res, 400, 'You already booked this slot');
  if ((await Visit.countDocuments(slot)) >= SLOT_CAPACITY) {
    return fail(res, 400, 'This time slot is full. Please choose another date or time');
  }
  for (const id of ids) {
    const resource = await Resource.findOne({ _id: id, isPublished: true });
    if (!resource) return fail(res, 400, 'A chosen resource was not found');
    if ((await Visit.countDocuments({ ...slot, resources: id })) >= resource.availableCopies) {
      return fail(res, 400, `'${resource.title}' has no free copy for this slot`);
    }
  }
  const visit = await Visit.create({ user: req.user._id, date, timeSlot, note, resources: ids });
  res.status(201).json({ success: true, visit });
};

exports.mine = async (req, res) => {
  const visits = await Visit.find({ user: req.user._id }).populate('resources', 'title').sort('-date');
  res.json({ success: true, visits });
};

exports.all = async (req, res) => {
  const filter = req.query.date ? { date: String(req.query.date) } : {};
  const visits = await Visit.find(filter)
    .populate('user', 'name email').populate('resources', 'title').sort('-date');
  res.json({ success: true, visits });
};

const close = async (res, filter, status) => {
  const visit = await Visit.findOneAndUpdate({ ...filter, status: 'Booked' }, { status }, { returnDocument: 'after' });
  if (!visit) return fail(res, 400, 'No Booked visit found to change');
  res.json({ success: true, visit });
};
exports.cancel = (req, res) => close(res, { _id: req.params.id, user: req.user._id }, 'Cancelled');
exports.setStatus = (req, res) => close(res, { _id: req.params.id }, req.body.status);
