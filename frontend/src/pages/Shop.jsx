import { useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import Pagination from "@mui/material/Pagination";
import ProductCard from "@/components/shared/ProductCard";
import FilterDropdown, { RatingLabel } from "@/components/shared/FilterDropdown";
import { useCategorySidebar } from "@/context/CategorySidebarContext";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const ITEMS_PER_PAGE = 10;

const SECTION_TO_SORT = {
  "new-arrivals": "NEWEST",
  "most-rated": "MOST_RATED",
  "best-sellers": "BEST_SELLERS",
  sale: "BIGGEST_DISCOUNT",
};

const SORT_OPTIONS = [
  { value: "NEWEST", label: "Newest" },
  { value: "PRICE_ASC", label: "Price: Low to High" },
  { value: "PRICE_DESC", label: "Price: High to Low" },
  { value: "MOST_RATED", label: "Top Rated" },
  { value: "BEST_SELLERS", label: "Best Sellers" },
  { value: "BIGGEST_DISCOUNT", label: "Biggest Discounts" },
];

const GENDER_OPTIONS = [
  { value: "", label: "All" },
  { value: "MEN", label: "Men" },
  { value: "WOMEN", label: "Women" },
  { value: "KIDS", label: "Kids" },
];

const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4 & up", content: <RatingLabel stars={4} /> },
  { value: "3", label: "3 & up", content: <RatingLabel stars={3} /> },
  { value: "2", label: "2 & up", content: <RatingLabel stars={2} /> },
];

const LABEL_CLASS =
  "block text-[11px] uppercase tracking-wider text-neutral-400 font-medium mb-1.5";
const INPUT_CLASS =
  "w-full border border-neutral-200 px-4 py-2.5 focus:outline-none focus:border-black bg-transparent text-sm placeholder:text-neutral-400";

