import type { Package } from "../types";

type Props = {
  pkg: Package;
  onTap: (id: string) => void;
};

export function PackageButton({ pkg, onTap }: Props) {
  return (
    <button
      className="package-btn"
      style={{ borderColor: pkg.color }}
      onClick={() => onTap(pkg.id)}
      aria-label={`Log ${pkg.name}`}
    >
      <span className="package-btn__name">{pkg.name}</span>
      <span className="package-btn__price">₹{pkg.price}</span>
    </button>
  );
}
