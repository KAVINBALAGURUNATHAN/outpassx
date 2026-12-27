import { Inbox } from 'lucide-react';
import { StatusBadge } from './Status.jsx';
import { dayCount, formatRange } from '../format.js';

export function EmptyState({ title, text }) {
  return (
    <div className="empty">
      <Inbox size={20} />
      <p className="empty-title">{title}</p>
      {text && <p className="muted">{text}</p>}
    </div>
  );
}

// Shared table for the approver dashboards.
// isActionable(row) decides which rows get Approve/Reject buttons.
export default function RequestTable({
  rows, loading, error, isActionable, onApprove, onReject, busyId,
  showLocation = false, selectable = false, selected = [], onToggle, onToggleAll,
  emptyTitle = 'Nothing here yet', emptyText
}) {
  if (loading) return <div className="table-state muted">Loading requests…</div>;
  if (error) return <div className="table-state error-text">{error}</div>;
  if (!rows.length) return <EmptyState title={emptyTitle} text={emptyText} />;

  const actionable = rows.filter(isActionable);
  const allSelected = selectable && actionable.length > 0 && actionable.every(r => selected.includes(r.id));

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {selectable && (
              <th className="col-check">
                <input
                  type="checkbox"
                  aria-label="Select all waiting requests"
                  checked={allSelected}
                  disabled={!actionable.length}
                  onChange={() => onToggleAll(allSelected ? [] : actionable.map(r => r.id))}
                />
              </th>
            )}
            <th>Student</th>
            {showLocation && <th>Hostel</th>}
            <th>Dates</th>
            <th>Reason</th>
            <th>Status</th>
            <th className="col-actions"><span className="sr-only">Actions</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map(r => {
            const canAct = isActionable(r);
            const days = dayCount(r.date_from, r.date_to);
            return (
              <tr key={r.id}>
                {selectable && (
                  <td className="col-check">
                    {canAct && (
                      <input
                        type="checkbox"
                        aria-label={`Select request from ${r.student_name}`}
                        checked={selected.includes(r.id)}
                        onChange={() => onToggle(r.id)}
                      />
                    )}
                  </td>
                )}
                <td>
                  <div className="cell-primary">{r.student_name}</div>
                  {r.register_no && <div className="cell-secondary mono">{r.register_no}</div>}
                </td>
                {showLocation && (
                  <td>
                    <div className="cell-primary">{r.hostel}</div>
                    <div className="cell-secondary">Floor {r.floor}</div>
                  </td>
                )}
                <td>
                  <div className="cell-primary nowrap">{formatRange(r.date_from, r.date_to)}</div>
                  {days && <div className="cell-secondary">{days} {days === 1 ? 'day' : 'days'}</div>}
                </td>
                <td className="cell-reason">{r.reason}</td>
                <td><StatusBadge status={r.status} /></td>
                <td className="col-actions">
                  {canAct && (
                    <div className="row-actions">
                      <button className="button button-secondary button-sm" disabled={busyId === r.id} onClick={() => onReject(r)}>
                        Reject
                      </button>
                      <button className="button button-primary button-sm" disabled={busyId === r.id} onClick={() => onApprove(r)}>
                        Approve
                      </button>
                    </div>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
