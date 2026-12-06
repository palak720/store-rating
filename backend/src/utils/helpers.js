// Wraps async route handlers so rejected promises reach the error middleware.
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Builds a safe ORDER BY clause from a whitelist (never interpolates raw user input).
function buildOrderBy(query, allowed, fallback) {
  const col = allowed[query.sortBy] || allowed[fallback];
  const dir = String(query.order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${col} ${dir}`;
}

// Escapes % and _ so user input is matched literally inside LIKE.
const like = (v) => `%${String(v).replace(/[\\%_]/g, '\\$&')}%`;

module.exports = { asyncHandler, HttpError, buildOrderBy, like };
