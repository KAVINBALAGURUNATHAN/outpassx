import { useCallback, useEffect, useState } from 'react';
import { api, asList } from '../api.js';
import { useToast } from './Toast.jsx';
import Dialog from './Dialog.jsx';
import RequestTable from './RequestTable.jsx';
import { formatRange } from '../format.js';

// Loads a list endpoint and exposes reload()
export function useRequests(path) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const reload = useCallback(async () => {
    setError('');
    try {
      setRows(asList(await api(path)));
    } catch (err) {
      if (err.status !== 401 && err.status !== 403) setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => { setLoading(true); reload(); }, [reload]);
  return { rows, loading, error, reload };
}

/**
 * Tabs ("Waiting for you" / "All requests"), the request table, and the
 * approve/reject dialogs shared by the advisor, HOD and floor pages.
 * decide(row, approve) performs the API call.
 */
export default function ApprovalQueue({
  stage, rows, loading, error, reload, decide,
  toolbar, tableProps = {}, waitingEmpty, allEmpty
}) {
  const notify = useToast();
  const [tab, setTab] = useState('waiting');
  const [pending, setPending] = useState(null); // { row, approve }
  const [busyId, setBusyId] = useState(null);
  const [dialogError, setDialogError] = useState('');

  const waiting = rows.filter(r => r.status === stage);
  const shown = tab === 'waiting' ? waiting : rows;

  function open(row, approve) {
    setDialogError('');
    // Approvals go straight through; rejections ask for confirmation
    if (approve) return submit(row, true);
    setPending({ row, approve });
  }

  async function submit(row, approve) {
    setBusyId(row.id);
    setDialogError('');
    try {
      await decide(row, approve);
      notify(approve ? `Approved ${row.student_name}'s request` : `Rejected ${row.student_name}'s request`);
      setPending(null);
      await reload();
    } catch (err) {
      if (pending) setDialogError(err.message);
      else notify(err.message, 'error');
    } finally {
      setBusyId(null);
    }
  }

  const close = () => { if (!busyId) setPending(null); };

  return (
    <section className="card">
      <div className="card-toolbar">
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'waiting'} className={tab === 'waiting' ? 'tab tab-active' : 'tab'} onClick={() => setTab('waiting')}>
            Waiting for you <span className="tab-count">{waiting.length}</span>
          </button>
          <button role="tab" aria-selected={tab === 'all'} className={tab === 'all' ? 'tab tab-active' : 'tab'} onClick={() => setTab('all')}>
            All requests <span className="tab-count">{rows.length}</span>
          </button>
        </div>
        {toolbar && <div className="toolbar-actions">{toolbar(waiting)}</div>}
      </div>

      <RequestTable
        rows={shown}
        loading={loading}
        error={error}
        isActionable={r => r.status === stage}
        onApprove={r => open(r, true)}
        onReject={r => open(r, false)}
        busyId={busyId}
        emptyTitle={tab === 'waiting' ? 'You are all caught up' : 'No requests yet'}
        emptyText={tab === 'waiting' ? waitingEmpty : allEmpty}
        {...tableProps}
      />

      <Dialog
        open={!!pending}
        title={pending && (pending.approve ? 'Approve request' : 'Reject request')}
        onClose={close}
      >
        {pending && (
          <form onSubmit={e => { e.preventDefault(); submit(pending.row, pending.approve); }}>
            <p className="muted">
              {pending.row.student_name} · {formatRange(pending.row.date_from, pending.row.date_to)}
            </p>
            <p className="dialog-reason">{pending.row.reason}</p>

            {!pending.approve && (
              <p>The student will see that their request was rejected. This can't be undone.</p>
            )}
            {dialogError && <p className="error-text">{dialogError}</p>}

            <div className="dialog-actions">
              <button type="button" className="button button-secondary" onClick={close} disabled={!!busyId}>Cancel</button>
              <button
                type="submit"
                className={pending.approve ? 'button button-primary' : 'button button-danger'}
                disabled={!!busyId}
              >
                {busyId ? 'Saving…' : pending.approve ? 'Approve' : 'Reject request'}
              </button>
            </div>
          </form>
        )}
      </Dialog>
    </section>
  );
}
