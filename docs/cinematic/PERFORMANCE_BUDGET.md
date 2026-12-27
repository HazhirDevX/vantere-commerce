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
