# Collection delivery

CampaignImage and DeferredCampaign keep the four group photographs near their sections. The initial browser traces contained one high-priority hero and the low-priority assembly. The first direct jump from the hero to Les Passions requested only that chapter's overview in the three mobile browser traces. Individual campaigns mount on demand. The fallback matches the opening orientation because WebKit could request a wide fallback before attaching a new picture in portrait.

## Local measurements

Three mobile Lighthouse runs used the optimized loopback fixture with the lab and its media handler enabled in the temporary copy. The public build excludes these routes.

| Median                   | Phase 3.3 | Phase 3.4 |
| ------------------------ | --------: | --------: |
| Performance              |        99 |        99 |
| Accessibility            |       100 |       100 |
| Best practices           |       100 |       100 |
| Largest contentful paint |    2.04 s |    2.19 s |
| Layout shift             |   0.00079 |   0.00079 |
| Total blocking time      |   42.5 ms |   39.5 ms |

The simulated LCP increased about 150 ms. The same 80,711-byte hero transfer remained high priority in each mobile run. No chapter image competed with it. Encoded HTML grew from 11,805 to 17,101 bytes with the twelve descriptions and image metadata. CSS grew from 11,467 to 13,199 bytes and scripts from 144,267 to 145,495 bytes. Fonts held at 27,872 bytes. These changes stayed within budget. The traces do not isolate a single cause for the LCP difference.

At 1440 × 900 and 1× the two initial WebPs totaled 184,764 bytes. At 390 × 844 and 3× they totaled 266,492 bytes. Both matched Phase 3.3. After 25 selection cycles, the four chapters retained four settled picture layers. Heap samples after collection rose by under 120 KB from cycle five to cycle 25 in each trace. The longest measured interaction events were 56 ms and 32 ms. These bounded lab measurements cannot establish field INP or long-term memory behavior.
