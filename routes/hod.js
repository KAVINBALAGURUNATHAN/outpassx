const express = require('express');
const router = express.Router();
const pool = require('../db');

// Advisors list for the HOD filter
router.get('/advisors', async (req, res) => {
  try {
    const [advisors] = await pool.query(`SELECT id, name FROM advisors ORDER BY name`);
    res.json(advisors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET requests for HOD approval (only advisor-approved requests)
router.get('/requests', async (req, res) => {
  const { advisorId } = req.query;

  try {
    let query = `
      SELECT o.id, o.date_from, o.date_to, o.reason, o.status, o.advisor_approval, o.hod_approval,
             s.name AS student_name, s.register_no
      FROM outpasses o
      JOIN students s ON o.student_id = s.id
      WHERE o.advisor_approval = 1
    `;
    const params = [];

    if (advisorId) {
      query += ` AND o.advisor_id = ?`;
      params.push(advisorId);
    }

    query += ` ORDER BY o.created_at DESC, o.id DESC`;

    const [requests] = await pool.query(query, params);
    res.json(requests);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk approve multiple requests (declared before /requests/:id so it isn't captured as an id)
router.put('/requests/bulk-approve', async (req, res) => {
  const { ids } = req.body; // array of outpass IDs
  if (!ids || !ids.length) return res.status(400).json({ success: false, message: 'IDs required' });

  try {
    const [result] = await pool.query(
      `UPDATE outpasses
       SET hod_approval = 1, status = 'PENDING_FLOOR'
       WHERE id IN (?) AND status = 'PENDING_HOD'`,
      [ids]
    );

    res.json({ success: true, message: `${result.affectedRows} request(s) approved` });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/Reject single request
router.put('/requests/:id', async (req, res) => {
  const { id } = req.params;
  const { approve } = req.body;

  try {
    const [result] = await pool.query(
      `UPDATE outpasses
       SET hod_approval = ?, status = ?
       WHERE id = ? AND status = 'PENDING_HOD'`,
      [approve ? 1 : 0, approve ? 'PENDING_FLOOR' : 'REJECTED_BY_HOD', id]
    );
    if (!result.affectedRows)
      return res.status(400).json({ success: false, message: 'Request is not awaiting HOD approval' });

    res.json({ success: true, message: approve ? 'Approved' : 'Rejected' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
