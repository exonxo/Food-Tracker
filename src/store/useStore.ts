import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import { getItem, setItem, removeItem } from "../lib/storage";
import { todayISO, monthKey as toMonthKey } from "../lib/date";
import type { Entry, MonthlySummary, Package, PackageSummary } from "../types";

const UNDO_LIMIT = 5;

export const SEED_PACKAGES: Package[] = [
  { id: "pkg_veg", name: "Veg", price: 80, color: "#FFFFFF" },
  { id: "pkg_chicken", name: "Chicken", price: 120, color: "#CCCCCC" },
  { id: "pkg_egg", name: "Egg", price: 60, color: "#888888" },
  { id: "pkg_beans", name: "Beans", price: 70, color: "#444444" }
];

export const NOTIFICATION_ACTION_TO_PACKAGE: Record<string, string> = {
  veg: "pkg_veg",
  chicken: "pkg_chicken",
  egg: "pkg_egg",
  beans: "pkg_beans"
};

export type State = {
  packages: Package[];
  entries: Entry[];
  undoStack: string[];
  notificationTime: string;
  notificationsEnabled: boolean;
  hydrated: boolean;
};

export type Actions = {
  addEntry: (packageId: string) => void;
  undoLast: () => void;
  addPackage: (pkg: Omit<Package, "id">) => void;
  updatePackage: (id: string, patch: Partial<Omit<Package, "id">>) => void;
  deletePackage: (id: string) => void;
  setNotificationTime: (time: string) => void;
  toggleNotifications: (enabled: boolean) => void;
  getTodayEntries: () => Entry[];
  getEntriesByDate: () => Record<string, Entry[]>;
  getMonthlySummary: (monthKey: string) => MonthlySummary;
};

const randomId = (): string => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
};

const capacitorStorage: StateStorage = {
  getItem: (k) => getItem(k),
  setItem: (k, v) => setItem(k, v),
  removeItem: (k) => removeItem(k)
};

export const useStore = create<State & Actions>()(
  persist(
    (set, get) => ({
      packages: SEED_PACKAGES,
      entries: [],
      undoStack: [],
      notificationTime: "21:00",
      notificationsEnabled: true,
      hydrated: false,

      addEntry: (packageId) => {
        if (!get().packages.some((p) => p.id === packageId)) return;
        const entry: Entry = {
          id: randomId(),
          packageId,
          date: todayISO(),
          timestamp: Date.now()
        };
        set((state) => ({
          entries: [...state.entries, entry],
          undoStack: [...state.undoStack, entry.id].slice(-UNDO_LIMIT)
        }));
      },

      undoLast: () => {
        const { undoStack, entries } = get();
        if (undoStack.length === 0) return;
        const lastId = undoStack[undoStack.length - 1];
        set({
          entries: entries.filter((e) => e.id !== lastId),
          undoStack: undoStack.slice(0, -1)
        });
      },

      addPackage: (pkg) => {
        const newPkg: Package = { id: randomId(), ...pkg };
        set((state) => ({ packages: [...state.packages, newPkg] }));
      },

      updatePackage: (id, patch) => {
        set((state) => ({
          packages: state.packages.map((p) => (p.id === id ? { ...p, ...patch } : p))
        }));
      },

      deletePackage: (id) => {
        set((state) => ({ packages: state.packages.filter((p) => p.id !== id) }));
      },

      setNotificationTime: (time) => set({ notificationTime: time }),

      toggleNotifications: (enabled) => set({ notificationsEnabled: enabled }),

      getTodayEntries: () => {
        const today = todayISO();
        return get().entries.filter((e) => e.date === today);
      },

      getEntriesByDate: () => {
        const grouped: Record<string, Entry[]> = {};
        for (const e of get().entries) {
          (grouped[e.date] ||= []).push(e);
        }
        return grouped;
      },

      getMonthlySummary: (mk) => {
        const { entries, packages } = get();
        const monthEntries = entries.filter((e) => toMonthKey(e.date) === mk);
        const byPkg = new Map<string, PackageSummary>();
        for (const p of packages) {
          byPkg.set(p.id, {
            packageId: p.id,
            name: p.name,
            price: p.price,
            count: 0,
            total: 0
          });
        }
        for (const e of monthEntries) {
          const row = byPkg.get(e.packageId);
          if (!row) continue;
          row.count += 1;
          row.total += row.price;
        }
        const rows = Array.from(byPkg.values()).filter((r) => r.count > 0);
        const grandTotal = rows.reduce((s, r) => s + r.total, 0);
        return {
          monthKey: mk,
          totalMeals: monthEntries.length,
          grandTotal,
          packages: rows
        };
      }
    }),
    {
      name: "food-tracker",
      version: 1,
      storage: createJSONStorage(() => capacitorStorage),
      partialize: (s) => ({
        packages: s.packages,
        entries: s.entries,
        undoStack: s.undoStack,
        notificationTime: s.notificationTime,
        notificationsEnabled: s.notificationsEnabled
      }),
      onRehydrateStorage: () => (state) => {
        if (state) state.hydrated = true;
      }
    }
  )
);

export function logMealByActionId(actionId: string): void {
  const packageId = NOTIFICATION_ACTION_TO_PACKAGE[actionId];
  if (!packageId) return;
  useStore.getState().addEntry(packageId);
}
