import { useMemo } from "react";
import { useStore } from "../store/useStore";
import { EntryRow } from "../components/EntryRow";
import { formatDateLong } from "../lib/date";

export function HistoryScreen() {
  const packages = useStore((s) => s.packages);
  const entries = useStore((s) => s.entries);

  const pkgById = useMemo(() => new Map(packages.map((p) => [p.id, p])), [packages]);

  const groups = useMemo(() => {
    const map = new Map<string, typeof entries>();
    for (const e of entries) {
      const list = map.get(e.date);
      if (list) list.push(e);
      else map.set(e.date, [e]);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => (a < b ? 1 : -1))
      .map(([date, list]) => {
        const sorted = list.slice().sort((a, b) => b.timestamp - a.timestamp);
        const total = sorted.reduce((s, e) => s + (pkgById.get(e.packageId)?.price ?? 0), 0);
        return { date, entries: sorted, total };
      });
  }, [entries, pkgById]);

  return (
    <div className="screen history">
      <h1 className="screen__title">History</h1>
      {groups.length === 0 ? (
        <p className="muted">No entries yet.</p>
      ) : (
        groups.map((g) => (
          <section key={g.date} className="history__group">
            <header className="history__head">
              <span>{formatDateLong(g.date)}</span>
              <span className="muted">₹{g.total}</span>
            </header>
            <ul className="entry-list">
              {g.entries.map((e) => (
                <li key={e.id}>
                  <EntryRow entry={e} pkg={pkgById.get(e.packageId)} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
