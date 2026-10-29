async function fetchRequests() {
  const tbody = document.querySelector('#requests_table tbody');
  try {
    const res = await fetch(`/parent/requests?email=${encodeURIComponent(email)}`);
    const data = await res.json();
    tbody.innerHTML = '';

    if (!data.success || !data.requests.length) {
      tbody.innerHTML = `<tr><td colspan="7" class="empty">${esc(data.message || 'No requests found')}</td></tr>`;
      return;
    }

    data.requests.forEach(r => {
      const pending = r.status === 'PENDING_PARENT';
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${r.id}</td>
        <td>${esc(r.student_name)}</td>
        <td>${esc(r.date_from)}</td>
        <td>${esc(r.date_to)}</td>
        <td>${esc(r.reason)}</td>
        <td>${statusLabel(r.status)}</td>
        <td>${pending ? `
          <button class="approve" onclick="approve(${r.id}, true)">Approve</button>
          <button class="reject" onclick="approve(${r.id}, false)">Reject</button>` : '—'}
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (err) {
    console.error('Error fetching requests:', err);
    tbody.innerHTML = `<tr><td colspan="7" class="empty">Error loading requests</td></tr>`;
  }
}

async function approve(id, approve) {
  const otp = prompt('Enter the OTP sent to your email for this request:');
  if (!otp) return;

  try {
    const res = await fetch(`/parent/requests/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approve, otp, email })
    });
    const data = await res.json();
    alert(data.message);
    fetchRequests();
  } catch (err) {
    alert('Error processing request');
    console.error(err);
  }
}

fetchRequests();
