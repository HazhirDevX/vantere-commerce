"use client";
import { BrandLogo } from "@/components/brand";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="state">
      <BrandLogo size={200} />
      <h1>Unable to load this page</h1>
      <button onClick={reset}>Try again</button>
    </main>
  );
}
