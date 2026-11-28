import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Carousel from "react-multi-carousel";
import "react-multi-carousel/lib/styles.css";
import api from "@/api/axiosInstance";
import { responsive } from "@/constants";
import ProductCard from "@/components/shared/ProductCard";

export default function BiggestDiscounts() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    api.get("/api/product/unified", {
      params: { page: 1, limit: 12, sort: "BIGGEST_DISCOUNT", saleOnly: true },
    })
      .then(({ data }) => {
        if (!cancelled) setProducts(Array.isArray(data.products) ? data.products : []);
      })
      .catch((requestError) => {
        if (!cancelled) setError(requestError.response?.data?.message || "Failed to load discounted products.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return <div className="w-full py-8 text-center text-sm tracking-wider text-neutral-400">Loading biggest discounts...</div>;
  }

  if (error) {
    return <div className="mx-auto mt-6 flex max-w-md items-center gap-3 border border-red-400 bg-red-50 p-4 text-sm text-red-700">{error}</div>;
  }

  if (!products.length) return null;

  return (
    <div className="w-full" dir="ltr">
      <div className="md:py-2">
        <div className="mb-8 flex items-center justify-between border-b border-neutral-200 pb-6">
          <div>
            <h2 className="text-xl font-light tracking-wide text-neutral-900">Biggest Discounts</h2>
            <p className="mt-1 text-[10px] uppercase tracking-widest text-neutral-400">The biggest price drops on the products you love.</p>
          </div>
          <button
            onClick={() => navigate("/shop?section=sale")}
            className="text-xs uppercase tracking-widest text-neutral-400 transition-colors hover:text-neutral-900"
          >
            See all
          </button>
        </div>
        <Carousel
          autoPlay
          responsive={responsive}
          infinite
          containerClass="carousel-container"
          itemClass="px-1"
          showDots={false}
          arrows
        >
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </Carousel>
      </div>
    </div>
  );
}
