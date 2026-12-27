const { isConnectionError } = require('../db');

// One reply for unexpected failures in any route. The full error goes to the
// server log; the user gets a message they can act on.
function serverError(req, res, err) {
  console.error(`${req.method} ${req.originalUrl} failed:`, err.code || '', err.message);

  if (isConnectionError(err)) {
    return res.status(503).json({
      success: false,
      message: "Can't reach the server right now. Please try again in a moment."
    });
  }
  return res.status(500).json({
    success: false,
    message: 'Something went wrong on our side. Please try again.'
  });
}

module.exports = { serverError };
