# Opening performance

An isolated loopback copy included the lab and its existing media handler in a production webpack build. The release build still excludes both. No runtime dependencies were added.

Encoded response bodies measured 9,350 bytes HTML, 10,081 CSS, 142,784 JavaScript and 27,872 fonts. The large posters remain 142,270 bytes wide and 159,922 portrait. Fresh profiles requested one orientation each. Only the approaching Les Ombres photograph joined it on the initial fast-network traces.

The first mobile Lighthouse run scored 81 during simultaneous video encoding and browser tests. Three repeats after encoding scored 99, 97 and 99. Three post-suite runs scored 99 each for performance and 100 each for accessibility and best practices. Median LCP was 2.19 seconds, median CLS 0.00079 and median blocking time 52.5 ms. Field INP remains unavailable.

The normal and reduced-motion frame probes had a 16.7 ms median interval. Pointer input updated only the light on fine devices and the touch simulation registered zero displacement. Physical-device verification remains open. Recheck the public CDN and real-user experience separately before a storefront launch.
