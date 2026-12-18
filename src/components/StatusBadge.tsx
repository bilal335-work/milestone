import { DeliverableStatus, STATUS_LABELS } from "@/lib/domain";
import { PortalStatusChip, type PortalChipTone } from "./PortalUI";

const STATUS_TONE: Record<DeliverableStatus, PortalChipTone> = {
  draft: "neutral",
  in_review: "info",
  changes_requested: "warning",
  approved: "success",
};

export default function StatusBadge({ status }: { status: DeliverableStatus }) {
  return (
    <PortalStatusChip tone={STATUS_TONE[status]}>
      {STATUS_LABELS[status]}
    </PortalStatusChip>
  );
}
