import { useEffect, useRef, useState } from "react";

const SIZE_GROUPS = {
  "One size": ["One Size"],
  Letter: ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "2XL", "3XL"],
  Numeric: ["28", "30", "32", "34", "36", "38", "40", "42", "44", "46", "48"],
};

export const SIZE_TYPES = [...Object.keys(SIZE_GROUPS), "Custom"];

const norm = (value) => String(value ?? "").trim().toLowerCase();

export const classifySizeType = (name) => {
  const value = norm(name).replace(/\s+/g, "");
  if (["one size", "onesize", "os", "o/s", "free size", "freesize"].includes(value)) return "One size";
  if (/^(xs|s|m|l|xl|xxl|xxxl|[2-9]xl|[2-9]x)$/i.test(value)) return "Letter";
  if (/^\d+(?:[.,]\d+)?$/.test(value)) return "Numeric";
  return "Custom";
};

export const SizeTypeSelector = ({ value, onChange }) => (
  <div className="flex border border-neutral-200">
    {SIZE_TYPES.map((type) => (
      <button
        key={type}
        type="button"
        onClick={() => onChange(type)}
        className={`border-r border-neutral-200 px-2.5 py-1.5 text-[10px] uppercase tracking-wider last:border-r-0 ${
          value === type ? "bg-neutral-900 text-white" : "text-neutral-500 hover:text-neutral-900"
        }`}
      >
        {type}
      </button>
    ))}
  </div>
);

const sectionLabel = "mb-2 text-[10px] uppercase tracking-wider text-neutral-400";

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

const SizeChip = ({ label, active, disabled, onClick }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    className={`min-w-[3rem] border px-3 py-2 text-xs transition-colors disabled:opacity-50 ${
      active
        ? "border-neutral-900 bg-neutral-900 text-white"
        : "border-neutral-200 text-neutral-700 hover:border-neutral-700"
    }`}
  >
    {label}
  </button>
);

export default function SizePicker({ sizes, value, onChange, onCreate, sizeType }) {
  const [open, setOpen] = useState(false);
  const [customSize, setCustomSize] = useState("");
  const [saving, setSaving] = useState(false);
  const rootRef = useRef(null);

  const selected = sizes.find((size) => String(size.id) === String(value));
  const selectedName = norm(selected?.name);
  const savedTypeSizes = sizes.filter((size) =>
    classifySizeType(size.name) === sizeType &&
    !Object.values(SIZE_GROUPS).flat().some((name) => norm(name) === norm(size.name))
  );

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

  const toggle = () => {
    setOpen((current) => !current);
  };

  const chooseSize = async (name) => {
    const clean = name.trim();
    if (!clean) return;
    const existing = sizes.find((size) => norm(size.name) === norm(clean));
    if (existing) {
      onChange(String(existing.id));
      setOpen(false);
      return;
    }
    setSaving(true);
    try {
      const size = await onCreate(clean);
      onChange(String(size.id));
      setOpen(false);
    } catch {
      // Parent reports the API error; keep the current selection unchanged.
    } finally {
      setSaving(false);
    }
  };

  const addCustomSize = async () => {
    if (!customSize.trim()) return;
    await chooseSize(customSize);
    setCustomSize("");
  };

  return (
    <div ref={rootRef} className="relative">
      {/* Trigger */}
      <div className="flex">
        <button
          type="button"
          onClick={toggle}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={`flex h-10 min-w-0 flex-1 items-center gap-2.5 border bg-white px-3 text-left text-sm transition-colors focus:outline-none ${
            open ? "border-black" : "border-neutral-200 hover:border-neutral-500"
          }`}
        >
          {selected ? (
            <span className="truncate text-neutral-900">{selected.name}</span>
          ) : (
            <span className="text-neutral-400">Select size</span>
          )}
          <Chevron open={open} />
        </button>
        {selected && (
          <button
            type="button"
            onClick={() => onChange("")}
            aria-label="Clear size"
            title="Clear size"
            className="h-10 w-10 border border-l-0 border-neutral-200 bg-white text-neutral-400 transition-colors hover:text-red-500"
          >
            ×
          </button>
        )}
      </div>

      {/* Popover */}
      {open && (
        <div className="absolute left-0 top-full z-40 mt-1 w-80 max-w-[calc(100vw-3rem)] border border-neutral-200 bg-white shadow-xl">
          <div className="max-h-64 overflow-y-auto p-3">
            {sizeType === "Custom" ? (
              <>
                <p className={sectionLabel}>Add a custom size</p>
                <div className="flex gap-2">
                  <input
                    autoFocus
                    value={customSize}
                    onChange={(event) => setCustomSize(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addCustomSize();
                      }
                    }}
                    placeholder="e.g. EU 39 or 120 cm"
                    className="min-w-0 flex-1 border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-700"
                  />
                  <button
                    type="button"
                    onClick={addCustomSize}
                    disabled={saving || !customSize.trim()}
                    className="bg-neutral-900 px-3 text-xs text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
                  >
                    {saving ? "…" : "Add"}
                  </button>
                </div>

                {savedTypeSizes.length > 0 && (
                  <div className="mt-4">
                    <p className={sectionLabel}>Saved custom sizes</p>
                    <div className="flex flex-wrap gap-1.5">
                      {savedTypeSizes.map((size) => (
                        <SizeChip
                          key={size.id}
                          label={size.name}
                          active={selectedName === norm(size.name)}
                          disabled={saving}
                          onClick={() => chooseSize(size.name)}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {[...SIZE_GROUPS[sizeType], ...savedTypeSizes.map((size) => size.name)].map((name) => (
                  <SizeChip
                    key={name}
                    label={name}
                    active={selectedName === norm(name)}
                    disabled={saving}
                    onClick={() => chooseSize(name)}
                  />
                ))}
                {sizeType === "Numeric" && (
                  <div className="mt-3 flex w-full gap-2 border-t border-neutral-100 pt-3">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={customSize}
                      onChange={(event) => setCustomSize(event.target.value)}
                      placeholder="Add another numeric size"
                      className="min-w-0 flex-1 border border-neutral-200 px-3 py-2 text-sm outline-none focus:border-neutral-700"
                    />
                    <button
                      type="button"
                      onClick={() => { chooseSize(customSize); setCustomSize(""); }}
                      disabled={saving || !customSize.trim()}
                      className="bg-neutral-900 px-3 text-xs text-white transition-colors hover:bg-neutral-800 disabled:opacity-40"
                    >
                      {saving ? "…" : "Add"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
