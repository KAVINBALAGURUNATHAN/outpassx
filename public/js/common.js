// Shared helpers for all dashboards
const email = new URLSearchParams(window.location.search).get('email');
if (!email) window.location.href = 'index.html';

// Escape user-supplied text before inserting it into HTML
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

const STATUS_LABELS = {
  PENDING_PARENT: 'Pending Parent',
  PENDING_ADVISOR: 'Pending Advisor',
  PENDING_HOD: 'Pending HOD',
  PENDING_FLOOR: 'Pending Floor Incharge',
  APPROVED: 'Approved',
  REJECTED_BY_PARENT: 'Rejected by Parent',
  REJECTED_BY_ADVISOR: 'Rejected by Advisor',
  REJECTED_BY_HOD: 'Rejected by HOD',
  REJECTED_BY_FLOOR: 'Rejected by Floor Incharge'
};

function statusLabel(status) {
  return esc(STATUS_LABELS[status] || status);
}

function approvalLabel(value) {
  return value === null || value === undefined ? 'Pending' : (value ? 'Yes' : 'No');
}

// Signed-in bar with logout
document.addEventListener('DOMContentLoaded', () => {
  const bar = document.createElement('div');
  bar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:15px;color:#555;font-size:14px;';
  bar.innerHTML = `<span>Signed in as <b>${esc(email)}</b></span><a href="index.html">Logout</a>`;
  document.body.prepend(bar);
});
