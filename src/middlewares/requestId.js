const { v4: uuid } = require('uuid');

const attachRequestId = (req, _res, next) => {
  req.id = req.headers['x-request-id'] || uuid();
  next();
};

module.exports = { attachRequestId };
