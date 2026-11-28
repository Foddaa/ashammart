import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "@/api/axiosInstance";
import { ThemeToggle } from "@/components/HeaderComponents/ThemeToggle";

export default function Sidebar({ setSelectedCategories, onClose }) {
  const [categories, setCategories] = useState([]);
  const [openSections, setOpenSections] = useState({ MEN: true, WOMEN: true });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const categoryId = location.pathname.match(/^\/shop\/(\d+)$/)?.[1];

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/api/category/all");
        const categoriesData = Array.isArray(response.data) ? response.data : [];
        setCategories(categoriesData);
      } catch (err) {
        console.error("Failed to fetch categories:", err);
        setError("Failed to load categories. Try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  const handleCategoryClick = (category, gender) => {
    setSelectedCategories([]);
    navigate(`/shop/${category.id}?gender=${gender}`);

    if (onClose && window.innerWidth < 1024) onClose();
  };

  const handleShopShortcut = (section) => {
    const gender = searchParams.get("gender")?.toUpperCase();
    const genderQuery = gender === "MEN" || gender === "WOMEN"
      ? `&gender=${gender}`
      : "";
    setSelectedCategories([]);
    navigate(`/shop?section=${section}${genderQuery}`);
    if (onClose && window.innerWidth < 1024) onClose();
  };

  const toggleSection = (gender) => {
    setOpenSections((current) => ({ ...current, [gender]: !current[gender] }));
  };

  const renderGenderSection = (gender, title) => {
    const genderCategories = categories.filter((category) => {
      const categoryGender = (category.gender || "UNISEX").toUpperCase();
      return categoryGender === gender || categoryGender === "UNISEX";
    });

    const isOpen = Boolean(openSections[gender]);

    return (
      <section key={gender} className="border-b border-neutral-100">
        <button
          type="button"
          onClick={() => toggleSection(gender)}
          aria-expanded={isOpen}
          aria-controls={`section-${gender}`}
          className="flex w-full items-center justify-between px-5 py-3 text-left text-sm font-semibold text-neutral-800 hover:bg-neutral-50"
        >
          <span>{title}</span>
          <svg
            className={`h-4 w-4 text-neutral-400 transition-transform duration-300 ease-in-out motion-reduce:transition-none ${
              isOpen ? "rotate-180" : ""
            }`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        {/* Animated wrapper: height goes 0fr -> 1fr */}
        <div
          id={`section-${gender}`}
          className={`grid transition-[grid-template-rows] duration-300 ease-in-out motion-reduce:transition-none ${
            isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          }`}
        >
          <div
            className={`min-h-0 overflow-hidden transition-[opacity,visibility] duration-300 motion-reduce:transition-none ${
              isOpen ? "visible opacity-100" : "invisible opacity-0"
            }`}
          >
            {genderCategories.length > 0 ? (
              <ul className="pb-2">
                {genderCategories.map((category) => {
                  const isSelected =
                    searchParams.get("gender")?.toUpperCase() === gender &&
                    categoryId === String(category.id);
                  return (
                    <li key={`${gender}-${category.id}`}>
                      <button
                        type="button"
                        onClick={() => handleCategoryClick(category, gender)}
                        className={`flex w-full items-center justify-between border-l-2 px-7 py-2.5 text-left text-sm transition-colors ${
                          isSelected
                            ? "border-neutral-900 bg-neutral-100 font-medium text-neutral-900"
                            : "border-transparent text-neutral-600 hover:border-neutral-300 hover:bg-neutral-50"
                        }`}
                      >
                        <span>{category.name}</span>
                        <svg
                          className="h-4 w-4 text-neutral-300"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="px-7 pb-4 text-xs text-neutral-400">
                No categories available.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  };

  return (
    <div dir="ltr" className="bg-white border border-neutral-200 w-full">
      
      {/* Minimal Header */}
      <div className="flex items-center justify-between border-b border-neutral-200 px-5 py-4">
        <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-medium">
          Product Categories
        </span>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden text-neutral-400 hover:text-neutral-900 transition-colors p-1"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        )}
      </div>

      {/* Content area */}
      <div className="py-1">
        <div className="border-b border-neutral-100 py-2">
          <p className="px-5 py-2 text-[10px] uppercase tracking-widest text-neutral-400">
            Discover
          </p>
          {[
            { label: "Most Rated", section: "most-rated" },
            { label: "Best Sellers", section: "best-sellers" },
            { label: "New Arrivals", section: "new-arrivals" },
            { label: "Biggest Discounts", section: "sale" },
          ].map(({ label, section }) => (
            <button
              key={section}
              type="button"
              onClick={() => handleShopShortcut(section)}
              className="w-full px-5 py-2.5 text-left text-sm text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
            >
              {label}
            </button>
          ))}
        </div>
        {loading ? (
          <div className="px-5 space-y-4 py-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-5 bg-neutral-100 border border-neutral-200 w-full"></div>
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="text-neutral-500 text-sm text-center p-5 tracking-wide">{error}</p>
        ) : (
          <>
            {(!Array.isArray(categories) || categories.length === 0) && (
              <p className="text-neutral-400 text-xs tracking-wider text-center p-5 uppercase">No categories found.</p>
            )}
            {Array.isArray(categories) && categories.length > 0 && (
              <>
                {renderGenderSection("MEN", "Men")}
                {renderGenderSection("WOMEN", "Women")}
              </>
            )}
          </>
        )}
      </div>

      <div className="flex items-center justify-between border-t border-neutral-200 px-5 py-3">
        <span className="text-sm text-neutral-600">Theme</span>
        <ThemeToggle />
      </div>
    </div>
  );
}
