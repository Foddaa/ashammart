import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { addFavorite, removeFavorite, checkFavorite } from "@/services/favoriteService";
import { getAccessToken } from "@/api/axiosInstance";
import { getProductImageUrl, PLACEHOLDER_IMAGE } from "@/utils/productDisplay";
import { useBuyNow } from '@/context/BuyNowContext';
import { toast } from "@/utils/popupAlerts";

export default function ProductCard({ product, className = "" }) {
  const navigate = useNavigate();
  const [isFavorite, setIsFavorite] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { openBuyNow } = useBuyNow();

  useEffect(() => {
    if (!product?.id || !getAccessToken()) return;
    let cancelled = false;

    checkFavorite(product.id)
      .then((res) => {
        if (!cancelled) setIsFavorite(res.data);
      })
      .catch(() => { });

    return () => {
      cancelled = true;
    };
  }, [product?.id]);

  if (!product) return null;

  const imageUrl = getProductImageUrl({
    images: product.imageUrl ? [{ url: product.imageUrl }] : [],
  });

  const colors = product.colors ?? [];

  const price = Number(product.price) || 0;
  const canceledPrice = Number(product.canceledPrice) || 0;
  const discount =
    canceledPrice > price && canceledPrice > 0
      ? Math.round(((canceledPrice - price) / canceledPrice) * 100)
      : 0;
  const hasDiscount = discount > 0;

  const formatPrice = (value) => {
    if (value == null || isNaN(value)) return "0";
    return Math.trunc(value).toLocaleString("en-US");
  };

  const handleCardClick = () => {
    navigate(`/product/${product.id}`);
  };

  const handleBuyNow = (e) => {
    e.stopPropagation();
    openBuyNow(product);
  };

  const saveFavorite = async (next) => {
    setIsFavorite(next);
    setIsSaving(true);

    try {
      if (next) {
        await addFavorite(product.id);
        toast.success("Added to favorites");
      } else {
        await removeFavorite(product.id);
        toast.success("Removed from favorites");
      }
      window.dispatchEvent(new CustomEvent("favorites-updated", {
        detail: { productId: product.id, isFavorite: next },
      }));
    } catch (err) {
      setIsFavorite(!next);
      const message = err.response?.data?.message || err.response?.data?.error || err.message || "";
      if (next && message.toLowerCase().includes("already in favorites")) {
        setIsFavorite(true);
        toast.info("Already favorited");
      } else {
        toast.error("Failed to update favorite");
      }
      console.error("Failed to update favorite:", err);
    } finally {
      setIsSaving(false);
    }
  };

  const toggleFavorite = async (e) => {
    e.stopPropagation();
    if (isSaving) return;
    const next = !isFavorite;
    if (!getAccessToken()) {
      window.dispatchEvent(new CustomEvent("open-login-drawer", {
        detail: { onSuccess: () => saveFavorite(true) },
      }));
      return;
    }
    await saveFavorite(next);
  };

  return (
    <div
      dir="ltr"
      onClick={handleCardClick}
      className={`flex flex-col h-full overflow-hidden cursor-pointer duration-200 ${className}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden shrink-0 bg-gray-50 dark:bg-neutral-800">
        <img
          src={imageUrl}
          alt={product.name}
          className="absolute inset-0 w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = PLACEHOLDER_IMAGE;
          }}
        />

        {hasDiscount && (
          <span className="absolute top-2 left-2 z-10 text-[#d32f2f] text-sm font-semibold px-3 py-0.5">
            -{discount}%
          </span>
        )}
      </div>

      <div className="p-1 text-left flex-grow flex flex-col">
        {/* Title and Favorite Button Row */}
        <div className="flex justify-between items-start gap-2">
          {/* Removed dark:text-neutral-100, letting CSS variables handle the color */}
          <h3 className="text-sm font-light tracking-wide text-neutral-900 leading-tight line-clamp-1 flex-1">
            {product.name}
          </h3>
          
          <button
            onClick={toggleFavorite}
            disabled={isSaving}
            className="shrink-0 cursor-pointer disabled:opacity-50 transition-colors p-1 -m-1 mt-0"
            aria-label="Toggle favorite"
            aria-pressed={isFavorite}
          >
            {isFavorite ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="currentColor"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-[var(--color-text-black)] transition-colors"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            ) : (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="text-neutral-400 hover:text-[var(--color-text-black)] transition-colors"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
              </svg>
            )}
          </button>
        </div>

        <div>
          <div className="px-0 flex items-center justify-between gap-2 flex-wrap mt-1">
            <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
              {/* Removed dark:text-neutral-100 here too */}
              <span className="text-sm text-neutral-900 font-medium">
                EGP {formatPrice(price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-neutral-400 dark:text-neutral-500 line-through">
                  {formatPrice(canceledPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 shrink-0">
              {/* Swapped to text-neutral-900 to ensure it inverts properly */}
              <span className="font-semibold text-xs text-neutral-900">
                {(product.averageRating || 0).toFixed(1)}
              </span>
              <span className="text-amber-400 text-[10px]">★</span>
            </div>
          </div>

          {/* ---- SMALL COLOR INFO ---- */}
          {colors.length > 0 && (
            <div className="flex gap-1 mt-2">
              {colors.map((c) => (
                <div
                  key={c.id}
                  className="w-4 h-4 border border-neutral-300 dark:border-neutral-600"
                  style={{ backgroundColor: c.hex || "#cccccc" }}
                />
              ))}
            </div>
          )}
        </div>

        <div className="mt-auto pt-2">
          <button
            onClick={handleBuyNow}
            // Replaced text-black dark:text-white with the CSS variable
            className="w-full py-2 border border-neutral-300 dark:border-neutral-600 text-[var(--color-text-black)] text-sm hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors duration-200"
          >
            Buy Now
          </button>
        </div>
      </div>
    </div>
  );
}
