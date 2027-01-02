export const openingVersionPath = "/cinematic-lab/opening/v1/";

export const openingPortraits = [360, 540, 760, 941].map((width) => ({
  width,
  file: `noctis-portrait-${width}.avif`,
}));

export const openingPortraitSrcSet = openingPortraits
  .map(({ file, width }) => `${openingVersionPath}${file} ${width}w`)
  .join(", ");

export function prefersInlineOpeningPortrait(
  mobileHint: string | null,
  userAgent: string | null,
) {
  return mobileHint ? mobileHint === "?1" : /\bMobile\b/.test(userAgent ?? "");
}
