module.exports = (err, req, res, next) => {
  let status = err.status || 500;
  if (err.name === 'ValidationError' || err.code === 11000) status = 400;
  if (status === 500) console.error(err);
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Server error' : err.message,
  });
};
