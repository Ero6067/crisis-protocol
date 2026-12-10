import { useState } from "react";

export type View = "tiles" | "list";

const VIEWS: { key: View; label: string }[] = [
  { key: "tiles", label: "Tiles" },
  { key: "list", label: "List" },
];

const read = (storageKey: string): View => {
  try {
    return localStorage.getItem(storageKey) === "list" ? "list" : "tiles";
  } catch {
    return "tiles";
  }
};

/** Tiles or list, remembered in the browser between visits under `storageKey`. */
export const useSavedView = (storageKey: string) => {
  const [view, setView] = useState<View>(() => read(storageKey));
  const choose = (next: View) => {
    setView(next);
    try {
      localStorage.setItem(storageKey, next);
    } catch {
      // storage blocked (e.g. private mode): the choice just isn't remembered
    }
  };
  return [view, choose] as const;
};

interface Props {
  view: View;
  onChange: (view: View) => void;
  /** Read out by screen readers, e.g. "Roster layout". */
  label: string;
}

/** The Tiles / List switch. */
const ViewToggle = ({ view, onChange, label }: Props) => (
  <div className="view-toggle" role="group" aria-label={label}>
    {VIEWS.map((v) => (
      <button
        key={v.key}
        type="button"
        className="view-toggle__btn"
        aria-pressed={view === v.key}
        onClick={() => onChange(v.key)}
      >
        {v.label}
      </button>
    ))}
  </div>
);

export default ViewToggle;
