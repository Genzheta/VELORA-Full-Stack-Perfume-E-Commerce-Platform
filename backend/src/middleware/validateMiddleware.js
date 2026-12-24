const mongoose = require('mongoose');
const { AppError } = require('../utils/apiResponse');

function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.body = parsed.data;
    return next();
  };
}

function validateQuery(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.query);
    if (!parsed.success) {
      return next(parsed.error);
    }
    req.query = parsed.data;
    return next();
  };
}

function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(
        new AppError(`Invalid ${paramName} identifier.`, {
          statusCode: 400,
          code: 'INVALID_ID',
          details: [{ field: paramName, message: 'Invalid ObjectId format.' }],
        })
      );
    }
    return next();
  };
}

module.exports = {
  validateBody,
  validateQuery,
  validateObjectId,
};
