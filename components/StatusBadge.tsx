import type { PropertyStatus } from "@/lib/types";
import { statusLabel } from "@/lib/format";

const styles: Record<PropertyStatus, string> = {
  healthy: "bg-[#e6f4ea] text-success",
  attention: "bg-[#fef7e0] text-warning",
  critical: "bg-[#fce8e6] text-danger",
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${styles[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}
