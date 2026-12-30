# Phase 3.9 — Cinematic Homepage Verification

The private homepage is available at [the storefront](http://127.0.0.1:3145/storefront-lab) and [technical review](http://127.0.0.1:3145/storefront-lab?review=1). The accepted Phase 3.8 rollback reference is `cbfe1dbfd88d38eaf84fbe2f2c7adb1c3af15b22`.

## Correction and regression evidence

The keyboard skip link covered part of the desktop Fragrances or mobile Menu target while focused. It now sits below the header and accounts for the top and left safe areas. The storefront browser test checks that its top edge clears the header before verifying focus moves to the main landmark. All 24 captured desktop and mobile axe states reported zero violations after this correction. The captures include expanded navigation, anatomy selection, all four collections, filtered products, the product dialog with a chosen size, ingredients, an open gift case and the footer.

In forced colors the browser could map the masked wordmark fill to the same system color as the header. Storefront brand masks now use the system text color and the header uses the system Canvas color. Browser tests check the contrast and keyboard focus at mobile width in all three engines. WebKit's emulated forced-color media query responds even though its computed styles omit the opt-out property, so the shared assertion measures the resulting fill and surface colors.

The 47-profile responsive sweep across Chromium, Firefox and WebKit traverses homepage sections and checks document overflow. It reported zero overflow cases and no page exceptions across 141 browser and viewport combinations. The catalog review matched 60 displayed prices against the pricing document and decoded all 60 selected product views. All 474 responsive WebP files matched the accepted Git tree and the fresh SHA-256 inventory.

The local release check passed 42 unit tests and 90 public-build browser tests. The complete studio run passed all 174 browser tests. The earlier intermittent Firefox cinematic journey also passed three consecutive focused repetitions. Asset check, audit, budget and cinematic checks completed successfully.

## Performance

Five isolated cold-cache measurements on the final optimized loopback storefront scored 96, 95, 95, 95 and 96. The five-run median was Performance 95, LCP 2,179 ms, TBT 107 ms and CLS 0. Accessibility and Best Practices were 100 in every run. The earlier candidate's five runs are also retained, including its 93 score associated with a longer LCP render delay. The separate final desktop run scored 100 in all three categories with LCP 577 ms, TBT 0 ms and CLS 0.001.

## Owner review

The final delivery includes screenshots, six silent browser recordings, a defect workbook, raw performance and browser evidence, and the physical-device and assistive technology checklist. Browser emulation covers the automated responsive matrix. Physical iPhone and Android gestures, system text scaling, NVDA or VoiceOver, and final creative approval require owner review. Phase 4 integration guidance retains photographs as the fallback for future optional graphics. Public production continues to serve Coming Soon.
