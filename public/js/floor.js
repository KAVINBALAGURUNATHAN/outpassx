async function loadRequests() {
  const tbody = document.querySelector("#outpassTable tbody");
  try {
    const res = await fetch(`/floor/requests?email=${encodeURIComponent(email)}`);
    const requests = await res.json();
    tbody.innerHTML = '';

    if (!requests.length) {
      tbody.innerHTML = `<tr class="empty-row"><td colspan="8">No requests available</td></tr>`;
      return;
    }

    requests.forEach(req => {
      const pending = req.status === 'PENDING_FLOOR';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${esc(req.student_name)}</td>
        <td>${esc(req.register_no)}</td>
        <td>${esc(req.hostel)} - Floor ${esc(req.floor)}</td>
        <td>${esc(req.date_from)}</td>
        <td>${esc(req.date_to)}</td>
        <td>${esc(req.reason)}</td>
        <td>${statusLabel(req.status)}</td>
        <td>${pending ? `
          <button class="approve" onclick="updateRequest(${req.id}, true)">Approve</button>
          <button class="reject" onclick="updateRequest(${req.id}, false)">Reject</button>` : '—'}
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    alert('Failed to load requests: ' + err.message);
  }
}

async function updateRequest(id, approve) {
  try {
    const res = await fetch(`/floor/requests/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approve })
    });
    const data = await res.json();
    alert(data.message);
    loadRequests();
  } catch (err) {
    alert('Error: ' + err.message);
  }
}

document.getElementById('bulkApprove').addEventListener('click', async () => {
  try {
    const res = await fetch('/floor/requests/bulk-approve', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email })
    });
    const data = await res.json();
    alert(data.message);
    loadRequests();
  } catch (err) {
    alert('Bulk approve failed: ' + err.message);
  }
});

loadRequests();
