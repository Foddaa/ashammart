import HeroSection from "@/components/HomeComponents/HeroSection/HeroSection";
import HomeCategory from "@/components/HomeComponents/HomeCategories/HomeCategory";
import BestSellers from "@/components/HomeComponents/BestSeller/BestSellers";
import WrapperMargin from "@/constants/WrapperMargin";
import React from "react";
import MostRated from "@/components/HomeComponents/MostRated/MostRated";
import NewArrivals from "@/components/HomeComponents/NewArrivals/NewArrivals";
import BiggestDiscounts from "@/components/HomeComponents/BiggestDiscounts/BiggestDiscounts";

export default function Home() {
  return (
    <section className="w-full bg-white py-0 md:py-0" dir="ltr">
      <WrapperMargin>
        {/* Hero Section */}
        {/* <div className="w-full text-left">
          <HeroSection />
        </div> */}

        {/* Categories Section */}
        {/* <div className="w-full text-left mt-12">
          <HomeCategory />
        </div> */}
        {/* New Arrivals Section */}
        <div className="w-full text-left mt-4">
          <NewArrivals />
        </div>
        {/* Best Sellers Section */}
        <div className="w-full text-left mt-12">
          <BestSellers />
        </div>

        {/* Most Rated Section */}
        <div className="w-full text-left mt-12">
          <MostRated />
        </div>

        {/* Biggest Discounts Section */}
        <div className="w-full text-left mt-12">
          <BiggestDiscounts />
        </div>
      </WrapperMargin>
    </section>
  );
}
