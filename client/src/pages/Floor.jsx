import { useState } from 'react';
import { PageHeader } from '../components/AppShell.jsx';
import ApprovalQueue, { useRequests } from '../components/ApprovalQueue.jsx';
import Dialog from '../components/Dialog.jsx';
import { useToast } from '../components/Toast.jsx';
import { api } from '../api.js';

export default function Floor() {
  const notify = useToast();
  const queue = useRequests('/floor/requests');
  const [confirmAll, setConfirmAll] = useState(false);
  const [busy, setBusy] = useState(false);

  const decide = (row, approve) =>
    api(`/floor/requests/${row.id}`, { method: 'PUT', body: { approve } });

  const waitingCount = queue.rows.filter(r => r.status === 'PENDING_FLOOR').length;

  async function approveAll() {
    setBusy(true);
    try {
      const data = await api('/floor/requests/bulk-approve', { method: 'PUT' });
      notify(data.message.replace(/^(\d+) request\(s\)/, (_, n) => `${n} ${n === '1' ? 'request' : 'requests'}`));
      setConfirmAll(false);
      await queue.reload();
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Floor requests"
        description="Final approval for students on your hostel floor, after the HOD has approved."
      />
      <ApprovalQueue
        stage="PENDING_FLOOR"
        {...queue}
        decide={decide}
        waitingEmpty="HOD-approved requests for your floor will appear here."
        allEmpty="No HOD-approved requests for your floor yet."
        tableProps={{ showLocation: true }}
        toolbar={() => (
          <button className="button button-secondary" disabled={!waitingCount} onClick={() => setConfirmAll(true)}>
            Approve all waiting{waitingCount ? ` (${waitingCount})` : ''}
          </button>
        )}
      />

      <Dialog open={confirmAll} title="Approve all waiting requests?" onClose={() => !busy && setConfirmAll(false)}>
        <p>
          This gives final approval to {waitingCount} {waitingCount === 1 ? 'request' : 'requests'} on your floor.
          Students can leave once approved.
        </p>
        <div className="dialog-actions">
          <button className="button button-secondary" onClick={() => setConfirmAll(false)} disabled={busy}>Cancel</button>
          <button className="button button-primary" onClick={approveAll} disabled={busy}>
            {busy ? 'Approving…' : `Approve ${waitingCount}`}
          </button>
        </div>
      </Dialog>
    </>
  );
}
