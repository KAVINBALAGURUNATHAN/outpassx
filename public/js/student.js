// Fetch all outpasses
async function fetchOutpasses() {
  const res = await fetch(`/student/outpasses?email=${encodeURIComponent(email)}`);
  const data = await res.json();
  const tbody = document.querySelector('#outpass_table tbody');
  if (!data.success) {
    tbody.innerHTML = `<tr><td colspan="9">${esc(data.message)}</td></tr>`;
    return;
  }

  tbody.innerHTML = data.data.length ? '' : '<tr><td colspan="9">No outpass requests yet</td></tr>';
  data.data.forEach(o => {
    tbody.innerHTML += `
      <tr>
        <td>${o.id}</td>
        <td>${esc(o.date_from)}</td>
        <td>${esc(o.date_to)}</td>
        <td>${esc(o.reason)}</td>
        <td>${statusLabel(o.status)}</td>
        <td>${approvalLabel(o.parent_approval)}</td>
        <td>${approvalLabel(o.advisor_approval)}</td>
        <td>${approvalLabel(o.hod_approval)}</td>
        <td>${approvalLabel(o.floor_incharge_approval)}</td>
      </tr>
    `;
  });
}

// Submit outpass
async function submitOutpass() {
  const date_from = document.getElementById('date_from').value;
  const date_to = document.getElementById('date_to').value;
  const reason = document.getElementById('reason').value.trim();

  if (!date_from || !date_to || !reason) {
    alert('All fields are required!');
    return;
  }

  const res = await fetch('/student/request-outpass', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, date_from, date_to, reason })
  });
  const data = await res.json();
  alert(data.demo_otp
    ? `${data.message}.\n\nDemo mode: the parent's approval OTP is ${data.demo_otp}`
    : data.message);
  if (data.success) document.getElementById('reason').value = '';
  fetchOutpasses();
}

// Initial load
fetchOutpasses();
