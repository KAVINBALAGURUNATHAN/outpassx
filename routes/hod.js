const express = require('express');
const router = express.Router();
const pool = require('../db');

// The signed-in HOD comes from the session token (req.user), never from the request.
// An HOD sees and acts on students whose class advisor is in the HOD's department.
async function getDepartment(email) {
  const [rows] = await pool.query(`SELECT department FROM hods WHERE email = ?`, [email]);
  return rows.length ? rows[0].department : undefined;
}

// Advisors in this HOD's department, for the dashboard filter
router.get('/advisors', async (req, res) => {
  try {
    const department = await getDepartment(req.user.email);
    if (department === undefined) return res.json([]);

    const [advisors] = await pool.query(
      `SELECT id, name FROM advisors WHERE department <=> ? ORDER BY name`,
      [department]
    );
    res.json(advisors);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET requests for HOD approval (only advisor-approved requests in this department)
router.get('/requests', async (req, res) => {
  const { advisorId } = req.query;

  try {
    const department = await getDepartment(req.user.email);
    if (department === undefined) return res.json([]);

    let query = `
      SELECT o.id, o.date_from, o.date_to, o.reason, o.status, o.advisor_approval, o.hod_approval,
             s.name AS student_name, s.register_no
      FROM outpasses o
      JOIN students s ON o.student_id = s.id
      JOIN advisors a ON o.advisor_id = a.id
      WHERE o.advisor_approval = 1 AND a.department <=> ?
    `;
    const params = [department];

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

// Bulk approve selected requests in this department (declared before /requests/:id)
router.put('/requests/bulk-approve', async (req, res) => {
  const { ids } = req.body; // array of outpass IDs
  if (!Array.isArray(ids) || !ids.length)
    return res.status(400).json({ success: false, message: 'IDs required' });

  try {
    const department = await getDepartment(req.user.email);
    if (department === undefined) return res.status(404).json({ success: false, message: 'HOD not found' });

    const [result] = await pool.query(
      `UPDATE outpasses o JOIN advisors a ON o.advisor_id = a.id
       SET o.hod_approval = 1, o.status = 'PENDING_FLOOR'
       WHERE o.id IN (?) AND o.status = 'PENDING_HOD' AND a.department <=> ?`,
      [ids, department]
    );

    res.json({ success: true, message: `${result.affectedRows} request(s) approved` });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/Reject a single request in this department
router.put('/requests/:id', async (req, res) => {
  const { id } = req.params;
  const { approve } = req.body;

  try {
    const department = await getDepartment(req.user.email);
    if (department === undefined) return res.status(404).json({ success: false, message: 'HOD not found' });

    const [result] = await pool.query(
      `UPDATE outpasses o JOIN advisors a ON o.advisor_id = a.id
       SET o.hod_approval = ?, o.status = ?
       WHERE o.id = ? AND o.status = 'PENDING_HOD' AND a.department <=> ?`,
      [approve ? 1 : 0, approve ? 'PENDING_FLOOR' : 'REJECTED_BY_HOD', id, department]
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
