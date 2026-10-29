const express = require('express');
const router = express.Router();
const pool = require('../db');

// Get all outpass requests for parent
router.get('/requests', async (req, res) => {
  const { email } = req.query;
  if (!email) return res.status(400).json({ success: false, message: 'Email required' });

  try {
    const [parents] = await pool.query(`SELECT id FROM parents WHERE email = ?`, [email]);
    if (!parents.length) return res.status(404).json({ success: false, message: 'Parent not found' });

    const [requests] = await pool.query(
      `SELECT o.id, o.date_from, o.date_to, o.reason, o.status, o.parent_approval,
              s.name AS student_name, s.register_no
       FROM outpasses o
       JOIN students s ON s.id = o.student_id
       WHERE s.parent_id = ?
       ORDER BY o.created_at DESC, o.id DESC`,
      [parents[0].id]
    );

    res.json({ success: true, requests });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/Reject outpass (parent), confirmed with the OTP mailed when the request was made
router.put('/requests/:id', async (req, res) => {
  const { id } = req.params;
  const { approve, otp, email } = req.body;

  if (approve === undefined || !otp || !email) {
    return res.status(400).json({ success: false, message: 'Approval, OTP and email required' });
  }

  try {
    const [outpasses] = await pool.query(
      `SELECT o.otp, o.status, TIMESTAMPDIFF(SECOND, o.created_at, NOW()) AS age
       FROM outpasses o
       JOIN parents p ON p.id = o.parent_id
       WHERE o.id = ? AND p.email = ?`,
      [id, email]
    );

    if (!outpasses.length) return res.status(404).json({ success: false, message: 'Outpass not found' });
    const outpass = outpasses[0];

    if (outpass.status !== 'PENDING_PARENT')
      return res.status(400).json({ success: false, message: 'Request already processed' });
    if (outpass.age > 24 * 3600)
      return res.status(400).json({ success: false, message: 'OTP expired' });
    if (parseInt(otp) !== outpass.otp)
      return res.status(400).json({ success: false, message: 'Invalid OTP' });

    await pool.query(
      `UPDATE outpasses SET parent_approval = ?, status = ?, otp = NULL WHERE id = ?`,
      [approve ? 1 : 0, approve ? 'PENDING_ADVISOR' : 'REJECTED_BY_PARENT', id]
    );

    res.json({ success: true, message: approve ? 'Approved' : 'Rejected' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
