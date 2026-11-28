import React, { useState, useRef, useEffect } from "react";
import api from "@/api/axiosInstance";
import { useNavigate } from "react-router-dom";
import { toast } from "@/utils/popupAlerts";
import { DragDropContext, Droppable, Draggable } from "@hello-pangea/dnd";
import FilterDropdown from "@/components/shared/FilterDropdown";
import { classifySizeType, SizeTypeSelector } from "@/components/shared/SizePicker";
import VariantColorGroups from "@/components/shared/VariantColorGroups";
import { categoryGenderError, categoryMatchesProductGender } from "@/utils/categoryGenderValidation";

// Small colour swatch used inside colour options
const Swatch = ({ hex }) =>
  hex ? (
    <span
      className="inline-block w-3 h-3 border border-neutral-300 shrink-0"
      style={{ backgroundColor: hex }}
    />
  ) : null;

const colorOptionContent = (c) => (
  <span className="flex items-center gap-2">
    <Swatch hex={c.hexCode || c.hex} />
    <span className="truncate">{c.name}</span>
  </span>
);

const newColorGroupKey = () => `color-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const GENDER_OPTIONS = [
  { value: "MEN", label: "Men" },
  { value: "WOMEN", label: "Women" },
  { value: "UNISEX", label: "Both (Men and Women)" },
  { value: "KIDS", label: "Kids" },
];

const AddProduct = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [colors, setColors] = useState([]);
  const [sizes, setSizes] = useState([]);
  const [productSizeType, setProductSizeType] = useState("Letter");

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    price: "",
    canceledPrice: "",
    category: "",
    gender: "UNISEX",
    supplierCode: "",
    freeDelivery: false,
    fastDelivery: false,
  });

  const [images, setImages] = useState([]);
  const [imageColors, setImageColors] = useState([]);

  // Lightbox state — holds the preview URL of the image being viewed
  const [previewImage, setPreviewImage] = useState(null);

  const [variants, setVariants] = useState([
    { colorGroupKey: newColorGroupKey(), colorId: "", sizeId: "", price: "", canceledPrice: "", quantity: 1 },
  ]);

  // --- Fetch initial data ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        const catRes = await api.get("/api/category/all").catch(() => ({ data: [] }));
        const supRes = await api.get("/api/supplier/all").catch(() => ({ data: [] }));
        const colRes = await api.get("/api/admin/colors/all").catch(() => ({ data: [] }));
        const sizeRes = await api.get("/api/admin/sizes/all").catch(() => ({ data: [] }));

        setCategories(Array.isArray(catRes.data) ? catRes.data : []);
        setSuppliers(Array.isArray(supRes.data) ? supRes.data : []);
        setColors(Array.isArray(colRes.data) ? colRes.data : []);
        setSizes(Array.isArray(sizeRes.data) ? sizeRes.data : []);
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };
    fetchData();
  }, []);

  // Close lightbox on Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") setPreviewImage(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // --- Dropdown options (values are strings so they match form state) ---
  const categoryOptions = [
    { value: "", label: "Select category" },
    ...categories.map((c) => ({ value: String(c.id), label: c.name })),
  ];

  const supplierOptions = [
    { value: "", label: "Select supplier" },
    ...suppliers.map((s) => ({ value: String(s.code), label: s.name })),
  ];

  // --- Sync images with used colors ---
  const usedColorIds = React.useMemo(() => {
    const ids = variants
      .map((v) => v.colorId)
      .filter((id) => id && id !== "");
    return new Set(ids.map((id) => Number(id)));
  }, [variants]);

  // Remove images whose assigned color is no longer used (or keep them if null)
  useEffect(() => {
    const toRemove = imageColors
      .map((colorId, idx) => (colorId !== null && !usedColorIds.has(colorId) ? idx : -1))
      .filter((idx) => idx !== -1)
      .sort((a, b) => b - a); // remove from end to avoid index shift

    if (toRemove.length > 0) {
      const newImages = [...images];
      const newColors = [...imageColors];
      toRemove.forEach((idx) => {
        newImages.splice(idx, 1);
        newColors.splice(idx, 1);
      });
      setImages(newImages);
      setImageColors(newColors);
      toast.info(`Removed ${toRemove.length} image(s) because their color is no longer used.`);
    }
  }, [usedColorIds, images, imageColors]);

  // --- Handlers (form, variants, images) ---
  const handleInputChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const setField = (name) => (value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleToggle = (e) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  // Variant handlers
  const addColorGroup = () => {
    setVariants((current) => [...current, { colorGroupKey: newColorGroupKey(), colorId: "", sizeId: "", price: "", canceledPrice: "", quantity: 1 }]);
  };

  const addSizeToColor = (indexes) => {
    const colorVariant = variants[indexes[0]];
    setVariants((current) => [...current, {
      colorId: colorVariant.colorId,
      colorGroupKey: colorVariant.colorGroupKey,
      sizeId: "",
      price: colorVariant.price,
      canceledPrice: colorVariant.canceledPrice,
      quantity: 1,
    }]);
  };

  const removeVariant = (index) => {
    if (variants.length <= 1) {
      toast.warning("You need at least one color and size");
      return;
    }
    setVariants((current) => current.filter((_, i) => i !== index));
  };

  const updateVariant = (index, field, value) => {
    const updated = [...variants];
    updated[index][field] = value;
    setVariants(updated);
  };

  const handleSizeTypeChange = (nextType) => {
    setProductSizeType(nextType);
    setVariants((current) => current.map((variant) => {
      const selectedSize = sizes.find((size) => String(size.id) === String(variant.sizeId));
      return selectedSize && classifySizeType(selectedSize.name) !== nextType
        ? { ...variant, sizeId: "" }
        : variant;
    }));
  };

  const updateColorGroup = (indexes, field, value) => {
    setVariants((current) => {
      const existingColorVariant = field === "colorId"
        ? current.find((variant, index) => !indexes.includes(index) && String(variant.colorId) === String(value) && value !== "")
        : null;
      return current.map((variant, index) => indexes.includes(index)
        ? {
            ...variant,
            [field]: value,
            ...(existingColorVariant && field === "colorId" ? {
              price: existingColorVariant.price,
              canceledPrice: existingColorVariant.canceledPrice,
            } : {}),
          }
        : variant);
    });
  };

  const createColor = async (colorData) => {
    try {
      const { data } = await api.post("/api/admin/colors", colorData);
      setColors((current) => current.some((color) => color.id === data.id) ? current : [...current, data]);
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add color");
      throw error;
    }
  };

  const createSize = async (name) => {
    try {
      const { data } = await api.post("/api/admin/sizes", { name });
      setSizes((current) => current.some((size) => size.id === data.id) ? current : [...current, data]);
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add size");
      throw error;
    }
  };

  const hasDuplicate = () => {
    const pairs = variants.map((v) => `${v.colorId}-${v.sizeId}`);
    return new Set(pairs).size !== pairs.length;
  };

  // Image handlers
  const MAX_FILE_SIZE = 3 * 1024 * 1024;
  const MAX_TOTAL_SIZE = 12 * 1024 * 1024;

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.some((file) => file.size > MAX_FILE_SIZE)) {
      toast.error("⚠️ Each file must be smaller than 2MB.");
      fileInputRef.current.value = "";
      return;
    }
    const totalSize = [...images, ...files].reduce((sum, file) => sum + file.size, 0);
    if (totalSize > MAX_TOTAL_SIZE) {
      toast.error("⚠️ Total file size must be less than 10MB.");
      fileInputRef.current.value = "";
      return;
    }
    setImages((prev) => [...prev, ...files]);
    setImageColors((prev) => [...prev, ...files.map(() => null)]);
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImageColors((prev) => prev.filter((_, i) => i !== index));
  };

  const updateImageColor = (index, colorId) => {
    const updated = [...imageColors];
    updated[index] = colorId === "" ? null : Number(colorId);
    setImageColors(updated);
  };

  // Drag‑and‑drop reorder
  const onDragEnd = (result) => {
    if (!result.destination) return;
    const items = Array.from(images);
    const colors = Array.from(imageColors);
    const [reorderedItem] = items.splice(result.source.index, 1);
    const [reorderedColor] = colors.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    colors.splice(result.destination.index, 0, reorderedColor);
    setImages(items);
    setImageColors(colors);
  };

  // --- Submit ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.category) {
      toast.error("Please select a category.");
      return;
    }
    const selectedCategory = categories.find((category) => String(category.id) === String(formData.category));
    if (!selectedCategory) {
      toast.error("Could not verify the selected category. Reload categories and try again.");
      return;
    }
    if (!categoryMatchesProductGender(selectedCategory.gender, formData.gender)) {
      toast.error(categoryGenderError(selectedCategory.gender, formData.gender));
      return;
    }
    if (!formData.supplierCode) {
      toast.error("Please select a supplier.");
      return;
    }

    if (variants.some((variant) => !variant.sizeId)) {
      toast.error("Select a size for every color.");
      return;
    }

    if (variants.some((v) => !v.quantity || v.quantity < 1)) {
      toast.error("All variants must have a positive quantity.");
      return;
    }
    if (hasDuplicate()) {
      toast.error("Duplicate color+size combination is not allowed.");
      return;
    }

    const data = new FormData();
    images.forEach((image) => data.append("images", image));
    if (images.length === 0) data.append("images", "");

    for (const key in formData) {
      if (typeof formData[key] === "boolean") {
        data.append(key, formData[key] ? "true" : "false");
      } else {
        data.append(key, formData[key]);
      }
    }

    const variantsPayload = variants.map((v) => ({
      colorId: v.colorId || null,
      sizeId: v.sizeId || null,
      price: v.price !== "" ? parseFloat(v.price) : null,
      canceledPrice: v.canceledPrice !== "" ? parseFloat(v.canceledPrice) : null,
      quantity: parseInt(v.quantity, 10),
    }));
    data.append("variants", JSON.stringify(variantsPayload));

    const colorMappings = [];
    const map = new Map();
    imageColors.forEach((colorId, index) => {
      if (colorId !== null) {
        if (!map.has(colorId)) map.set(colorId, []);
        map.get(colorId).push(index);
      }
    });
    for (const [colorId, indices] of map) {
      colorMappings.push({ colorId: Number(colorId), imageIndices: indices });
    }
    if (colorMappings.length > 0) {
      data.append("colorImages", JSON.stringify(colorMappings));
    }

    try {
      await api.post("/api/admin/product/add", data);
      toast.success("✅ Product added successfully!");
      setFormData({
        name: "",
        code: "",
        description: "",
        price: "",
        canceledPrice: "",
        category: "",
        gender: "UNISEX",
        supplierCode: "",
        freeDelivery: false,
        fastDelivery: false,
      });
      setImages([]);
      setImageColors([]);
      setVariants([{ colorId: "", sizeId: "", price: "", canceledPrice: "", quantity: 1 }]);
      fileInputRef.current.value = "";
    } catch (error) {
      console.error(error);
      if (error.response?.status === 401) {
        toast.error("⚠️ Session expired");
        navigate("/login");
        return;
      }
      toast.error(
        error.response?.data?.message || error.response?.data || "❌ Failed to add product"
      );
    }
  };

  // Get allowed colors for image dropdown (used colors + "General")
  const allowedColors = colors.filter((c) => usedColorIds.has(c.id));
  const imageColorOptions = [
    { value: "", label: "General" },
    ...allowedColors.map((c) => ({
      value: String(c.id),
      label: c.name,
      content: colorOptionContent(c),
    })),
  ];

  return (
    <div className="min-h-screen bg-neutral-50 p-4 md:p-8 flex items-center justify-center" dir="ltr">
      <form
        onSubmit={handleSubmit}
        encType="multipart/form-data"
        className="bg-white border border-neutral-200 w-full max-w-4xl p-6 md:p-10 transition-all duration-300"
      >
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-200 pb-6 mb-8">
          <div>
            <h2 className="text-xl font-light tracking-wide text-neutral-900">Add New Product</h2>
            <p className="text-[10px] uppercase tracking-widest text-neutral-400 mt-1">Enter product details and images</p>
          </div>
          <div className="flex items-center gap-2 mt-3 sm:mt-0 text-neutral-400">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
              <line x1="12" y1="22.08" x2="12" y2="12"></line>
            </svg>
          </div>
        </div>

        {/* Basic Fields Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Product Name <span className="text-neutral-400">*</span></label>
            <input type="text" name="name" value={formData.name} onChange={handleInputChange} required placeholder="e.g. Office Chair" className="w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Product Code <span className="text-neutral-400">*</span></label>
            <input type="text" name="code" value={formData.code} onChange={handleInputChange} required placeholder="e.g. PROD-001" className="w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Price (EGP) <span className="text-neutral-400">*</span></label>
            <input type="number" name="price" value={formData.price} onChange={handleInputChange} required placeholder="0.00" className="w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Old Price (EGP)</label>
            <input type="number" name="canceledPrice" value={formData.canceledPrice} onChange={handleInputChange} placeholder="0.00" className="w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400" />
          </div>
        </div>

        {/* Category & Supplier */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-x-6 gap-y-6 mt-6">
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Category <span className="text-neutral-400">*</span></label>
            <FilterDropdown
              value={formData.category}
              onChange={setField("category")}
              options={categoryOptions}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Gender</label>
            <FilterDropdown
              value={formData.gender}
              onChange={setField("gender")}
              options={GENDER_OPTIONS}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Supplier <span className="text-neutral-400">*</span></label>
            <FilterDropdown
              value={formData.supplierCode}
              onChange={setField("supplierCode")}
              options={supplierOptions}
            />
          </div>
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5 mt-6">
          <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Description <span className="text-neutral-400">*</span></label>
          <textarea name="description" value={formData.description} onChange={handleInputChange} required rows="4" placeholder="Provide a detailed description..." className="w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400 resize-y" />
        </div>

        {/* Delivery Options */}
        <div className="mt-6">
          <label className="block text-[11px] uppercase tracking-wider text-neutral-400 font-medium mb-3">Delivery Options</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="relative flex items-center cursor-pointer border border-neutral-200 p-4 hover:border-neutral-900 transition-colors bg-white">
              <input type="checkbox" name="freeDelivery" checked={formData.freeDelivery} onChange={handleToggle} className="peer h-4 w-4 cursor-pointer border border-neutral-300 bg-white checked:bg-neutral-900 checked:border-neutral-900 appearance-none" />
              <svg className="absolute left-[11px] top-[19px] opacity-0 peer-checked:opacity-100 pointer-events-none w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span className="ml-3 text-sm font-light tracking-wide text-neutral-700">Free Delivery</span>
            </label>
            <label className="relative flex items-center cursor-pointer border border-neutral-200 p-4 hover:border-neutral-900 transition-colors bg-white">
              <input type="checkbox" name="fastDelivery" checked={formData.fastDelivery} onChange={handleToggle} className="peer h-4 w-4 cursor-pointer border border-neutral-300 bg-white checked:bg-neutral-900 checked:border-neutral-900 appearance-none" />
              <svg className="absolute left-[11px] top-[19px] opacity-0 peer-checked:opacity-100 pointer-events-none w-3 h-3 text-white" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"></polyline></svg>
              <span className="ml-3 text-sm font-light tracking-wide text-neutral-700">Fast Delivery</span>
            </label>
          </div>
        </div>

        {/* Variants Section */}
        <div className="mt-8 border-t border-neutral-200 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">Product Variants (Colors & Sizes)</label>
            <div className="flex flex-wrap items-center gap-2">
              <SizeTypeSelector value={productSizeType} onChange={handleSizeTypeChange} />
              <button type="button" onClick={addColorGroup} className="text-xs bg-neutral-900 text-white px-4 py-1.5 hover:bg-neutral-800 transition-colors">+ Add Color</button>
            </div>
          </div>

          <VariantColorGroups
            variants={variants}
            colors={colors}
            sizes={sizes}
            sizeType={productSizeType}
            onColorChange={(indexes, value) => updateColorGroup(indexes, "colorId", value)}
            onColorPriceChange={(indexes, field, value) => updateColorGroup(indexes, field, value)}
            onSizeChange={updateVariant}
            onAddSize={addSizeToColor}
            onRemoveSize={removeVariant}
            onRemoveColor={(indexes) => setVariants((current) => current.filter((_, index) => !indexes.includes(index)))}
            onCreateColor={createColor}
            onCreateSize={createSize}
          />
        </div>

        {/* ========== IMAGES SECTION WITH DRAG & DROP ========== */}
        <div className="flex flex-col gap-1.5 mt-6">
          <label className="text-[11px] uppercase tracking-wider text-neutral-400 font-medium">
            Product Images <span className="text-neutral-400">*</span>
          </label>

          {/* Upload area */}
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border border-neutral-200 cursor-pointer bg-neutral-50 hover:bg-neutral-100 transition-colors">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <svg className="w-6 h-6 mb-2 text-neutral-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                  <polyline points="17 8 12 3 7 8"></polyline>
                  <line x1="12" y1="3" x2="12" y2="15"></line>
                </svg>
                <p className="text-xs text-neutral-500 tracking-wide">Drag & drop or <span className="underline cursor-pointer">browse</span></p>
                <p className="text-[10px] text-neutral-400 mt-1">PNG, JPG, WEBP (Max 2MB per file)</p>
              </div>
              <input
                type="file"
                multiple
                onChange={handleFileChange}
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
              />
            </label>
          </div>

          {/* Draggable vertical list */}
          {images.length > 0 && (
            <div className="mt-4">
              <p className="text-[10px] uppercase tracking-wider text-neutral-400 mb-3">
                Selected images ({images.length}) – Drag to reorder · Click to preview
              </p>
              <DragDropContext onDragEnd={onDragEnd}>
                <Droppable droppableId="images">
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="flex flex-col gap-3"
                    >
                      {images.map((file, idx) => (
                        <Draggable key={idx} draggableId={String(idx)} index={idx}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`flex items-center gap-4 p-3 border ${
                                snapshot.isDragging ? "border-black shadow-lg" : "border-neutral-200"
                              } bg-white rounded transition-shadow`}
                            >
                              {/* Thumbnail — click to open lightbox */}
                              <button
                                type="button"
                                onClick={() => setPreviewImage(URL.createObjectURL(file))}
                                className="w-20 h-20 flex-shrink-0 group relative overflow-hidden border border-neutral-200 hover:border-black transition-colors cursor-zoom-in"
                                title="Click to preview"
                              >
                                <img
                                  src={URL.createObjectURL(file)}
                                  alt={`preview-${idx}`}
                                  className="w-full h-full object-cover"
                                />
                                {/* Hover overlay hint */}
                                <span className="absolute inset-0 bg-black/0 group-hover:bg-black/20 flex items-center justify-center transition-colors">
                                  <svg
                                    className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  >
                                    <circle cx="11" cy="11" r="8" />
                                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    <line x1="11" y1="8" x2="11" y2="14" />
                                    <line x1="8" y1="11" x2="14" y2="11" />
                                  </svg>
                                </span>
                              </button>

                              {/* Controls: color dropdown + delete button */}
                              <div className="flex-1 flex items-center gap-3">
                                <div className="flex-1 min-w-0">
                                  <FilterDropdown
                                    compact
                                    value={imageColors[idx] != null ? String(imageColors[idx]) : ""}
                                    onChange={(v) => updateImageColor(idx, v)}
                                    options={imageColorOptions}
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeImage(idx)}
                                  className="shrink-0 bg-neutral-900 text-white w-8 h-8 flex items-center justify-center hover:bg-neutral-700 transition-colors text-sm"
                                >
                                  ✕
                                </button>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              </DragDropContext>
            </div>
          )}
        </div>

        <button
          type="submit"
          className="w-full bg-neutral-900 text-white py-3.5 mt-8 hover:bg-neutral-800 transition-colors duration-200 border border-neutral-900 text-sm tracking-wide"
        >
          Add Product
        </button>
      </form>

      {/* ── Lightbox ── */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 cursor-zoom-out backdrop-blur-md transition-all"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-[90vw] max-h-[90vh] object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <button
            type="button"
            className="absolute top-6 right-6 text-white bg-transparent border border-white/30 px-4 py-2 hover:bg-white hover:text-black transition text-sm tracking-wide"
            onClick={() => setPreviewImage(null)}
          >
            Close
          </button>
        </div>
      )}

    </div>
  );
};

export default AddProduct;
