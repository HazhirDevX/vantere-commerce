import { notFound } from "next/navigation";
import { BrandWordmark } from "@/components/brand";
import { Lab } from "@/features/three/lab";
import "./lab.css";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "NOCTIS · VANTÈRE 3D atelier",
  robots: { index: false, follow: false },
};

export default async function NoctisLab({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.1-3d-owner-preview"
  )
    notFound();
  return (
    <main className="noctis-lab">
      <header className="atelier-header">
        <a
          href="https://vantere-commerce-lew15oq9u-hazhira2004-9426s-projects.vercel.app/storefront-lab"
          aria-label="VANTÈRE storefront"
          className="atelier-brand"
        >
          <BrandWordmark decorative size={150} />
        </a>
        <a href="https://vantere-commerce-lew15oq9u-hazhira2004-9426s-projects.vercel.app/storefront-lab">
          Storefront
        </a>
      </header>
      <Lab review={(await searchParams).review === "1"} />
    </main>
  );
}
