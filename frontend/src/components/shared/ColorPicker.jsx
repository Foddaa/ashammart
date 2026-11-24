import { useEffect, useRef, useState } from "react";

const QUICK_COLORS = [
  { name: "Black", hexCode: "#000000" },
  { name: "White", hexCode: "#FFFFFF" },
  { name: "Navy", hexCode: "#000080" },
  { name: "Beige", hexCode: "#F5F5DC" },
  { name: "Brown", hexCode: "#8B4513" },
  { name: "Gray", hexCode: "#808080" },
  { name: "Red", hexCode: "#DC2626" },
  { name: "Green", hexCode: "#16A34A" },
];

const HEX_RE = /^#[0-9a-fA-F]{6}$/;

const Swatch = ({ hex, className = "h-4 w-4" }) => (
  <span
    className={`${className} shrink-0 border border-neutral-300`}
    style={{ backgroundColor: hex || "#ffffff" }}
  />
);

const Chevron = ({ open }) => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={`ml-auto shrink-0 text-neutral-400 transition-transform ${open ? "rotate-180" : ""}`}
  >
    <polyline points="6 9 12 15 18 9" />
  </svg>
);

const sectionLabel = "mb-2 text-[10px] uppercase tracking-wider text-neutral-400";

export default function ColorPicker({ colors, value, onChange, onCreate }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [hexCode, setHexCode] = useState("#000000");
  const [saving, setSaving] = useState(false);
  const rootRef = useRef(null);

  const selected = colors.find((color) => String(color.id) === String(value));
  const query = search.trim().toLowerCase();
  const filtered = colors.filter((color) => color.name.toLowerCase().includes(query));

  // Close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    setSearch("");
  };

  const chooseColor = (color) => {
    onChange(String(color.id));
    close();
  };

  const chooseQuickColor = async (quickColor) => {
    const existing = colors.find(
      (color) => color.hexCode?.toUpperCase() === quickColor.hexCode
    );
    if (existing) {
      chooseColor(existing);
      return;
    }
    setSaving(true);
    try {
      const color = await onCreate(quickColor);
      chooseColor(color);
    } catch {
      // Parent reports the API error; keep the current selection unchanged.
    } finally {
      setSaving(false);
    }
  };

  const createColor = async () => {
    if (!name.trim() || !HEX_RE.test(hexCode)) return;
    setSaving(true);
    try {
      const color = await onCreate({ name: name.trim(), hexCode });
      setName("");
      chooseColor(color);
    } catch {
      // Parent reports the API error; keep the picker open so the merchant can retry.
    } finally {
      setSaving(false);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      {/* Trigger */}
      <div className="flex">
        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`flex h-10 min-w-0 flex-1 items-center gap-2.5 border bg-white px-3 text-left text-sm transition-colors focus:outline-none ${
            open ? "border-black" : "border-neutral-200 hover:border-neutral-500"
          }`}
        >
          {selected ? (
            <>
              <Swatch hex={selected.hexCode} className="h-5 w-5" />
              <span className="truncate text-neutral-900">{selected.name}</span>
              <span className="hidden text-[10px] uppercase tracking-wider text-neutral-400 sm:inline">
                {selected.hexCode}
              </span>
            </>
          ) : (
            <span className="text-neutral-400">Select color</span>
          )}
          <Chevron open={open} />
        </button>
        {selected && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear color"
            title="Clear color"
            className="h-10 w-10 border border-l-0 border-neutral-200 bg-white text-neutral-400 transition-colors hover:text-red-500"
          >
            ×
          </button>
        )}
      </div>

      {/* Popover */}
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-80 max-w-[calc(100vw-3rem)] border border-neutral-200 bg-white shadow-xl">
          <div className="border-b border-neutral-100 p-3">
            <input
              autoFocus
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search colors"
              className="w-full border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-700"
            />
          </div>

          <div className="max-h-64 space-y-4 overflow-y-auto p-3">
            {!query && (
              <div>
                <p className={sectionLabel}>Quick pick</p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_COLORS.map((color) => {
                    const active = selected?.hexCode?.toUpperCase() === color.hexCode;
                    return (
                      <button
                        key={color.name}
                        type="button"
                        title={color.name}
                        aria-label={`Select ${color.name}`}
                        disabled={saving}
                        onClick={() => chooseQuickColor(color)}
                        className={`h-8 w-8 border transition-shadow disabled:opacity-50 ${
                          active
                            ? "border-neutral-900 ring-2 ring-neutral-900 ring-offset-1"
                            : "border-neutral-300 hover:ring-1 hover:ring-neutral-400"
                        }`}
                        style={{ backgroundColor: color.hexCode }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <div>
              <p className={sectionLabel}>
                {query ? "Results" : "All colors"} ({filtered.length})
              </p>
              {filtered.length > 0 ? (
                <div className="grid grid-cols-4 gap-1.5">
                  {filtered.map((color) => {
                    const active = String(value) === String(color.id);
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => chooseColor(color)}
                        title={color.name}
                        className={`flex min-w-0 flex-col items-center gap-1.5 border p-2 text-[10px] transition-colors ${
                          active
                            ? "border-neutral-900 bg-neutral-50"
                            : "border-transparent hover:border-neutral-300"
                        }`}
                      >
                        <Swatch hex={color.hexCode} className="h-8 w-8" />
                        <span className="w-full truncate text-center text-neutral-700">
                          {color.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="py-3 text-center text-xs text-neutral-400">No matching colors</p>
              )}
            </div>
          </div>

          {/* Add a new color (no nested <form>: the picker lives inside the product form) */}
          <div className="border-t border-neutral-100 bg-neutral-50 p-3">
            <p className={sectionLabel}>Add a new color</p>
            <div className="flex gap-2">
              <input
                type="color"
                value={hexCode}
                onChange={(event) => setHexCode(event.target.value)}
                aria-label="Choose color value"
                className="h-9 w-10 shrink-0 cursor-pointer border border-neutral-200 bg-white p-1"
              />
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    createColor();
                  }
                }}
                placeholder="Color name"
                className="min-w-0 flex-1 border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-700"
              />
              <button
                type="button"
                onClick={createColor}
                disabled={saving || !name.trim()}
                className="bg-neutral-900 px-3 text-xs text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
              >
                {saving ? "…" : "Add"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}