import { notFound } from "next/navigation";
import {
  BottleStudy,
  GiftStudy,
  IngredientsStudy,
} from "@/features/universe/experiences";
import { products, ingredients, gift } from "@/features/universe/editorial";
import { discoveryProducts } from "@/features/storefront/discovery/section";
import { Photography } from "@/features/storefront/discovery/photography";
import "@/features/universe/universe.css";
import { Study } from "../study";
import { AnatomyExperience, HeroEntry, HeroStage } from "../noctis-experience";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VANTÈRE · The Universe",
  robots: { index: false, follow: false },
};

export default async function Experience({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.3-universe-owner-preview"
  )
    notFound();
  const review = (await searchParams).review === "1";
  return (
    <Study
      review={review}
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
