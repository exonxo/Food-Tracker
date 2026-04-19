import { useMemo } from "react";
import { useStore } from "../store/useStore";
import { PackageButton } from "../components/PackageButton";
import { EntryRow } from "../components/EntryRow";
import { toast } from "../lib/toast";
import { formatDateLong, todayISO } from "../lib/date";

export function TodayScreen() {
  const packages = useStore((s) => s.packages);
  const addEntry = useStore((s) => s.addEntry);
  const undoLast = useStore((s) => s.undoLast);
  const undoStack = useStore((s) => s.undoStack);
  const entries = useStore((s) => s.entries);

  const today = todayISO();
  const todayEntries = useMemo(
    () => entries.filter((e) => e.date === today).slice().reverse(),
    [entries, today]
  );

  const pkgById = useMemo(() => new Map(packages.map((p) => [p.id, p])), [packages]);

  const todayTotal = useMemo(
    () =>
      todayEntries.reduce((sum, e) => {
        const p = pkgById.get(e.packageId);
        return sum + (p?.price ?? 0);
      }, 0),
    [todayEntries, pkgById]
  );

  const handleTap = (id: string) => {
    const pkg = pkgById.get(id);
    if (!pkg) return;
    addEntry(id);
    toast.emit(`Logged: ${pkg.name} ₹${pkg.price}`);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    undoLast();
    toast.emit("Undone");
  };

  return (
    <div className="screen today">
      <header className="today__header">
        <div className="today__date">{formatDateLong(today)}</div>
        <div className="today__total">₹{todayTotal}</div>
      </header>

      <section className="today__grid" aria-label="Tap to log a meal">
        {packages.map((pkg) => (
          <PackageButton key={pkg.id} pkg={pkg} onTap={handleTap} />
        ))}
      </section>

      <section className="today__recent">
        <div className="today__recent-head">
          <h2>Today</h2>
          <button
            className="link-btn"
            onClick={handleUndo}
            disabled={undoStack.length === 0}
          >
            Undo
          </button>
        </div>
        {todayEntries.length === 0 ? (
          <p className="muted">No meals logged yet.</p>
        ) : (
          <ul className="entry-list">
            {todayEntries.map((e) => (
              <li key={e.id}>
                <EntryRow entry={e} pkg={pkgById.get(e.packageId)} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
