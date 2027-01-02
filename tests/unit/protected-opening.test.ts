import { describe, expect, it } from "vitest";
import {
  openingPortraits,
  openingPortraitSrcSet,
  prefersInlineOpeningPortrait,
} from "@/features/cinematic/opening-delivery";
import { photographicPreviewEnabled } from "@/server/catalog/photographic-preview";

describe("protected opening delivery", () => {
  it("admits only the owner preview and explicitly static control", () => {
    const owner = {
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "phase-5-backend-owner-preview",
    };
    const control = {
      VERCEL_ENV: "preview",
      VERCEL_GIT_COMMIT_REF: "phase-5-hosted-static-control",
    };
    expect(photographicPreviewEnabled(owner)).toBe(true);
    expect(
      photographicPreviewEnabled({ ...owner, VERCEL_ENV: "production" }),
    ).toBe(false);
    expect(
      photographicPreviewEnabled({ ...control, CATALOG_SOURCE: "static" }),
    ).toBe(true);
    expect(photographicPreviewEnabled(control)).toBe(false);
    expect(
      photographicPreviewEnabled({ ...control, CATALOG_SOURCE: "database" }),
    ).toBe(false);
    expect(
      photographicPreviewEnabled({
        ...control,
        VERCEL_GIT_COMMIT_REF: "main",
        CATALOG_SOURCE: "static",
      }),
    ).toBe(false);
  });

  it("uses the in-document candidate for mobile devices only", () => {
    expect(prefersInlineOpeningPortrait("?1", null)).toBe(true);
    expect(prefersInlineOpeningPortrait("?0", "Apple Mobile Safari")).toBe(
      false,
    );
    expect(prefersInlineOpeningPortrait(null, "Apple Mobile Safari")).toBe(
      true,
    );
    expect(prefersInlineOpeningPortrait(null, "Chromium desktop")).toBe(false);
  });

  it("selects each versioned derivative only once", () => {
    expect(openingPortraits.map(({ width }) => width)).toEqual([
      360, 540, 760, 941,
    ]);
    expect(openingPortraitSrcSet.split(", ")).toEqual(
      openingPortraits.map(
        ({ file, width }) => `/cinematic-lab/opening/v1/${file} ${width}w`,
      ),
    );
  });
});
