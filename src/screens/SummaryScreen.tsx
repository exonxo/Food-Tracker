import { useMemo, useState } from "react";
import { useStore } from "../store/useStore";
import { MonthPicker } from "../components/MonthPicker";
import { monthKey } from "../lib/date";
import { shareSummary } from "../lib/share";

export function SummaryScreen() {
  const [currentMonth, setCurrentMonth] = useState(() => monthKey());
  const getMonthlySummary = useStore((s) => s.getMonthlySummary);
  const entries = useStore((s) => s.entries);
  const packages = useStore((s) => s.packages);

  const summary = useMemo(
    () => getMonthlySummary(currentMonth),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentMonth, entries, packages, getMonthlySummary]
  );

  const handleShare = () => {
    void shareSummary(summary);
  };

  return (
    <div className="screen summary">
      <h1 className="screen__title">Summary</h1>
      <MonthPicker value={currentMonth} onChange={setCurrentMonth} />

      <div className="summary__stats">
        <div>
          <span className="muted">Total meals</span>
          <strong>{summary.totalMeals}</strong>
        </div>
        <div>
          <span className="muted">Grand total</span>
          <strong>₹{summary.grandTotal}</strong>
        </div>
      </div>

      {summary.packages.length === 0 ? (
        <p className="muted">No entries this month.</p>
      ) : (
        <ul className="summary__list">
          {summary.packages.map((row) => (
            <li key={row.packageId} className="summary__row">
              <span>{row.name}</span>
              <span className="muted">
                {row.count} × {row.price}
              </span>
              <span>₹{row.total}</span>
            </li>
          ))}
        </ul>
      )}

      <button
        className="primary-btn"
        onClick={handleShare}
        disabled={summary.totalMeals === 0}
      >
        Share summary
      </button>
    </div>
  );
}
