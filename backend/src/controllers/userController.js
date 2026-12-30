exports.getProfile = (req, res) => res.json({ success: true, user: req.user });

exports.updateProfile = async (req, res) => {
  const { name, phone } = req.body || {};
  if (name !== undefined) req.user.name = name;
  if (phone !== undefined) req.user.phone = phone;
  await req.user.save();
  res.json({ success: true, user: req.user });
};
