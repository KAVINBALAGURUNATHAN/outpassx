const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const pool = require('../db');
const sendOtpMail = require('../utils/mailer');
const { isDemoEmail } = require('../utils/mailer');

const tableMap = {
  student: 'students',
  advisor: 'advisors',
  hod: 'hods',
  floor: 'floor_incharges'
};

/**
 * POST /auth/send-otp
 */
router.post('/send-otp', async (req, res) => {
  const { email, role } = req.body;
  if (!email || !role) return res.status(400).json({ success: false, message: 'Email and role required' });

  try {
    const table = tableMap[role.toLowerCase()];
    if (!table) return res.status(400).json({ success: false, message: 'Invalid role' });

    const [users] = await pool.query(`SELECT id FROM ${table} WHERE email=?`, [email]);
    if (!users.length) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = Math.floor(100000 + Math.random() * 900000);

    await pool.query(
      `INSERT INTO otp_sessions (email, role, otp) VALUES (?, ?, ?)`,
      [email, role.toUpperCase(), otp]
    );

    try {
      await sendOtpMail(email, otp);
    } catch (err) {
      console.error('OTP email failed:', err.code || '', err.message);
      return res.status(502).json({ success: false, message: 'Could not send the OTP email. Please try again later.' });
    }

    // Demo accounts can't receive mail, so their OTP is returned for display
    res.json({
      success: true,
      message: 'OTP sent to email',
      ...(isDemoEmail(email) && { demo_otp: otp })
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * POST /auth/verify-otp
 * On success returns a session token; every role API requires it as "Authorization: Bearer <token>".
 */
router.post('/verify-otp', async (req, res) => {
  const { email, role, otp } = req.body;
  if (!email || !role || !otp) return res.status(400).json({ success: false, message: 'Email, role, OTP required' });

  if (!process.env.JWT_SECRET) {
    console.error('JWT_SECRET is not set; cannot issue session tokens');
    return res.status(500).json({ success: false, message: 'Server authentication is not configured' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT otp, TIMESTAMPDIFF(SECOND, created_at, NOW()) AS age
       FROM otp_sessions WHERE email=? AND role=? ORDER BY created_at DESC, id DESC LIMIT 1`,
      [email, role.toUpperCase()]
    );
    if (!rows.length) return res.status(400).json({ success: false, message: 'OTP not found' });

    if (rows[0].age > 300)
      return res.status(400).json({ success: false, message: 'OTP expired' });

    if (parseInt(otp) !== rows[0].otp)
      return res.status(400).json({ success: false, message: 'Invalid OTP' });

    // Delete OTP after successful verification
    await pool.query(`DELETE FROM otp_sessions WHERE email=? AND role=?`, [email, role.toUpperCase()]);

    const token = jwt.sign(
      { email, role: role.toLowerCase() },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ success: true, message: 'OTP verified', email, role: role.toLowerCase(), token });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
