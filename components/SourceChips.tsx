import { sourceLabel } from "@/lib/format";
import type { DataSource } from "@/lib/types";

export function SourceChips({ sources }: { sources: DataSource[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {sources.map((source) => (
        <li
          key={source.id}
          className={`rounded border px-1.5 py-0.5 font-mono text-[11px] tracking-wide ${
            source.connected
              ? "border-accent/35 bg-accent-soft text-accent-strong"
              : "border-border bg-background/60 text-muted"
          }`}
        >
          {sourceLabel(source.id)}
          {!source.connected ? " (off)" : ""}
        </li>
      ))}
    </ul>
  );
}
