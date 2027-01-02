import { headers } from "next/headers";
import { prefersInlineOpeningPortrait } from "@/features/cinematic/opening-delivery";
import { inlineOpeningPortrait } from "@/server/catalog/inline-portrait";
import { photographicPreviewEnabled } from "@/server/catalog/photographic-preview";
import { notFound, redirect } from "next/navigation";
export const dynamic = "force-dynamic";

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
  if (!photographicPreviewEnabled()) notFound();
  const query = await searchParams;
  const review = query.review === "1";
  if (query.experience === "1")
    redirect(`/storefront-lab/experience${review ? "?review=1" : ""}`);
  const { CatalogStudy } = await import("./catalog-study");
  const requestHeaders = await headers();
  const inlinePortrait = prefersInlineOpeningPortrait(
    requestHeaders.get("sec-ch-ua-mobile"),
    requestHeaders.get("user-agent"),
  )
    ? inlineOpeningPortrait()
    : undefined;
  return (
    <CatalogStudy
      review={review}
      catalogMode={query.catalog}
      inlinePortrait={inlinePortrait}
    />
  );
}
