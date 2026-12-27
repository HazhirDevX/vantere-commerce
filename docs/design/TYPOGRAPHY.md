# Typography

Both local Latin fonts use weight 400 under their OFL notices. Use the SVG outlines for identity. Fluid sizes use rem endpoints with linear interpolation from 320 to 1320 CSS pixels at default zoom. Line height is unitless and tracking uses em. Keep semantic heading order independent of scale.

| Class               | Face        | Weight | px range | Leading | Tracking | Case       | Use               |
| ------------------- | ----------- | ------ | -------- | ------- | -------- | ---------- | ----------------- |
| .type-display-xl    | Bodoni Moda | 400    | 64–132   | 1.06    | -.035    | As written | Campaign opener   |
| .type-display-lg    | Bodoni Moda | 400    | 52–100   | 1.08    | -.03     | As written | Chapter opener    |
| .type-display-md    | Bodoni Moda | 400    | 44–80    | 1.1     | -.02     | As written | Editorial feature |
| .type-h1            | Bodoni Moda | 400    | 40–72    | 1.13    | -.02     | As written | Page title        |
| .type-h2            | Bodoni Moda | 400    | 34–56    | 1.17    | -.015    | As written | Section           |
| .type-h3            | Bodoni Moda | 400    | 28–44    | 1.2     | 0        | As written | Subsection        |
| .type-h4            | Bodoni Moda | 400    | 24–36    | 1.25    | 0        | As written | Dialog title      |
| .type-h5            | Bodoni Moda | 400    | 22–30    | 1.3     | 0        | As written | Group title       |
| .type-h6            | Bodoni Moda | 400    | 20–24    | 1.35    | 0        | As written | Minor heading     |
| .type-quote         | Bodoni Moda | 400    | 28–54    | 1.32    | 0        | As written | Pull quote        |
| .type-intro         | Bodoni Moda | 400    | 22–32    | 1.45    | 0        | As written | Lead paragraph    |
| .type-body-lg       | Manrope     | 400    | 18–22    | 1.6     | 0        | As written | Reading copy      |
| .type-body          | Manrope     | 400    | 16–18    | 1.6     | .01      | As written | Body              |
| .type-body-sm       | Manrope     | 400    | 14–16    | 1.55    | .01      | As written | Supporting copy   |
| .type-product-title | Bodoni Moda | 400    | 24–38    | 1.25    | 0        | As written | Product heading   |
| .type-price         | Manrope     | 400    | 18–22    | 1.4     | .02      | As written | Currency amount   |
| .type-nav           | Manrope     | 400    | 14–16    | 1.4     | .04      | As written | Navigation item   |
| .type-button        | Manrope     | 400    | 14–16    | 1.4     | .05      | As written | Action            |
| .type-eyebrow       | Manrope     | 400    | 12–14    | 1.55    | .18      | Upper      | Short category    |
| .type-caption       | Manrope     | 400    | 13–15    | 1.5     | .025     | As written | Photo credit      |
| .type-label         | Manrope     | 400    | 15–16    | 1.5     | .015     | As written | Field name        |
| .type-helper        | Manrope     | 400    | 14–15    | 1.5     | 0        | As written | Instructions      |
| .type-error         | Manrope     | 400    | 14–16    | 1.5     | 0        | As written | Correction        |
| .type-metric        | Manrope     | 400    | 32–48    | 1.2     | -.02     | As written | Dashboard value   |
| .type-table-heading | Manrope     | 400    | 14–16    | 1.45    | .03      | As written | Column label      |
| .type-table-cell    | Manrope     | 400    | 14–16    | 1.5     | 0        | As written | Data row          |

Keep the grave visible above È. Allow multiple lines in French. Set lang and dir on Arabic and Kurdish Sorani containers. Use system Arabic-script fallbacks at normal tracking until a licensed script family is selected. Isolate amounts with bdi, format with Intl.NumberFormat and mirror directional arrows only.
