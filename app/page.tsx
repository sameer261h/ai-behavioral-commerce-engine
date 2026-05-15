import { Hero }               from "@/components/hero";
import { FeaturedCategories } from "@/components/featured-categories";
import { TrendingProducts }   from "@/components/trending-products";
import { ShopByRoom }         from "@/components/shop-by-room";
import { Newsletter }         from "@/components/newsletter";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedCategories />
      <TrendingProducts />
      <ShopByRoom />
      <Newsletter />
    </>
  );
}
