export type Package = {
  id: string;
  name: string;
  price: number;
  color: string;
};

export type Entry = {
  id: string;
  packageId: string;
  date: string;
  timestamp: number;
};

export type PackageSummary = {
  packageId: string;
  name: string;
  price: number;
  count: number;
  total: number;
};

export type MonthlySummary = {
  monthKey: string;
  totalMeals: number;
  grandTotal: number;
  packages: PackageSummary[];
};
