const forceHttps = (req, res, next) => {
  const proto = req.get('x-forwarded-proto');
  if (proto && proto !== 'https') {
    return res.redirect(301, 'https://' + req.get('host') + req.originalUrl);
  }
  next();
};

module.exports = { forceHttps };
