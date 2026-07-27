import type { PropertyStatus } from "@/lib/types";
import { statusLabel } from "@/lib/format";

const styles: Record<PropertyStatus, string> = {
  healthy: "border-success/35 bg-success/10 text-success",
  attention: "border-warning/35 bg-warning/10 text-warning",
  critical: "border-danger/35 bg-danger/10 text-danger",
};

export function StatusBadge({ status }: { status: PropertyStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.06em] ${styles[status]}`}
    >
      {statusLabel(status)}
    </span>
  );
}
