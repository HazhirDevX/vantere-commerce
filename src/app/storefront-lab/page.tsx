import { notFound } from "next/navigation";
import { isOwnerPreview } from "@/config/owner-preview";
import { OwnerStudy } from "./owner-study";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "VANTÈRE · Private owner review",
  robots: { index: false, follow: false },
};

export default function OwnerPreview() {
  if (!isOwnerPreview()) notFound();
  return <OwnerStudy />;
}
