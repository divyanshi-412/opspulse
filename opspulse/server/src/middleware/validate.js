const ApiError = require('../utils/ApiError');

// validate(schema, 'body' | 'query' | 'params') -> replaces the source with parsed, typed data.
module.exports = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source]);
  if (!result.success) {
    const details = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
    return next(new ApiError(400, 'Validation failed', details));
  }
  // req.query is a getter in newer Express; store parsed data separately and on body.
  if (source === 'query') req.validatedQuery = result.data;
  else req[source] = result.data;
  next();
};
