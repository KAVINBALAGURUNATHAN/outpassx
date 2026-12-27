const jwt = require('jsonwebtoken');

/**
 * Require a valid session token (Authorization: Bearer <token>) issued by
 * /auth/verify-otp for the given role. Sets req.user = { email, role }.
 */
function requireRole(role) {
  return (req, res, next) => {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      console.error('JWT_SECRET is not set; refusing to authenticate requests');
      return res.status(500).json({ success: false, message: 'Server authentication is not configured' });
    }

    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token)
      return res.status(401).json({ success: false, message: 'Please log in' });

    let payload;
    try {
      payload = jwt.verify(token, secret);
    } catch (err) {
      const message = err.name === 'TokenExpiredError' ? 'Session expired. Please log in again' : 'Invalid session. Please log in again';
      return res.status(401).json({ success: false, message });
    }

    if (!payload || !payload.email || payload.role !== role)
      return res.status(403).json({ success: false, message: 'Not allowed for this role' });

    req.user = { email: payload.email, role: payload.role };
    next();
  };
}

module.exports = { requireRole };
