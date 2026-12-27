# Preliminary shader references

| Surface        | sRGB    | Roughness | Metal | Transmission | IOR  | mm       | Textures and normals                    |
| -------------- | ------- | --------- | ----- | ------------ | ---- | -------- | --------------------------------------- |
| Clear glass    | #FAFCFF | 0.055     | 0     | 1            | 1.52 | 4–5      | Clean bevels, subtle edge waviness      |
| Smoked glass   | #554239 | 0.09      | 0     | 0.85         | 1.52 | 4–5      | Depth absorption, neutral edge normal   |
| Frosted glass  | #E6E6E3 | 0.42      | 0     | 0.74         | 1.5  | 4        | Fine etched normal and roughness noise  |
| Liquid         | #9F501C | 0.025     | 0     | 1            | 1.36 | 30 core  | Volume tint, curved meniscus, smooth    |
| Polished gold  | #E7C076 | 0.14      | 1     | 0            | —    | 0.1 skin | Faint scratch roughness, flat normal    |
| Brushed bronze | #A77048 | 0.32      | 1     | 0            | —    | 1        | Directional grain normal and anisotropy |
| Silver         | #DCE1E6 | 0.18      | 1     | 0            | —    | 1        | Soft hairline normal, polish mask       |
| Matte ceramic  | #EEE7DA | 0.55      | 0     | 0            | 1.48 | 2        | Porous normal, slight color mottling    |
| Paper          | #201C19 | 0.79      | 0     | 0            | 1.45 | 0.3      | Fiber normal, scanned grain equivalent  |
| Foil           | #C6A76D | 0.21      | 1     | 0            | —    | 0.04     | Vector mask, raised rim normal          |

The three scalar controls use 0–1. Higher roughness broadens reflections. Metal at 1 uses a conductor model and omits a simple dielectric index. Transmission controls passage through the surface. IOR describes refraction. Tune smoke with absorption distance separately from the editorial clarity percentages. Start blackened brass from the bronze grain with #28221F and roughness 0.38. Match clear heel highlights before tinting the upper glass. Use sRGB color maps, linear masks and tangent-space normals. Calibrate against neutral cards before artistic grading. These values guide future renders only.
