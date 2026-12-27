import { useEffect, useState } from 'react';
import { PageHeader } from '../components/AppShell.jsx';
import ApprovalQueue, { useRequests } from '../components/ApprovalQueue.jsx';
import { useToast } from '../components/Toast.jsx';
import { api } from '../api.js';

export default function Hod() {
  const notify = useToast();
  const [advisors, setAdvisors] = useState([]);
  const [advisorId, setAdvisorId] = useState('');
  const [selected, setSelected] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const queue = useRequests(`/hod/requests${advisorId ? `?advisorId=${encodeURIComponent(advisorId)}` : ''}`);

  useEffect(() => {
    api('/hod/advisors').then(setAdvisors).catch(() => setAdvisors([]));
  }, []);

  // Drop selections that are no longer waiting (after a reload or filter change)
  useEffect(() => {
    const waitingIds = queue.rows.filter(r => r.status === 'PENDING_HOD').map(r => r.id);
    setSelected(s => s.filter(id => waitingIds.includes(id)));
  }, [queue.rows]);

  const decide = (row, approve) =>
    api(`/hod/requests/${row.id}`, { method: 'PUT', body: { approve } });

  async function approveSelected() {
    setBulkBusy(true);
    try {
      const data = await api('/hod/requests/bulk-approve', { method: 'PUT', body: { ids: selected } });
      notify(data.message.replace(/^(\d+) request\(s\)/, (_, n) => `${n} ${n === '1' ? 'request' : 'requests'}`));
      setSelected([]);
      await queue.reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBulkBusy(false);
    }
  }

  const toggle = id => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));

  return (
    <>
      <PageHeader
        title="Department requests"
        description="Requests approved by class advisors in your department."
      />
      <ApprovalQueue
        stage="PENDING_HOD"
        {...queue}
        decide={decide}
        waitingEmpty="Advisor-approved requests will appear here."
        allEmpty="No advisor-approved requests in your department yet."
        tableProps={{ selectable: true, selected, onToggle: toggle, onToggleAll: setSelected }}
        toolbar={() => (
          <>
            <select className="input select" value={advisorId} onChange={e => setAdvisorId(e.target.value)} aria-label="Filter by class advisor">
              <option value="">All advisors</option>
              {advisors.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
            </select>
            <button className="button button-primary" disabled={!selected.length || bulkBusy} onClick={approveSelected}>
              {bulkBusy ? 'Approving…' : `Approve selected${selected.length ? ` (${selected.length})` : ''}`}
            </button>
          </>
        )}
      />
    </>
  );
}
