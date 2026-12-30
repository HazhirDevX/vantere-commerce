import { notFound } from "next/navigation";
export const metadata = {
  title: "VANTÈRE · Storefront study",
  robots: { index: false, follow: false },
};
export default async function Review({
  searchParams,
}: {
  searchParams: Promise<{ review?: string; experience?: string }>;
}) {
  if (process.env.NODE_ENV !== "development") notFound();
  const { Study } = await import("./study");
  const query = await searchParams;
  return (
    <Study
      review={query.review === "1"}
      experience={query.experience === "1"}
    />
  );
}
