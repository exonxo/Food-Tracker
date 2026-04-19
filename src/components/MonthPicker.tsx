import { monthLabel, shiftMonth } from "../lib/date";

type Props = {
  value: string;
  onChange: (next: string) => void;
};

export function MonthPicker({ value, onChange }: Props) {
  return (
    <div className="month-picker">
      <button
        className="month-picker__btn"
        onClick={() => onChange(shiftMonth(value, -1))}
        aria-label="Previous month"
      >
        ‹
      </button>
      <span className="month-picker__label">{monthLabel(value)}</span>
      <button
        className="month-picker__btn"
        onClick={() => onChange(shiftMonth(value, 1))}
        aria-label="Next month"
      >
        ›
      </button>
    </div>
  );
}
