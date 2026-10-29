const tableBody = document.getElementById("tableBody");
const advisorFilter = document.getElementById("advisorFilter");

async function loadAdvisors() {
  try {
    const res = await fetch('/hod/advisors');
    const advisors = await res.json();
    advisors.forEach(a => {
      const opt = document.createElement("option");
      opt.value = a.id;
      opt.textContent = a.name;
      advisorFilter.appendChild(opt);
    });
  } catch (err) {
    console.error("Failed to load advisors:", err);
  }
}

async function loadRequests(advisorId = "") {
  tableBody.innerHTML = `<tr><td colspan="7" class="empty">Loading requests...</td></tr>`;
  try {
    const res = await fetch(`/hod/requests?advisorId=${encodeURIComponent(advisorId)}`);
    const data = await res.json();
    tableBody.innerHTML = "";
    if (!data.length) {
      tableBody.innerHTML = `<tr><td colspan="7" class="empty">No requests to display</td></tr>`;
      return;
    }
    data.forEach(req => {
      const pending = req.status === 'PENDING_HOD';
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${pending ? `<input type="checkbox" class="selectRow" data-id="${req.id}">` : ''}</td>
        <td>${esc(req.student_name)}</td>
        <td>${esc(req.date_from)}</td>
        <td>${esc(req.date_to)}</td>
        <td>${esc(req.reason)}</td>
        <td>${statusLabel(req.status)}</td>
        <td>${pending ? `
          <button class="approve" onclick="approveRequest(${req.id}, true)">Approve</button>
          <button class="reject" onclick="approveRequest(${req.id}, false)">Reject</button>` : '—'}
        </td>
      `;
      tableBody.appendChild(tr);
    });
  } catch (err) {
    console.error("Failed to load requests:", err);
    tableBody.innerHTML = `<tr><td colspan="7" class="empty">Error loading requests</td></tr>`;
  }
}

async function approveRequest(id, approve) {
  try {
    const res = await fetch(`/hod/requests/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ approve })
    });
    const data = await res.json();
    alert(data.message);
    loadRequests(advisorFilter.value);
  } catch (err) {
    alert("Error approving/rejecting request");
  }
}

document.getElementById("bulkApprove").addEventListener("click", async () => {
  const selected = Array.from(document.querySelectorAll(".selectRow:checked")).map(cb => Number(cb.dataset.id));
  if (!selected.length) return alert("No requests selected for bulk approve");
  try {
    const res = await fetch('/hod/requests/bulk-approve', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ids: selected })
    });
    const data = await res.json();
    alert(data.message);
    loadRequests(advisorFilter.value);
  } catch (err) {
    alert("Error bulk approving requests");
  }
});

advisorFilter.addEventListener("change", () => loadRequests(advisorFilter.value));

loadAdvisors();
loadRequests();
