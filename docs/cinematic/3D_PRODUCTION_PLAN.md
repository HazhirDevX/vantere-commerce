# Phase 4 production study

The [Phase 4.1 NOCTIS review](../3d/PHASE_4_1_REVIEW.md) describes the implemented model and private renderer. The [roadmap](../../ROADMAP.md#phase-4--advanced-3d-and-motion-experience) tracks later animation, collection and integration work. The tables below are production study references.

Use [Concept A](../products/BOTTLE_DESIGN.md) and its size table. Model the 100 ml Architectural Monolith at 80 × 42 × 116 mm. Raise the shoulder from 71 to 84. Keep a clean rear face. Work in mm and export in metres with transforms applied.

```
Stage
  Set / stone slab, flag cards, lights, camera
  Product / floor pivot
    Glass / closed outer shell, inner cavity, joined 14 mm heel, engraved V
    Liquid / inset cavity with meniscus and air gap
    Neck / 15 mm stem, 24 x 5 collar, 16 x 14 pump and dip tube
    Cap / liner, shell, crown mark
    Transfer / front wordmark, name, concentration, volume
  Case / tray, fitted insert, lid with hinge pivot, foil
  Notes / independent peel, leaf and wood meshes
```

Seat a 47 × 29 × 27 cap at 89 mm. Centre the 42 × 30 imprint at height 49. Share cavity, hardware and UV layout where dimensions permit. Cut each named silhouette and cap separately. Refit graphics and bevels per size. Use the cylindrical travel design at 10 ml. Validate all six elevations against approved views before material work.

| Name         | Body cut              | Glass          | Fill           | Crown                  | Finish          | Ring            |
| ------------ | --------------------- | -------------- | -------------- | ---------------------- | --------------- | --------------- |
| NOCTIS       | Stepped monolith      | Obsidian smoke | Dark whisky    | Stepped block          | Blackened brass | Gold brass      |
| OBSCURA      | Recessed bevel        | Royal plum     | Black cherry   | Recessed square        | Gunmetal        | Bronze          |
| IMPERIUM     | Clipped upper corners | Graphite smoke | Burnt sugar    | Wide chamfer block     | Bronze          | Dark brass      |
| ÉCLAT        | Fine polished bevel   | Water clear    | Lemon tint     | Slim flat slab         | Silver alloy    | Silver          |
| LUMIÈRE      | Radiused shoulders    | Milky ivory    | Pale champagne | Domed rectangle        | Champagne brass | Champagne brass |
| NEIGE        | Soft satin edge       | Frosted white  | Colourless     | Low rounded slab       | Ceramic         | Satin silver    |
| AZURE        | Wave cut sides        | Marine blue    | Pale aqua      | Shallow arc            | Slate veneer    | Silver          |
| VÉRDE        | Angled side channel   | Deep emerald   | Olive tint     | Bevelled frame         | Ash veneer      | Antique brass   |
| SANTAL VII   | Seven side flutes     | Tea smoke      | Straw gold     | Inset saddle           | Walnut veneer   | Bronze          |
| AURELLE      | Rounded lower bevel   | Smoked amber   | Honey          | Convex block           | Champagne brass | Gold brass      |
| VELVET ROUGE | Scalloped shoulder    | Burgundy       | Garnet         | Recessed rounded block | Rosewood veneer | Rose brass      |
| AMBRE N°9    | Deep bevelled foot    | Copper amber   | Cognac         | Nine rib block         | Copper          | Dark copper     |

## Starting values

| Surface        | Roughness | Metalness | Transmission | IOR  | mm  | Absorption and relief         |
| -------------- | --------- | --------- | ------------ | ---- | --- | ----------------------------- |
| Clear glass    | 0.07      | 0         | 0.96         | 1.51 | 4–5 | Neutral edge • faint polish   |
| Frosted glass  | 0.44      | 0         | 0.71         | 1.5  | 4–5 | Milky • micro-etch            |
| Smoked glass   | 0.12      | 0         | 0.82         | 1.52 | 4–5 | Umber depth • polished        |
| Coloured glass | 0.1       | 0         | 0.9          | 1.51 | 4–5 | Per SKU tint • edge bevel     |
| Gold brass     | 0.22      | 1         | 0            | —    | 0.5 | Warm gold • linear brush      |
| Silver         | 0.19      | 1         | 0            | —    | 0.5 | Cool silver • fine brush      |
| Copper         | 0.31      | 1         | 0            | —    | 1   | Red gold • horizontal brush   |
| Bronze         | 0.37      | 1         | 0            | —    | 1   | Brown • soft grain            |
| Walnut         | 0.42      | 0         | 0            | 1.48 | 0.6 | Dark open pores • long grain  |
| Ash            | 0.48      | 0         | 0            | 1.48 | 0.6 | Pale growth rings • cut grain |
| Rosewood       | 0.34      | 0         | 0            | 1.48 | 0.6 | Wine grain • satin pores      |
| Slate          | 0.64      | 0         | 0            | 1.52 | 2   | Blue grey • cleavage bands    |
| Ceramic        | 0.23      | 0         | 0            | 1.5  | 1   | Ivory • fine glaze            |
| Velvet         | 0.8       | 0         | 0            | 1.46 | 1   | Garnet • nap and sheen        |
| Linen          | 0.76      | 0         | 0            | 1.47 | 0.6 | Amber • two-axis weave        |

Calibrate under neutral light first. Match attenuation over a 10 mm swatch, deepen the tint with path length and avoid double colouring the liquid. Use liquid IOR 1.36 as a trial. Use sRGB base colour, linear packed occlusion, roughness and metalness, tangent normals and vector-derived masks. Use 2K for close print and 1K tiled grain. Bake fine bevel normals for distant views. Match a prefiltered studio probe and broad key to the [plates](LIGHTING_REFERENCES.md). Anchor with a contact shadow and a single soft key shadow. Use ray tracing for reference, one transmission pass on desktop and a baked edge response or poster on mobile.

## Sequence and mechanics

Block one bottle → inspect silhouette → approve NOCTIS optical test → validate cap clearance → produce variants and cases → profile compressed GLBs. Rotate the rigid assembly around its pivot. Lift the cap vertically before crossing the pump. Separate only along real joints. Keep the liquid inside with a level surface and damped slosh. Hinge the lid clear of the insert. Pin fabric seams and stems, damp free edges, let small ripples spread from contact and decay. Move the light so reflections follow surface normals. Use still cuts until geometry exists. Study 08 separates layers for explanation only. Check tolerances with the supplier.

See [cameras](CAMERA_REFERENCES.md) and [budgets](PERFORMANCE_BUDGET.md).
