import { notFound, redirect } from "next/navigation";
export const metadata = {
  title: "VANTÈRE · Storefront study",
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<{
    review?: string;
    experience?: string;
    catalog?: string;
  }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const query = await searchParams;
  const review = query.review === "1";
  if (query.experience === "1")
    redirect(`/storefront-lab/experience${review ? "?review=1" : ""}`);
  const { CatalogStudy } = await import("./catalog-study");
  return <CatalogStudy review={review} catalogMode={query.catalog} />;
}
