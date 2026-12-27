import Link from "next/link";
import { BrandLogo } from "@/components/brand";
export default function Missing() {
  return (
    <main className="state">
      <BrandLogo size={220} />
      <h1>Page not found</h1>
      <Link tabIndex={0} href="/">
        Return to VANTÈRE
      </Link>
    </main>
  );
}
