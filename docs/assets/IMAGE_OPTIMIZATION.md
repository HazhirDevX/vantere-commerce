# Final WebP ledger

Re-encoded only large files over 450,000 bytes from finished PNGs using Sharp, WebP effort 6 and smart chroma subsampling. Selected the first passing quality from 93 down, preserving dimensions and stripping metadata. Compared full compositions and 2× detail crops. No new blocking banding, edge loss or print defects observed. Some fine grain softens at 2×. PSNR in dB compares decoded RGB with the finished PNG. It cannot establish visual equivalence.

| ID                     | Before B | After B | Saved B | Quality | PSNR before / after |
| ---------------------- | -------- | ------- | ------- | ------- | ------------------- |
| obscura-05-unboxing    | 473980   | 423066  | 50914   | 93      | 41.57 / 41.29       |
| imperium-05-unboxing   | 500808   | 447172  | 53636   | 93      | 40.76 / 40.51       |
| eclat-05-unboxing      | 513242   | 409140  | 104102  | 92      | 40.73 / 40.02       |
| azure-05-unboxing      | 516420   | 441260  | 75160   | 92      | 41.96 / 41.28       |
| verde-07-ingredients   | 473578   | 440960  | 32618   | 93      | 40.79 / 40.53       |
| santal-vii-05-unboxing | 527098   | 443150  | 83948   | 92      | 41.12 / 40.43       |
| aurelle-04-packaging   | 560206   | 448398  | 111808  | 91      | 38.26 / 37.61       |
| aurelle-05-unboxing    | 632416   | 449592  | 182824  | 89      | 39.46 / 37.67       |
| ambre-no-9-05-unboxing | 515772   | 417496  | 98276   | 92      | 38.79 / 38.16       |
| campaign-11            | 455330   | 449766  | 5564    | 93      | 40.57 / 40.62       |
| campaign-15            | 546124   | 436644  | 109480  | 90      | 39.69 / 38.67       |

Total savings of 908,330 bytes across eleven changes. Both critical hero files were retained byte for byte. The other 463 files include those heroes. No alternate codec justified another derivative set. Keep the original PNGs offline.

## Ten largest after review

| File                                 | Bytes  | Next opportunity                   |
| ------------------------------------ | ------ | ---------------------------------- |
| campaign-11-large.webp               | 449766 | Serve medium in narrow slots       |
| aurelle-05-unboxing-large.webp       | 449592 | Reserve large for close inspection |
| aurelle-04-packaging-large.webp      | 448398 | Reserve large for close inspection |
| imperium-05-unboxing-large.webp      | 447172 | Reserve large for close inspection |
| santal-vii-07-ingredients-large.webp | 445410 | Reserve large for close inspection |
| santal-vii-05-unboxing-large.webp    | 443150 | Reserve large for close inspection |
| azure-05-unboxing-large.webp         | 441260 | Reserve large for close inspection |
| verde-07-ingredients-large.webp      | 440960 | Reserve large for close inspection |
| verde-05-unboxing-large.webp         | 437930 | Reserve large for close inspection |
| santal-vii-06-macro-large.webp       | 437026 | Reserve large for close inspection |
