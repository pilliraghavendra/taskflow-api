import { PRIORITY_LABELS, STATUS_LABELS } from '../utils/taskConstants';

export default function StatusBadge({ status }) {
  return (
    <span className={`badge badge-status badge-${status.toLowerCase()}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge badge-priority badge-${priority.toLowerCase()}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}
