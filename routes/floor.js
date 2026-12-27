const express = require('express');
const router = express.Router();
const pool = require('../db');

// The signed-in floor incharge comes from the session token (req.user), never from the request
async function getIncharge(email) {
  const [rows] = await pool.query(`SELECT hostel, floor FROM floor_incharges WHERE email = ?`, [email]);
  return rows[0];
}

// GET HOD-approved requests for students on this floor incharge's floor
router.get('/requests', async (req, res) => {
  try {
    const incharge = await getIncharge(req.user.email);
    if (!incharge) return res.json([]);

    const [requests] = await pool.query(
      `SELECT o.id, o.date_from, o.date_to, o.reason, o.status, o.hod_approval,
              s.name AS student_name, s.register_no, s.hostel, s.floor
       FROM outpasses o
       JOIN students s ON o.student_id = s.id
       WHERE o.hod_approval = 1 AND s.hostel = ? AND s.floor = ?
       ORDER BY o.created_at DESC, o.id DESC`,
      [incharge.hostel, incharge.floor]
    );

    res.json(requests);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Bulk approve all pending requests on this floor (declared before /requests/:id)
router.put('/requests/bulk-approve', async (req, res) => {
  try {
    const incharge = await getIncharge(req.user.email);
    if (!incharge) return res.status(404).json({ success: false, message: 'Floor incharge not found' });

    const [result] = await pool.query(
      `UPDATE outpasses o JOIN students s ON o.student_id = s.id
       SET o.floor_incharge_approval = 1, o.status = 'APPROVED'
       WHERE o.status = 'PENDING_FLOOR' AND s.hostel = ? AND s.floor = ?`,
      [incharge.hostel, incharge.floor]
    );

    res.json({ success: true, message: `${result.affectedRows} request(s) approved` });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Approve/Reject a single request on this floor
router.put('/requests/:id', async (req, res) => {
  const { id } = req.params;
  const { approve } = req.body;

  try {
    const incharge = await getIncharge(req.user.email);
    if (!incharge) return res.status(404).json({ success: false, message: 'Floor incharge not found' });

    const [result] = await pool.query(
      `UPDATE outpasses o JOIN students s ON o.student_id = s.id
       SET o.floor_incharge_approval = ?, o.status = ?
       WHERE o.id = ? AND o.status = 'PENDING_FLOOR' AND s.hostel = ? AND s.floor = ?`,
      [approve ? 1 : 0, approve ? 'APPROVED' : 'REJECTED_BY_FLOOR', id, incharge.hostel, incharge.floor]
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
