import type { ReactNode } from "react";
import Link from "next/link";
import { readDiscovery } from "@/server/catalog/discovery";
import { Study } from "./study";

export async function CatalogStudy(
  props: Parameters<typeof Study>[0],
): Promise<ReactNode> {
  const model = await readDiscovery().catch(() => null);
  if (!model)
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-8 text-center">
        <h1 className="text-3xl">
          Fragrance discovery is temporarily unavailable
        </h1>
        <p>Try loading the storefront again in a moment.</p>
        <Link className="underline" href="/">
          Return to VANTÈRE
        </Link>
      </main>
    );
  return (
    <Study
      {...props}
      signatures={model.products}
      catalogSource={props.review ? model.source : undefined}
    />
  );
}
