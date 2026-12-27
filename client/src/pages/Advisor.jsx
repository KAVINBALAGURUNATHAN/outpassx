import { PageHeader } from '../components/AppShell.jsx';
import ApprovalQueue, { useRequests } from '../components/ApprovalQueue.jsx';
import { api } from '../api.js';

export default function Advisor() {
  const queue = useRequests('/advisor/requests');

  const decide = (row, approve) =>
    api(`/advisor/requests/${row.id}`, { method: 'PUT', body: { approve } });

  return (
    <>
      <PageHeader
        title="Class requests"
        description="Requests from students in your class. Parents confirm by phone before you approve."
      />
      <ApprovalQueue
        stage="PENDING_ADVISOR"
        {...queue}
        decide={decide}
        waitingEmpty="New requests from your class will appear here."
        allEmpty="None of your students have sent a request yet."
      />
    </>
  );
}
