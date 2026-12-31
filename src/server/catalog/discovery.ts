import "server-only";
import { z } from "zod";
import { cache } from "react";
import { database } from "@/server/db/client";
import { formatPrice } from "@/features/products/catalog";
import {
  discoveryProducts,
  type Signature,
} from "@/features/storefront/discovery/data";
import { catalogSource } from "./configuration";
import { catalogRepository } from "./repository";

const size = z.union([
  z.literal(10),
  z.literal(30),
  z.literal(50),
  z.literal(100),
  z.literal(200),
]);
const concentration = z.enum(["Extrait de Parfum", "Eau de Parfum"]);
const views = ["front", "angle", "macro", "packaging", "lifestyle"];

export const readDiscovery = cache(
  async (): Promise<{
    source: "static" | "database";
    products: Signature[];
  }> => {
    const source = catalogSource();
    if (source === "static") return { source, products: discoveryProducts };
    const repository = catalogRepository(database());
    const records = await repository.gallery();
    if (records.length !== 12) throw Error("Incomplete fragrance gallery.");
    const products = records.map((product) => {
      if (product.variants.length !== 5 || product.notes.length !== 3)
        throw Error("Incomplete fragrance relationships.");
      return {
        id: product.id,
        name: product.name,
        collection: product.collection.name,
        group: product.collection.slug,
        family: product.family,
        description: product.short,
        notes: product.notes.map(({ note }) => note.name).join(" · "),
        concentration: concentration.parse(product.concentration),
        variants: product.variants.map((entry) => ({
          sku: entry.sku,
          size: size.parse(entry.sizeMl),
          label:
            entry.sizeMl +
            " ml" +
            (entry.edition === "Travel" ? " Travel" : ""),
          price: formatPrice({
            amount: entry.amount,
            currency: entry.currency,
          }),
        })),
        photos: views.map((view) => {
          const asset = product.assets.find(({ asset }) =>
            asset.id.endsWith("-" + view),
          )?.asset;
          const thumb = asset?.renditions.find(
            (entry) => entry.category === "thumb",
          );
          const medium = asset?.renditions.find(
            (entry) => entry.category === "medium",
          );
          const large = asset?.renditions.find(
            (entry) => entry.category === "large",
          );
          if (!asset || !thumb || !medium || !large)
            throw Error("Incomplete photography mapping.");
          return {
            id: asset.id,
            alt: asset.alt,
            view,
            thumb: thumb.file,
            medium: medium.file,
            large: large.file,
            width: large.width,
            mid: medium.width,
          };
        }),
      } satisfies Signature;
    });
    return { source, products };
  },
);
