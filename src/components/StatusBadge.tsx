import { DeliverableStatus, STATUS_LABELS } from "@/lib/domain";

export default function StatusBadge({ status }: { status: DeliverableStatus }) {
  return (
    <span className={`status ${status}`}>
      <span className="status-dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
