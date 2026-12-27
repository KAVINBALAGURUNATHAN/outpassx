import { useState } from 'react';
import { PageHeader } from '../components/AppShell.jsx';
import { ApprovalProgress, StatusBadge } from '../components/Status.jsx';
import { EmptyState } from '../components/RequestTable.jsx';
import { useRequests } from '../components/ApprovalQueue.jsx';
import { useToast } from '../components/Toast.jsx';
import { api } from '../api.js';
import { dayCount, formatDate, formatRange, todayISO } from '../format.js';

export default function Student() {
  const notify = useToast();
  const { rows, loading, error, reload } = useRequests('/student/outpasses');
  const [form, setForm] = useState({ date_from: '', date_to: '', reason: '' });
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const set = key => e => setForm(f => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    const reason = form.reason.trim();
    if (!form.date_from || !form.date_to || !reason) return setFormError('Fill in both dates and a reason.');
    if (form.date_to < form.date_from) return setFormError('The return date must be on or after the leaving date.');

    setBusy(true);
    setFormError('');
    try {
      await api('/student/request-outpass', { method: 'POST', body: { ...form, reason } });
      notify('Request sent to your class advisor');
      setForm({ date_from: '', date_to: '', reason: '' });
      await reload();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader title="Outpass requests" description="Request permission to leave the hostel and follow each approval." />

      <div className="layout-split">
        <section className="card card-padded">
          <h2 className="card-title">New request</h2>
          <form onSubmit={submit} noValidate>
            <div className="field-row">
              <label className="field">
                <span className="field-label">Leaving on</span>
                <input className="input" type="date" min={todayISO()} value={form.date_from} onChange={set('date_from')} />
              </label>
              <label className="field">
                <span className="field-label">Returning on</span>
                <input className="input" type="date" min={form.date_from || todayISO()} value={form.date_to} onChange={set('date_to')} />
              </label>
            </div>
            <label className="field">
              <span className="field-label">Reason</span>
              <textarea className="input textarea" rows={3} maxLength={250} placeholder="For example: going home for a family function" value={form.reason} onChange={set('reason')} />
            </label>
            {formError && <p className="error-text" role="alert">{formError}</p>}
            <button className="button button-primary" type="submit" disabled={busy}>
              {busy ? 'Sending…' : 'Send request'}
            </button>
          </form>

          <p className="field-hint card-footnote">Your class advisor, HOD and floor incharge approve it in turn. Your advisor may call your parent to confirm first.</p>
        </section>

        <section className="card">
          <div className="card-toolbar"><h2 className="card-title">Your requests</h2></div>
          {loading ? <div className="table-state muted">Loading requests…</div>
            : error ? <div className="table-state error-text">{error}</div>
            : !rows.length ? <EmptyState title="No requests yet" text="Requests you send will appear here with their approval progress." />
            : (
              <ul className="request-list">
                {rows.map(o => {
                  const days = dayCount(o.date_from, o.date_to);
                  return (
                    <li key={o.id} className="request-item">
                      <div className="request-head">
                        <div>
                          <div className="cell-primary">{formatRange(o.date_from, o.date_to)}</div>
                          <div className="cell-secondary">{days} {days === 1 ? 'day' : 'days'} · requested {formatDate(o.created_at)}</div>
                        </div>
                        <StatusBadge status={o.status} />
                      </div>
                      <p className="request-reason">{o.reason}</p>
                      <ApprovalProgress outpass={o} />
                    </li>
                  );
                })}
              </ul>
            )}
        </section>
      </div>
    </>
  );
}
