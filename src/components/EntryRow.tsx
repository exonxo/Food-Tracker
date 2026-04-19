import type { Entry, Package } from "../types";
import { formatTime } from "../lib/date";

type Props = {
  entry: Entry;
  pkg?: Package;
  showTime?: boolean;
};

export function EntryRow({ entry, pkg, showTime = true }: Props) {
  return (
    <div className="entry-row">
      <span className="entry-row__name">{pkg?.name ?? "Deleted package"}</span>
      <span className="entry-row__meta">
        {showTime ? formatTime(entry.timestamp) : null}
        {pkg ? <span className="entry-row__price">₹{pkg.price}</span> : null}
      </span>
    </div>
  );
}
