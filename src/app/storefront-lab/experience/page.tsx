import { notFound } from "next/navigation";
import { Study } from "../study";
import { AnatomyExperience, HeroEntry, HeroStage } from "../noctis-experience";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "VANTÈRE · NOCTIS 3D experience",
  robots: { index: false, follow: false },
};

export default async function Experience({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.2-experience-owner-preview"
  )
    notFound();
  const review = (await searchParams).review === "1";
  return (
    <Study
      review={review}
      stage={<HeroStage />}
      action={<HeroEntry />}
      anatomy={<AnatomyExperience review={review} />}
    />
  );
}
