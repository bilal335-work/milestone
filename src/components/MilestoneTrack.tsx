export default function MilestoneTrack({
  items,
  unit,
}: {
  items: { id: string; done: boolean }[];
  unit?: string;
}) {
  if (items.length === 0) return null;
  const doneCount = items.filter((m) => m.done).length;

  return (
    <div
      className="flex flex-none flex-wrap items-center gap-2.5"
      aria-label={`${doneCount} of ${items.length} milestones complete`}
    >
      <div className="flex items-center gap-1" aria-hidden="true">
        {items.map((m) => (
          <span
            key={m.id}
            className={`h-2 w-5 rounded-full transition-colors sm:w-6 ${
              m.done ? "bg-[var(--fy-700)]" : "bg-[var(--fy-soft)]"
            }`}
          />
        ))}
      </div>
      <span className="whitespace-nowrap rounded-full bg-muted px-2.5 py-1 font-mono text-[11.5px] font-semibold text-foreground">
        {doneCount}/{items.length}
        {unit ? ` ${unit}` : ""}
      </span>
    </div>
  );
}
