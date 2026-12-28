import { notFound } from "next/navigation";
export const metadata = {
  title: "VANTÈRE · Storefront study",
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<{ review?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { Study } = await import("./study");
  return <Study review={(await searchParams).review === "1"} />;
}
