import { useState } from "react";
import { useStore } from "../store/useStore";
import { toast } from "../lib/toast";
import { cancelDaily, scheduleDaily } from "../lib/notifications";
import type { Package } from "../types";

const GREYSCALE = ["#FFFFFF", "#CCCCCC", "#888888", "#444444"];

type DraftPackage = {
  name: string;
  price: string;
  color: string;
};

const emptyDraft = (): DraftPackage => ({ name: "", price: "", color: GREYSCALE[0] });

export function SettingsScreen() {
  const packages = useStore((s) => s.packages);
  const addPackage = useStore((s) => s.addPackage);
  const updatePackage = useStore((s) => s.updatePackage);
  const deletePackage = useStore((s) => s.deletePackage);
  const notificationTime = useStore((s) => s.notificationTime);
  const notificationsEnabled = useStore((s) => s.notificationsEnabled);
  const setNotificationTime = useStore((s) => s.setNotificationTime);
  const toggleNotifications = useStore((s) => s.toggleNotifications);

  const [draft, setDraft] = useState<DraftPackage>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<DraftPackage>(emptyDraft);

  const handleAdd = () => {
    const name = draft.name.trim();
    const price = Number(draft.price);
    if (!name || !Number.isFinite(price) || price < 0) {
      toast.emit("Enter a name and valid price");
      return;
    }
    addPackage({ name, price, color: draft.color });
    setDraft(emptyDraft());
    toast.emit(`Added ${name}`);
  };

  const startEdit = (pkg: Package) => {
    setEditingId(pkg.id);
    setEditDraft({ name: pkg.name, price: String(pkg.price), color: pkg.color });
  };

  const saveEdit = () => {
    if (!editingId) return;
    const name = editDraft.name.trim();
    const price = Number(editDraft.price);
    if (!name || !Number.isFinite(price) || price < 0) {
      toast.emit("Enter a name and valid price");
      return;
    }
    updatePackage(editingId, { name, price, color: editDraft.color });
    setEditingId(null);
    toast.emit("Saved");
  };

  const handleDelete = (pkg: Package) => {
    if (!window.confirm(`Delete ${pkg.name}? Existing entries will keep their package reference.`)) return;
    deletePackage(pkg.id);
    if (editingId === pkg.id) setEditingId(null);
    toast.emit("Deleted");
  };

  const handleTimeChange = async (time: string) => {
    setNotificationTime(time);
    if (notificationsEnabled) await scheduleDaily(time);
  };

  const handleToggle = async (enabled: boolean) => {
    toggleNotifications(enabled);
    if (enabled) {
      await scheduleDaily(notificationTime);
      toast.emit("Notifications on");
    } else {
      await cancelDaily();
      toast.emit("Notifications off");
    }
  };

  return (
    <div className="screen settings">
      <h1 className="screen__title">Settings</h1>

      <section className="settings__section">
        <h2>Packages</h2>
        <ul className="settings__pkg-list">
          {packages.map((pkg) => {
            const isEditing = editingId === pkg.id;
            return (
              <li key={pkg.id} className="settings__pkg">
                {isEditing ? (
                  <div className="settings__pkg-edit">
                    <input
                      className="input"
                      value={editDraft.name}
                      onChange={(e) => setEditDraft({ ...editDraft, name: e.target.value })}
                      placeholder="Name"
                    />
                    <input
                      className="input"
                      type="number"
                      inputMode="numeric"
                      value={editDraft.price}
                      onChange={(e) => setEditDraft({ ...editDraft, price: e.target.value })}
                      placeholder="Price"
                    />
                    <ColorRow
                      value={editDraft.color}
                      onChange={(c) => setEditDraft({ ...editDraft, color: c })}
                    />
                    <div className="settings__pkg-actions">
                      <button className="primary-btn" onClick={saveEdit}>Save</button>
                      <button className="link-btn" onClick={() => setEditingId(null)}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <div className="settings__pkg-row">
                    <span
                      className="settings__swatch"
                      style={{ backgroundColor: pkg.color }}
                      aria-hidden
                    />
                    <span className="settings__pkg-name">{pkg.name}</span>
                    <span className="muted">₹{pkg.price}</span>
                    <button className="link-btn" onClick={() => startEdit(pkg)}>Edit</button>
                    <button className="link-btn danger" onClick={() => handleDelete(pkg)}>
                      Delete
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="settings__add">
          <input
            className="input"
            placeholder="New package name"
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          />
          <input
            className="input"
            type="number"
            inputMode="numeric"
            placeholder="Price"
            value={draft.price}
            onChange={(e) => setDraft({ ...draft, price: e.target.value })}
          />
          <ColorRow
            value={draft.color}
            onChange={(c) => setDraft({ ...draft, color: c })}
          />
          <button className="primary-btn" onClick={handleAdd}>Add package</button>
        </div>
      </section>

      <section className="settings__section">
        <h2>Notifications</h2>
        <label className="settings__toggle">
          <span>Daily reminder</span>
          <input
            type="checkbox"
            checked={notificationsEnabled}
            onChange={(e) => void handleToggle(e.target.checked)}
          />
        </label>
        <label className="settings__time">
          <span>Time</span>
          <input
            className="input"
            type="time"
            value={notificationTime}
            onChange={(e) => void handleTimeChange(e.target.value)}
            disabled={!notificationsEnabled}
          />
        </label>
      </section>
    </div>
  );
}

function ColorRow({
  value,
  onChange
}: {
  value: string;
  onChange: (color: string) => void;
}) {
  return (
    <div className="color-row" role="radiogroup" aria-label="Color">
      {GREYSCALE.map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          className={`color-swatch${value === c ? " color-swatch--active" : ""}`}
          style={{ backgroundColor: c }}
          onClick={() => onChange(c)}
        />
      ))}
    </div>
  );
}
