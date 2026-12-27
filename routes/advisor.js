const express = require('express');
const router = express.Router();
const pool = require('../db');

// The signed-in advisor comes from the session token (req.user), never from the request
async function getAdvisorId(email) {
  const [rows] = await pool.query(`SELECT id FROM advisors WHERE email = ?`, [email]);
  return rows.length ? rows[0].id : null;
}

// Get requests assigned to the signed-in advisor
router.get('/requests', async (req, res) => {
  try {
    const advisorId = await getAdvisorId(req.user.email);
    if (!advisorId) return res.json([]);

    // New requests come straight to the advisor (parents confirm by phone outside the app).
    // Requests from before that change that never got past the parent are left out.
    const [requests] = await pool.query(
      `SELECT o.id, o.date_from, o.date_to, o.reason, o.status, s.name AS student_name, s.register_no
       FROM outpasses o JOIN students s ON o.student_id = s.id
       WHERE o.advisor_id = ? AND o.status NOT IN ('PENDING_PARENT', 'REJECTED_BY_PARENT')
       ORDER BY o.created_at DESC, o.id DESC`,
      [advisorId]
    );

    res.json(requests);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Approve/Reject a request assigned to this advisor
router.put('/requests/:id', async (req, res) => {
  const { id } = req.params;
  const { approve } = req.body;

  try {
    const advisorId = await getAdvisorId(req.user.email);
    if (!advisorId) return res.status(404).json({ success: false, message: 'Advisor not found' });

    const [result] = await pool.query(
      `UPDATE outpasses SET advisor_approval = ?, status = ?
       WHERE id = ? AND advisor_id = ? AND status = 'PENDING_ADVISOR'`,
      [approve ? 1 : 0, approve ? 'PENDING_HOD' : 'REJECTED_BY_ADVISOR', id, advisorId]
    );
    if (!result.affectedRows)
      return res.status(400).json({ success: false, message: 'Request is not awaiting your approval' });

    res.json({ success: true, message: approve ? 'Approved' : 'Rejected' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
