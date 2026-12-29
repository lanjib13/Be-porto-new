const { ZodError } = require('zod');
const { AppError } = require('../utils/api-response');

function formatZodIssues(err) {
  return err.issues.map((issue) => ({
    field: issue.path.join('.') || 'body',
    message: issue.message,
  }));
}

function validate(schemas) {
  return (req, _res, next) => {
    try {
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query);
      }
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        next(new AppError(422, 'Validasi gagal', formatZodIssues(err)));
        return;
      }
      next(err);
    }
  };
}

module.exports = { validate };
