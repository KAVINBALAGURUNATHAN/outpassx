import { Check, X } from 'lucide-react';

const STATUS = {
  PENDING_PARENT: { label: 'Waiting for parent', tone: 'pending' },
  PENDING_ADVISOR: { label: 'Waiting for advisor', tone: 'pending' },
  PENDING_HOD: { label: 'Waiting for HOD', tone: 'pending' },
  PENDING_FLOOR: { label: 'Waiting for floor incharge', tone: 'pending' },
  APPROVED: { label: 'Approved', tone: 'approved' },
  REJECTED_BY_PARENT: { label: 'Rejected by parent', tone: 'rejected' },
  REJECTED_BY_ADVISOR: { label: 'Rejected by advisor', tone: 'rejected' },
  REJECTED_BY_HOD: { label: 'Rejected by HOD', tone: 'rejected' },
  REJECTED_BY_FLOOR: { label: 'Rejected by floor incharge', tone: 'rejected' }
};

export function StatusBadge({ status }) {
  const s = STATUS[status] || { label: status, tone: 'neutral' };
  return <span className={`badge badge-${s.tone}`}>{s.label}</span>;
}

const STAGES = [
  { key: 'advisor_approval', label: 'Advisor' },
  { key: 'hod_approval', label: 'HOD' },
  { key: 'floor_incharge_approval', label: 'Floor' }
];

// Three-step approval track for a student's request (parents confirm by phone outside the app)
export function ApprovalProgress({ outpass }) {
  const firstOpen = STAGES.findIndex(s => outpass[s.key] === null || outpass[s.key] === undefined);
  const rejected = String(outpass.status).startsWith('REJECTED');

  return (
    <ol className="progress" aria-label="Approval progress">
      {STAGES.map((stage, i) => {
        const value = outpass[stage.key];
        let state = 'upcoming';
        if (value === 1 || value === true) state = 'done';
        else if (value === 0 || value === false) state = 'rejected';
        else if (!rejected && i === firstOpen) state = 'current';

        return (
          <li key={stage.key} className={`progress-step progress-${state}`}>
            <span className="progress-dot">
              {state === 'done' && <Check size={12} strokeWidth={3} />}
              {state === 'rejected' && <X size={12} strokeWidth={3} />}
            </span>
            <span className="progress-label">{stage.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
