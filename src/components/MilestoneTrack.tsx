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
      className="ms-track"
      aria-label={`${doneCount} of ${items.length} milestones complete`}
    >
      <div className="ms-segments" aria-hidden="true">
        {items.map((m) => (
          <span key={m.id} className={m.done ? "ms-seg done" : "ms-seg"} />
        ))}
      </div>
      <span className="ms-label">
        {doneCount}/{items.length}
        {unit ? ` ${unit}` : ""}
      </span>
    </div>
  );
}
