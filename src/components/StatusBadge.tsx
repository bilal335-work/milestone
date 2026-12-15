import { DeliverableStatus, STATUS_LABELS } from "@/lib/domain";

export default function StatusBadge({ status }: { status: DeliverableStatus }) {
  return (
    <span className={`badge ${status}`}>
      <span className="badge-dot" aria-hidden="true" />
      {STATUS_LABELS[status]}
    </span>
  );
}
