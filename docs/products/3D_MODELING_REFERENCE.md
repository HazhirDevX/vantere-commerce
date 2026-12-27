# Phase 4 reference

Use millimetres in the working scene, Y up, +Z front, origin below the neck at the foot. Convert to metres for glTF. Keep a single spin pivot. Model a continuous shell with named material regions. Check outward normals and avoid coincident refractive surfaces.

- Bottle_Glass contains Bottle_Base and Bottle_Neck regions. Bottle_Liquid follows the inner contour with a separate meniscus.
- Collar_Metal and Atomizer stay on the neck. Parent Cap_Inner and crown Brand_Monogram to Cap_Outer. Animate along Y for removal.
- Front_Label anchors Brand_Wordmark and Product_Name on the flat face. Use vector masks for print and a shallow Engraving on the underside. Preserve accents at thumbnail size.
- Packaging_Outer pivots at the left spine. Packaging_Insert remains fixed to the lower tray. Keep the card and ribbon independent.

| Camera        | Lens mm | Azimuth / elevation | Framing                                 |
| ------------- | ------- | ------------------- | --------------------------------------- |
| Front         | 100     | 0° / 0°             | Aim at mid-height. Check the verticals. |
| Three-quarter | 85      | 32° / 6°            | Reveal the right facet and cap step.    |
| Hero          | 75      | 18° / −4°           | Leave room above for the light shaft.   |
| Crown macro   | 105     | 30° / 48°           | Focus on the V cut.                     |
| Label         | 100     | 0° / 0°             | Fill frame with the name and accent.    |
| Heel          | 105     | 24° / 3°            | Aim 7 mm above the floor.               |
| Rotation      | 90      | 0–360° / 4°         | Lock distance. Rotate around neck axis. |
| Reveal        | 70      | 22° / 38°           | Frame both leaves at full opening.      |

Assume a full-frame equivalent lens. Positive azimuth exposes the right edge. Light with a long strip above left, a narrow back card and black side flags. Inspect the contact shadow and moving reflections against [geometry](BOTTLE_DESIGN.md) and [materials](MATERIALS.md). Use a still fallback and honor reduced motion in future. No 3D runtime ships here.
