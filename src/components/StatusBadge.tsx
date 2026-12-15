import { DeliverableStatus, STATUS_LABELS } from "@/lib/domain";

export default function StatusBadge({ status }: { status: DeliverableStatus }) {
  return <span className={`badge ${status}`}>{STATUS_LABELS[status]}</span>;
}
