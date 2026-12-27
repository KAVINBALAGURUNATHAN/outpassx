const express = require('express');
const router = express.Router();
const pool = require('../db');

// The signed-in student comes from the session token (req.user), never from the request.
// Parents confirm by phone outside the app, so a new request goes straight to the class advisor.

/**
 * Submit a new outpass request for the signed-in student
 */
router.post('/request-outpass', async (req, res) => {
  const { date_from, date_to, reason } = req.body;

  if (!date_from || !date_to || !reason)
    return res.status(400).json({ success: false, message: 'All fields are required' });
  if (date_to < date_from)
    return res.status(400).json({ success: false, message: 'Return date must be after leaving date' });

  try {
    const [students] = await pool.query(
      `SELECT id, parent_id, advisor_id FROM students WHERE email = ?`, [req.user.email]
    );
    if (!students.length) return res.status(404).json({ success: false, message: 'Student not found' });

    const student = students[0];
    if (!student.advisor_id)
      return res.status(400).json({ success: false, message: 'No class advisor is assigned to you yet' });

    await pool.query(
      `INSERT INTO outpasses (student_id, parent_id, advisor_id, date_from, date_to, reason, status)
       VALUES (?, ?, ?, ?, ?, ?, 'PENDING_ADVISOR')`,
      [student.id, student.parent_id, student.advisor_id, date_from, date_to, reason]
    );

    res.json({ success: true, message: 'Outpass request sent to your class advisor' });

  } catch (err) {
    console.error('Error submitting outpass:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * Get all outpasses for the signed-in student
 */
router.get('/outpasses', async (req, res) => {
  try {
    const [students] = await pool.query(`SELECT id FROM students WHERE email = ?`, [req.user.email]);
    if (!students.length) return res.status(404).json({ success: false, message: 'Student not found' });

    const [outpasses] = await pool.query(
      `SELECT id, date_from, date_to, reason, status, advisor_approval,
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
