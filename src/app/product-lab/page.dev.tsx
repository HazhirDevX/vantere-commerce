import { notFound } from "next/navigation";
export const metadata = {
  title: "VANTÈRE · Fragrance studies",
  robots: { index: false },
};
export default async function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { ProductLab } = await import("@/product-lab/lab");
  return <ProductLab />;
}
