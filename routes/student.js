const express = require('express');
const router = express.Router();
const pool = require('../db');
const sendOtpMail = require('../utils/mailer');
const { isDemoEmail } = require('../utils/mailer');

/**
 * Submit a new outpass request
 */
router.post('/request-outpass', async (req, res) => {
  const { email, date_from, date_to, reason } = req.body;

  if (!email || !date_from || !date_to || !reason)
    return res.status(400).json({ success: false, message: 'All fields are required' });
  if (date_to < date_from)
    return res.status(400).json({ success: false, message: 'Return date must be after leaving date' });

  try {
    // Get student with their parent and advisor
    const [students] = await pool.query(`SELECT id, parent_id, advisor_id FROM students WHERE email = ?`, [email]);
    if (!students.length) return res.status(404).json({ success: false, message: 'Student not found' });

    const student = students[0];
    if (!student.parent_id) return res.status(400).json({ success: false, message: 'Parent not assigned to this student' });

    const otp = Math.floor(100000 + Math.random() * 900000);

    await pool.query(
      `INSERT INTO outpasses (student_id, parent_id, advisor_id, date_from, date_to, reason, status, otp)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING_PARENT', ?)`,
      [student.id, student.parent_id, student.advisor_id, date_from, date_to, reason, otp]
    );

    // Send the approval OTP to the parent
    const [parents] = await pool.query(`SELECT email FROM parents WHERE id = ?`, [student.parent_id]);
    const parentEmail = parents.length ? parents[0].email : null;
    if (parentEmail) await sendOtpMail(parentEmail, otp);

    res.json({
      success: true,
      message: 'Outpass request submitted and OTP sent to parent',
      ...(parentEmail && isDemoEmail(parentEmail) && { demo_otp: otp })
    });

  } catch (err) {
    console.error('Error submitting outpass:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * Get all outpasses for a student
 */
router.get('/outpasses', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ success: false, message: 'Email required' });

  try {
    const [students] = await pool.query(`SELECT id FROM students WHERE email = ?`, [email]);
    if (!students.length) return res.status(404).json({ success: false, message: 'Student not found' });

    const [outpasses] = await pool.query(
      `SELECT id, date_from, date_to, reason, status, parent_approval, advisor_approval,
              hod_approval, floor_incharge_approval, created_at
       FROM outpasses WHERE student_id = ? ORDER BY created_at DESC, id DESC`,
      [students[0].id]
    );

    res.json({ success: true, data: outpasses });

  } catch (err) {
    console.error('Error fetching outpasses:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
