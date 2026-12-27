import { GraduationCap, ClipboardCheck, Building2, KeyRound } from 'lucide-react';

// Order follows the approval chain
export const ROLES = {
  student: {
    title: 'Student',
    description: 'Request an outpass and follow its approval',
    icon: GraduationCap,
    emailHint: 'Your college email'
  },
  advisor: {
    title: 'Class advisor',
    description: 'Review requests from students in your class',
    icon: ClipboardCheck,
    emailHint: 'Your staff email',
    stage: 'PENDING_ADVISOR'
  },
  hod: {
    title: 'Head of department',
    description: 'Approve requests across your department',
    icon: Building2,
    emailHint: 'Your staff email',
    stage: 'PENDING_HOD'
  },
  floor: {
    title: 'Floor incharge',
    description: 'Give the final approval for your hostel floor',
    icon: KeyRound,
    emailHint: 'Your staff email',
    stage: 'PENDING_FLOOR'
  }
};

export const ROLE_ORDER = ['student', 'advisor', 'hod', 'floor'];
