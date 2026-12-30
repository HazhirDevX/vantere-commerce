import { notFound } from "next/navigation";
export const dynamic = "force-dynamic";

export const metadata = {
  title: "VANTÈRE · Storefront study",
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<{ review?: string; experience?: string }>;
}) {
  if (
    process.env.VERCEL_ENV !== "preview" ||
    process.env.VERCEL_GIT_COMMIT_REF !== "phase-4.2-experience-owner-preview"
  )
    notFound();
  const { Study } = await import("./study");
  const query = await searchParams;
  return (
    <Study
      review={query.review === "1"}
      experience={query.experience === "1"}
    />
  );
}
