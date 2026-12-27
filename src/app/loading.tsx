import { BrandSignature } from "@/components/brand";
export default function Loading() {
  return (
    <main className="state">
      <BrandSignature size={120} />
      <p role="status">Loading VANTÈRE…</p>
    </main>
  );
}
