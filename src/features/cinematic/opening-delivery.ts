export const openingVersionPath = "/cinematic-lab/opening/v1/";

export const openingPortraits = [360, 540, 760, 941].map((width) => ({
  width,
  file: `noctis-portrait-${width}.avif`,
}));

export const openingPortraitSrcSet = openingPortraits
  .map(({ file, width }) => `${openingVersionPath}${file} ${width}w`)
  .join(", ");
