import ColorPicker from "@/components/shared/ColorPicker";
import SizePicker from "@/components/shared/SizePicker";

export default function VariantColorGroups({
  variants,
  colors,
  sizes,
  sizeType,
  onColorChange,
  onColorPriceChange,
  onSizeChange,
  onAddSize,
  onRemoveSize,
  onRemoveColor,
  onCreateColor,
  onCreateSize,
}) {
  const grouped = new Map();
  variants.forEach((variant, index) => {
    const key = variant.colorId ? String(variant.colorId) : variant.colorGroupKey || "__unassigned__";
    if (!grouped.has(key)) grouped.set(key, { key, colorId: variant.colorId || "", indexes: [] });
    grouped.get(key).indexes.push(index);
  });

  return (
    <div className="space-y-4">
      {[...grouped.values()].map((group) => {
        const firstVariant = variants[group.indexes[0]];
        return (
          <section key={group.key} className="border border-neutral-200 bg-neutral-50 p-3 md:p-4">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              <div className="md:col-span-4">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-400">Color</label>
                <ColorPicker
                  colors={colors}
                  value={group.colorId}
                  onChange={(value) => onColorChange(group.indexes, value)}
                  onCreate={onCreateColor}
                />
              </div>
              <div className="md:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-400">Price for this color (EGP)</label>
                <input
                  type="number"
                  value={firstVariant.price}
                  onChange={(event) => onColorPriceChange(group.indexes, "price", event.target.value)}
                  placeholder="inherit"
                  className="w-full border border-neutral-200 bg-white px-2 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div className="md:col-span-3">
                <label className="mb-1 block text-[10px] uppercase tracking-wider text-neutral-400">Old price for this color</label>
                <input
                  type="number"
                  value={firstVariant.canceledPrice}
                  onChange={(event) => onColorPriceChange(group.indexes, "canceledPrice", event.target.value)}
                  placeholder="inherit"
                  className="w-full border border-neutral-200 bg-white px-2 py-2 text-sm focus:outline-none focus:border-black"
                />
              </div>
              <div className="flex items-center gap-2 md:col-span-2 md:justify-end">
                <button type="button" onClick={() => onAddSize(group.indexes)} className="border border-neutral-900 px-3 py-2 text-xs text-neutral-900 hover:bg-neutral-900 hover:text-white">+ Add Size</button>
                <button type="button" onClick={() => onRemoveColor(group.indexes)} disabled={variants.length <= group.indexes.length} aria-label="Remove color" className="px-2 py-1 text-xl leading-none text-neutral-400 hover:text-red-500 disabled:cursor-not-allowed disabled:opacity-30">×</button>
              </div>
            </div>

            <div className="mt-4 border-t border-neutral-200 pt-3">
              <div className="mb-2 grid grid-cols-12 gap-2 text-[10px] uppercase tracking-wider text-neutral-400">
                <span className="col-span-7 sm:col-span-8">Size</span>
                <span className="col-span-4 sm:col-span-3">Quantity</span>
                <span className="col-span-1" />
              </div>
              <div className="space-y-2">
                {group.indexes.map((index) => {
                  const variant = variants[index];
                  return (
                    <div key={variant.id ?? index} className="grid grid-cols-12 items-start gap-2">
                      <div className="col-span-7 sm:col-span-8">
                        <SizePicker
                          sizes={sizes}
                          value={variant.sizeId}
                          sizeType={sizeType}
                          onChange={(value) => onSizeChange(index, "sizeId", value)}
                          onCreate={onCreateSize}
                        />
                      </div>
                      <div className="col-span-4 sm:col-span-3">
                        <input
                          type="number"
                          min="0"
                          value={variant.quantity}
                          onChange={(event) => onSizeChange(index, "quantity", event.target.value)}
                          required
                          className="h-10 w-full border border-neutral-200 bg-white px-2 text-sm focus:outline-none focus:border-black"
                        />
                      </div>
                      <button type="button" onClick={() => onRemoveSize(index)} aria-label="Remove size" className="col-span-1 h-10 text-xl leading-none text-neutral-400 hover:text-red-500">×</button>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
