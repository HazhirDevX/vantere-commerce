# Discovery delivery and measurements

S08 uses CampaignImage with a zero preload margin. That keeps the lineup outside the previous chapter’s image budget. The gallery uses native lazy WebPs with width descriptors. Only a selected detail mounts the five thumbnail sources. Medium and large supporting views are selected on demand. The gallery adds no dependencies.

## Local mobile Lighthouse

The optimized, loopback-only webpack fixture enables the lab page and the two media handlers in a temporary copy. These routes remain excluded from the real production build. The original Phase 3.4 median is the historical reference. The first series preceded the final framing and review refinements. The second used the updated fixture.

| Run            | Performance | Accessibility | Best practices | LCP (s) |      CLS | TBT (ms) |
| -------------- | ----------: | ------------: | -------------: | ------: | -------: | -------: |
| 3.4 median     |          99 |           100 |            100 |   2.190 |  0.00079 |     39.5 |
| Initial 1      |          87 |           100 |            100 |   2.216 | 0.001256 |    468.1 |
| Initial 2      |          99 |           100 |            100 |   2.198 | 0.000520 |     57.6 |
| Initial 3      |          99 |           100 |            100 |   2.198 | 0.001256 |     62.5 |
| Initial median |          99 |           100 |            100 |   2.198 | 0.001256 |     62.5 |
| Final 1        |          69 |           100 |            100 |   2.241 |        0 |   2274.5 |
| Final 2        |          71 |           100 |            100 |   2.394 |        0 |   1458.3 |
| Final 3        |          67 |           100 |            100 |   2.480 |        0 |   2315.5 |
| Final median   |          69 |           100 |            100 |   2.394 |        0 |   2274.5 |

The repeat series misses the speed and blocking targets. Lighthouse's machine benchmark moved from 2348 in initial run 2 to 839, 858 and 744.5 on the repeat. The machine was on battery when checked. Attributing this difference entirely to the code or to power would require more evidence. The first initial run had a 391 ms unattributed task. The first repeat had a 1445 ms unattributed task and slower script and layout work. The transfer grew from 341,150 bytes at baseline to 350,756 bytes. Private SEO remains 66 due to the lab's indexing policy.

## After scrolling

At 1440 × 900 (1×) and 390 × 844 (3×), the only opening images were the matching hero and assembly, 184,764 and 266,492 encoded bytes respectively, unchanged. Including resource timing overhead the corresponding WebP totals were 185,364 and 267,092 bytes. After jumping to the gallery the cumulative transfers were 946,838 and 777,870 bytes. After four detail openings and their macro views they reached 1,412,644 and 2,729,736 bytes. Scripted click through front and thumbnail decode took 104–173 ms desktop and 130–180 ms mobile on loopback. These are test timings, not field INP.

The first complete studio pass surfaced two Chromium failures. The original eight headings now have a separate assertion alongside the ninth heading. A narrower observer margin preserves the existing request ceiling. All nine affected shell checks passed on rerun, as did twelve new discovery checks across three engines. Production smoke tests cover route isolation separately.
