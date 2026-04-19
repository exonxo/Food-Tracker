import { Share } from "@capacitor/share";
import { Capacitor } from "@capacitor/core";
import type { MonthlySummary } from "../types";
import { monthLabel } from "./date";

export function buildSummaryText(summary: MonthlySummary): string {
  const lines: string[] = [];
  lines.push(`Month: ${monthLabel(summary.monthKey)}`);
  lines.push("");
  for (const row of summary.packages) {
    lines.push(`${row.name}: ${row.count} \u00d7 ${row.price} = ${row.total}`);
  }
  lines.push("");
  lines.push(`Total: \u20b9${summary.grandTotal}`);
  return lines.join("\n");
}

export async function shareSummary(summary: MonthlySummary): Promise<void> {
  const text = buildSummaryText(summary);
  if (Capacitor.isNativePlatform()) {
    await Share.share({ title: "Food Tracker Summary", text, dialogTitle: "Share summary" });
    return;
  }
  if (typeof navigator !== "undefined" && "share" in navigator) {
    try {
      await (navigator as Navigator & { share: (d: { text: string }) => Promise<void> }).share({
        text
      });
      return;
    } catch {
      // fall through to clipboard
    }
  }
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(text);
  }
}
