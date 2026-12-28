# Future performance targets

At the 75th percentile by device aim for LCP below 2.5 seconds, CLS below 0.1 and INP below 200 ms when observable. These are proposals. Measure compressed transfers on cold navigation and GPU use separately.

| Resource     | Ceiling or target | Policy                                         |
| ------------ | ----------------- | ---------------------------------------------- |
| HTML         | 28 KB             | Server-render copy and image dimensions        |
| Critical CSS | 16 KB             | Inline only first-view styles                  |
| Initial JS   | 175 KB            | One small island. Import the viewer on intent  |
| Fonts        | 45 KB             | Subset local display and body. Reserve metrics |
| Hero         | 210 KB            | First visible poster only. Select by viewport  |
| Later images | 450 KB            | One scene ahead at most. Cancel on jump        |
| GLB          | 1.2 MB            | One decimated model with Meshopt compression   |
| Textures     | 3 MB              | KTX2 mip chains. Prefer shared 1K maps         |
| Motion code  | 40 KB             | Deferred. Prefer CSS and a shared clock        |
| Mobile       | 33 ms/frame       | 30 fps floor. DPR 1.25, drop to 1 on pressure  |
| Desktop      | 16.7 ms/frame     | 60 fps goal. DPR up to 1.75                    |
| Memory       | 120 MB            | Mobile tab working target. Release old models  |
| GPU          | 64 MB             | Mobile texture and buffer cap. One active pass |

Use picture sources, sizes and intrinsic dimensions. Preload only the matched hero. Intersect to fetch later sections and split the renderer from static HTML. On save-data, low memory, reduced motion or context loss keep posters and controls. Stop the clock on exit or hidden tabs. Dispose materials, textures, buffers and event handlers on unmount. Lower resolution before dropping shadows when sustained frame time exceeds budget. Never preload the library or model set. Verify a throttled phone, desktop and repeated stage switches before launch.

## Phase 2.9 measurements

Ceilings in decimal bytes are 25,000 for thumbs, 210,000 for medium and primary hero files, and 450,000 for other large images including gallery, environment and deferred zoom. Master PNGs are archival. The two fonts total 27,872 bytes. A cold narrow fixture requested 79,994 image bytes at 320 px and 159,922 at 390 px DPR 2. Desktop requested 142,270 bytes. Add brand vectors separately. Exclude either orientation from the other request.

| Scene | Priority | Wide scenario bytes | Cumulative by story order |
| ----- | -------- | ------------------- | ------------------------- |
| S01   | 1        | 87824               | 87824                     |
| S02   | 0        | 142270              | 230094                    |
| S03   | 1        | 106570              | 336664                    |
| S04   | 1        | 216186              | 552850                    |
| S05   | 2        | 228290              | 781140                    |
| S06   | 2        | 337540              | 1118680                   |
| S07   | 2        | 228414              | 1347094                   |
| S08   | 2        | 79510               | 1426604                   |
| S09   | 2        | 1121426             | 2548030                   |
| S10   | 2        | 346872              | 2894902                   |
| S11   | 2        | 724654              | 3619556                   |
| S12   | 2        | 250396              | 3869952                   |

This conservative wide scenario counts all large alternates within each story section, twelve thumbnails for discovery and no P3 assets. Sequence differs from request priority. A 1672 × 941 RGBA surface alone costs about 6.3 MB. Avoid simultaneous decode of the full lineup and do not promote every section to a compositor layer.