export default function Shop() {
  const navigate = useNavigate();
  const { categoryId } = useParams();
  const [searchParams] = useSearchParams();
  const isFastDeliveryRoute = categoryId === "fast-delivery";
  const scopedGender = (searchParams.get("gender") || "").toUpperCase();
  const searchTerm = (searchParams.get("search") || "").toLowerCase();
  const section = searchParams.get("section") || null;

  const { selectedCategories, setSelectedCategories } = useCategorySidebar();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [categoryError, setCategoryError] = useState("");
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  const [sort, setSort] = useState(SECTION_TO_SORT[section] || "NEWEST");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("");
  const [gender, setGender] = useState(scopedGender);
  const isGenderCategoryLanding =
    !categoryId &&
    !section &&
    !searchTerm &&
    (scopedGender === "MEN" || scopedGender === "WOMEN");

  // Default: filters are collapsed on page load
  const [showFilters, setShowFilters] = useState(false);

  // Keep gender in sync with the URL (e.g. nav links "Men" / "Women")
  useEffect(() => {
    setGender(scopedGender);
  }, [scopedGender]);

  useEffect(() => {
    const fetchCategories = async () => {
      setCategoriesLoading(true);
      setCategoryError("");
      try {
        const response = await fetch(`${BASE_URL}/api/category/all`, {
          headers: { Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Failed to load categories");
        const data = await response.json();
        setCategories(Array.isArray(data) ? data : []);
      } catch (err) {
        setCategories([]);
        setCategoryError(err.message || "Failed to load categories");
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();
  }, []);

  useEffect(() => {
    setSort(SECTION_TO_SORT[section] || "NEWEST");
    setCurrentPage(1);
  }, [section, scopedGender]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, categoryId, selectedCategories, minPrice, maxPrice, minRating, gender, sort]);

  useEffect(() => {
    return () => setSelectedCategories([]);
  }, [setSelectedCategories]);

  useEffect(() => {
    const fetchProducts = async () => {
      if (isGenderCategoryLanding) return;
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: currentPage,
          limit: ITEMS_PER_PAGE,
          sort,
        });

        if (searchTerm) params.set("search", searchTerm);

        if (!isFastDeliveryRoute) {
          const routeCategoryIds =
            selectedCategories.length === 0 && /^\d+$/.test(categoryId || "")
              ? [categoryId]
              : [];
          const categoryIds = [...new Set([...routeCategoryIds, ...selectedCategories])];
          if (categoryIds.length > 0) params.set("categoryIds", categoryIds.join(","));
        }

        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);
        if (minRating !== "") params.set("minRating", minRating);
        if (gender !== "") params.set("gender", gender);
        if (section === "sale" || searchParams.get("sale") === "true") {
          params.set("saleOnly", "true");
        }
        if (isFastDeliveryRoute) params.set("fastDelivery", "true");

        const res = await fetch(
          `${BASE_URL}/api/product/unified?${params.toString()}`,
          {
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
          }
        );
        if (!res.ok) throw new Error("Failed to load products");
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          console.error("❌ Not JSON response:", text);
          throw new Error("No products found on the server");
        }

        setProducts(Array.isArray(data.products) ? data.products : []);
        setTotalPages(data.totalPages || 1);
      } catch (err) {
        setError(err.message || "Something went wrong");
        setProducts([]);
        setTotalPages(1);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [
    selectedCategories,
    categoryId,
    currentPage,
    searchTerm,
    sort,
    minPrice,
    maxPrice,
    minRating,
    gender,
    section,
    searchParams,
    isFastDeliveryRoute,
    isGenderCategoryLanding,
  ]);

  const clearFilters = () => {
    setMinPrice("");
    setMaxPrice("");
    setMinRating("");
    setGender(scopedGender === "MEN" || scopedGender === "WOMEN" ? scopedGender : "");
    setSelectedCategories([]);
  };

  const scopedCategories = categories.filter((category) => {
    const categoryGender = (category.gender || "UNISEX").toUpperCase();
    return !gender || categoryGender === gender || categoryGender === "UNISEX";
  });
  const selectedCategory =
    selectedCategories.length > 0
      ? String(selectedCategories[0])
      : /^\d+$/.test(categoryId || "")
        ? categoryId
        : "";
  const categoryOptions = [
    { value: "", label: "All categories" },
    ...scopedCategories.map((category) => ({
      value: String(category.id),
      label: category.name,
    })),
  ];

  const handleCategoryFilterChange = (value) => {
    if (value) {
      setSelectedCategories([Number(value)]);
      return;
    }

    setSelectedCategories([]);
    if (/^\d+$/.test(categoryId || "")) {
      const query = searchParams.toString();
      navigate({ pathname: "/shop", search: query ? `?${query}` : "" });
    }
  };

  const handleGenderFilterChange = (value) => {
    setGender(value);
    setSelectedCategories([]);
    if (categoryId && /^\d+$/.test(categoryId)) {
      navigate(value ? `/shop?gender=${value}` : "/shop");
    }
  };

  if (isGenderCategoryLanding) {
    const visibleCategories = categories.filter((category) => {
      const categoryGender = (category.gender || "UNISEX").toUpperCase();
      return categoryGender === scopedGender || categoryGender === "UNISEX";
    });

    return (
      <section className="container mx-auto px-4 py-10" dir="ltr">
        <div className="mb-8 border-b border-neutral-200 pb-5">
          <p className="text-[11px] uppercase tracking-[0.2em] text-neutral-400">
            Browse by gender
          </p>
          <h1 className="mt-2 text-3xl font-light text-neutral-900">
            {scopedGender === "MEN" ? "Men's Categories" : "Women's Categories"}
          </h1>
        </div>

        {categoryError ? (
          <p className="py-10 text-center text-red-500">{categoryError}</p>
        ) : categoriesLoading ? (
          <p className="py-10 text-center text-neutral-500">Loading categories...</p>
        ) : visibleCategories.length === 0 ? (
          <p className="py-10 text-center text-neutral-500">
            No categories are available for this section yet.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {visibleCategories.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() =>
                  navigate(`/shop/${category.id}?gender=${scopedGender}`)
                }
                className="min-h-28 border border-neutral-200 bg-white p-5 text-left transition hover:border-neutral-900 hover:shadow-sm"
              >
                <span className="text-lg font-medium text-neutral-900">
                  {category.name}
                </span>
                <span className="mt-3 block text-xs uppercase tracking-wider text-neutral-400">
                  Shop {scopedGender === "MEN" ? "Men" : "Women"}
                </span>
              </button>
            ))}
          </div>
        )}
      </section>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6" dir="ltr">
      <div className="flex flex-col lg:flex-row lg:gap-8">
        <div className="w-full">
          {/* ===== TOGGLE BUTTON ===== */}
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-neutral-200">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-3 text-sm font-light tracking-wide text-neutral-600 hover:text-black transition-colors group"
            >
              <span className="uppercase text-[10px] tracking-[0.2em] text-neutral-400 group-hover:text-neutral-700">
                Filters
              </span>
              <svg
                className={`w-4 h-4 transition-transform duration-300 text-neutral-400 group-hover:text-neutral-700 ${
                  showFilters ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>
            {showFilters && (
              <span className="text-[10px] uppercase tracking-[0.15em] text-neutral-400">
                Active filters
              </span>
            )}
          </div>

          {/* ===== FILTER BAR – collapsed by default ===== */}
          {/* overflow-visible when open so dropdown lists are not clipped */}
          <div
            className={`transition-all duration-300 ease-in-out ${
              showFilters
                ? "max-h-[600px] opacity-100 overflow-visible"
                : "max-h-0 opacity-0 overflow-hidden"
            }`}
          >
            <div className="pb-6 mb-8 border-b border-neutral-200">
              {/* Desktop: grid layout (2+2+2+2+2+2 = 12) */}
              <div className="hidden md:grid md:grid-cols-2 xl:grid-cols-7 gap-4 items-end">
                <div>
                  <label className={LABEL_CLASS}>Min Price</label>
                  <input
                    type="number"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                    placeholder="EGP"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Max Price</label>
                  <input
                    type="number"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder="EGP"
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Rating</label>
                  <FilterDropdown
                    value={minRating}
                    onChange={setMinRating}
                    options={RATING_OPTIONS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Gender</label>
                  <FilterDropdown
                    value={gender}
                    onChange={handleGenderFilterChange}
                    options={GENDER_OPTIONS}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Category</label>
                  <FilterDropdown
                    value={selectedCategory}
                    onChange={handleCategoryFilterChange}
                    options={categoryOptions}
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Sort by</label>
                  <FilterDropdown
                    value={sort}
                    onChange={setSort}
                    options={SORT_OPTIONS}
                  />
                </div>
                <div className="flex items-end justify-end">
                  <button
                    onClick={clearFilters}
                    className="text-sm text-neutral-400 hover:text-black transition-colors tracking-wide font-light underline-offset-2 hover:underline pb-2.5"
                  >
                    Clear all
                  </button>
                </div>
              </div>

              {/* Mobile layout */}
              <div className="md:hidden space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Min Price</label>
                    <input
                      type="number"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      placeholder="EGP"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Max Price</label>
                    <input
                      type="number"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      placeholder="EGP"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className={LABEL_CLASS}>Rating</label>
                    <FilterDropdown
                      value={minRating}
                      onChange={setMinRating}
                      options={RATING_OPTIONS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Gender</label>
                    <FilterDropdown
                      value={gender}
                      onChange={handleGenderFilterChange}
                      options={GENDER_OPTIONS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Category</label>
                    <FilterDropdown
                      value={selectedCategory}
                      onChange={handleCategoryFilterChange}
                      options={categoryOptions}
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Sort by</label>
                  <FilterDropdown
                    value={sort}
                    onChange={setSort}
                    options={SORT_OPTIONS}
                  />
                </div>

                <button
                  onClick={clearFilters}
                  className="w-full text-sm text-neutral-400 hover:text-black transition-colors tracking-wide font-light underline-offset-2 hover:underline py-2 text-center"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <p className="text-center text-neutral-500 text-sm tracking-wide uppercase py-10">
              Loading...
            </p>
          ) : error ? (
            <p className="text-center text-red-500 py-10">{error}</p>
          ) : products.length === 0 ? (
            <div className="text-center py-12 border-t border-neutral-200 pt-8">
              <p className="text-neutral-500 text-lg font-light tracking-wide">
                No products found.
              </p>
              {searchTerm && (
                <p className="text-neutral-400 mt-2 text-sm">
                  No results found for "
                  <span className="font-medium text-neutral-800">{searchTerm}</span>"
                </p>
              )}
            </div>
          ) : (
            <>
              {searchTerm && (
                <div className="mb-6 border-l-2 border-neutral-900 p-3 bg-neutral-50 text-neutral-700 text-sm">
                  <span className="font-medium">Search results for: </span>
                  "<span className="text-neutral-900">{searchTerm}</span>"
                </div>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
              <div className="flex justify-center mt-8">
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(event, value) => {
                    setCurrentPage(value);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  siblingCount={1}
                  boundaryCount={1}
                  sx={{
                    "& .MuiPaginationItem-root": {
                      color: "#333",
                      border: "none",
                      "&:hover": { backgroundColor: "transparent", color: "#555" },
                    },
                    "& .MuiPaginationItem-root.Mui-selected": {
                      backgroundColor: "transparent",
                      borderBottom: "2px solid #1a1a1a",
                      borderRadius: "0",
                      color: "#1a1a1a",
                      fontWeight: 500,
                      "&:hover": {
                        backgroundColor: "transparent",
                        borderBottomColor: "#1a1a1a",
                        color: "#1a1a1a",
                      },
                    },
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
