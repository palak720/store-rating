const { ZodError } = require('zod');

function notFound(_req, res) {
  res.status(404).json({ message: 'Route not found' });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const errors = {};
    err.issues.forEach((i) => {
      const key = i.path.join('.') || 'form';
      if (!errors[key]) errors[key] = i.message;
    });
    return res.status(400).json({ message: 'Please fix the highlighted fields', errors });
  }
  if (err.code === 'ER_DUP_ENTRY') {
    const field = /owner/i.test(err.sqlMessage) ? 'ownerId' : 'email';
    const message = field === 'ownerId' ? 'This owner already has a store' : 'This email is already registered';
    return res.status(409).json({ message, errors: { [field]: message } });
  }
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on our side' : err.message });
}

module.exports = { notFound, errorHandler };
