const notFound = (req, res, _next) => {
  res.status(404).json({ error: 'Not Found', path: req.originalUrl });
};

const errorHandler = (err, req, res, _next) => {
  const status = err.status || 500;
  const payload = {
    error: err.message || 'Internal Server Error',
    status,
    requestId: req.id
  };
  if (process.env.NODE_ENV !== 'production' && err.stack) {
    payload.stack = err.stack;
  }
  res.status(status).json(payload);
};

module.exports = { notFound, errorHandler };
