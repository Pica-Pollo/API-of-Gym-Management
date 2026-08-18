const { randomUUID } = require('crypto');

const requestContext = (req, res, next) => {
  req.requestId = randomUUID();
  req.requestTime = new Date().toISOString();
  res.setHeader('X-Request-Id', req.requestId);
  next();
};

module.exports = { requestContext };
