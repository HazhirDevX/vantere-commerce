import { notFound } from "next/navigation";
import { BrandWordmark } from "@/components/brand";
import { UniverseLab } from "@/features/universe/experiences";
import { gift, ingredients, products } from "@/features/universe/editorial";
import "@/features/universe/universe.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "The Universe · VANTÈRE 3D atelier",
  robots: { index: false, follow: false },
};

export default async function UniversePage({
  searchParams,
}: {
  searchParams: Promise<{ review?: string; study?: string }>;
}) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.4-refinement-owner-preview"
  )
    notFound();
  const { review, study } = await searchParams;
  return (
    <main className="universe-lab">
      <header className="universe-header">
        <a
          href="/storefront-lab/experience"
          aria-label="VANTÈRE private storefront"
        >
          <BrandWordmark decorative size={155} />
        </a>
        <a href="/3d-lab?review=1">NOCTIS anatomy lab</a>
      </header>
      <h1>The Universe</h1>
      <UniverseLab
        products={products}
        layers={ingredients}
        plates={gift}
        review={review === "1"}
        initial={study}
      />
    </main>
  );
}
