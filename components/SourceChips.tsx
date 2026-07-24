import { sourceLabel } from "@/lib/format";
import type { DataSource } from "@/lib/types";

export function SourceChips({ sources }: { sources: DataSource[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {sources.map((source) => (
        <li
          key={source.id}
          className={`rounded border px-1.5 py-0.5 text-xs ${
            source.connected
              ? "border-accent/30 bg-accent-soft text-accent-strong"
              : "border-border bg-background text-muted"
          }`}
        >
          {sourceLabel(source.id)}
          {!source.connected ? " (off)" : ""}
        </li>
      ))}
    </ul>
  );
}
