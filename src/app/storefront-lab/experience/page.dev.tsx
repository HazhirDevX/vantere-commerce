import { notFound } from "next/navigation";
import {
  BottleStudy,
  GiftStudy,
  IngredientsStudy,
} from "@/features/universe/experiences";
import { products, ingredients, gift } from "@/features/universe/editorial";
import { discoveryProducts } from "@/features/storefront/discovery/data";
import { Photography } from "@/features/storefront/discovery/photography";
import "@/features/universe/universe.css";
import { CatalogStudy } from "../catalog-study";
import { AnatomyExperience, HeroEntry, HeroStage } from "../noctis-experience";

export const metadata = {
  title: "VANTÈRE · The Universe",
  robots: { index: false, follow: false },
};

export default async function Experience({
  searchParams,
}: {
  searchParams: Promise<{ review?: string; catalog?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const query = await searchParams;
  const review = query.review === "1";
  return (
    <CatalogStudy
      review={review}
      catalogMode={query.catalog}
      experience
      stage={<HeroStage />}
      action={<HeroEntry />}
      anatomy={<AnatomyExperience review={review} />}
      gallery={Object.fromEntries(
        discoveryProducts.map((item, index) => [
          item.id,
          <BottleStudy
            key={item.id}
            product={products[index]}
            review={review}
            poster={<Photography product={item} review={review} />}
          />,
        ]),
      )}
      ingredientStudy={
        <IngredientsStudy layers={ingredients} review={review} />
      }
      giftStudy={<GiftStudy plates={gift} review={review} />}
    />
  );
}
