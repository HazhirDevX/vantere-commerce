# VANTÈRE interface standard

Start with the [art direction](docs/design/ART_DIRECTION.md) and [logo rules](docs/design/LOGO_GUIDELINES.md). Use the identity masters in public/brand/logos, small-device assets in public/brand/icons and the existing signature.webp artwork. Alternative marks in docs/design/concepts are studies only.

## Inspect locally

Run `pnpm dev --hostname 127.0.0.1` and open http://127.0.0.1:3000/design-system. Use the chapter index to inspect the artwork, tokens, type, layout, controls, forms, statuses, navigation, overlays, product fixtures, motion and language samples. Try Tab, Escape, arrow keys and mobile widths. The development page is excluded from production routing. Do not publish its fixtures.

## Token reference

The [CSS master](src/styles/tokens.css) defines primitives first and semantic mappings second. [Colour tables](docs/design/COLOR_SYSTEM.md) list the 20 primitive colours and all region roles with contrast. [Type specimens](docs/design/TYPOGRAPHY.md) list all 26 classes, sizes, tracking, weight and leading. [Motion](docs/design/MOTION_GUIDELINES.md) and [layout](docs/design/RESPONSIVE_GUIDELINES.md) define all durations, grid, spacing and width choices. Keep src/showcase/reference.json synchronized with the CSS and update the visual proofs on change.

| Tokens                                 | Value and responsibility                                       |
| -------------------------------------- | -------------------------------------------------------------- |
| --space-1 through --space-10           | 4, 8, 12, 16, 24, 32, 48, 64, 96, 144 px equivalents in rem    |
| --columns, --gutter                    | 4 / 8 / 12 columns and 1rem–6rem inset at 5vw                  |
| --measure, --form, --wide, --dashboard | 44 / 32 / 96 / 112 rem                                         |
| --line, --radius, --ring               | 1px border, 3px corner, 2px solid focus with 4px offset        |
| --shadow, --dim                        | 0 1rem 3rem #0003, opacity 0.65                                |
| --z-menu, --z-dialog                   | 10, 20 for positioned layers. Native dialogs use the top layer |
| --ease, --exit                         | cubic-bezier(.2,.75,.22,1), ease-in                            |
| --display, --body                      | next/font local family variables                               |
| Tailwind aliases                       | bg-canvas, text-copy, text-accent, font-editorial, font-sans   |

## Compose

Import @/styles/components.css once in a route layout using controls. Keep the teaser independent. Server components own markup. Isolate callbacks, quantity and disclosures in client components. The [component catalogue](docs/design/COMPONENT_LIBRARY.md) defines props, variants, states and evidence for every module.

```tsx
import { BrandLogo } from "@/components/brand";
import { Section, Container, SectionHeading } from "@/components/layout";

export function EditorialIntro() {
  return (
    <Section data-theme="light">
      <Container width="measure">
        <BrandLogo size={180} tone="text" />
        <SectionHeading>Leave an Invisible Signature.</SectionHeading>
      </Container>
    </Section>
  );
}
```

Use a real link for a destination and a button for an action. Avoid clickable divs, unlabeled icon buttons, hidden validation and gold text on ivory. Keep heading order independent of class. Use lang, dir, logical properties and localized currency. Allow French text to wrap. Mirror directional UI without reversing the brand. Use static defaults, opt into animation only for no-preference and mount Visibility. Follow the [accessibility checklist](docs/design/ACCESSIBILITY.md) before shipping.

## Fragrance studies

/product-lab reuses local type, semantic tokens, outlined mark, keyboard focus and the existing editorial scale. Palette gradients are explicitly labeled studies. Only reviewed concept imagery appears. Use [the matrix](docs/products/PRODUCT_DIFFERENTIATION.md) and the approved A geometry and Les Ombres identity sheets.

## Phase 2.8 · Cinematic campaigns

Keep campaign headings live in Bodoni Moda and controls in Manrope. Follow the [protected rectangles](docs/cinematic/RESPONSIVE_FRAMING.md) and keep focus visible in both palettes.

## Phase 2.9

Follow the [responsive image strategy](docs/assets/RESPONSIVE_IMAGE_STRATEGY.md). Separate accessible copy from photography and preserve accented names at every size.

## Storefront foundation

Follow [responsive conventions](docs/storefront/RESPONSIVE_LAYOUT.md). Preserve equal side tracks around the wordmark, a subtle reflection shade and opaque navigation over complex imagery. Use [real destinations](docs/storefront/NAVIGATION.md).

## Cinematic opening

The [opening](docs/storefront/OPENING_MOTION.md) uses the permanent monogram geometry and existing fonts. Preserve live text, stable bottle proportions and a static reduced-motion presentation.

## Photographic markers

Keep a 46 px button around the small numbered circle. A filled champagne disk, heavier line and matching index diamond identify selection. Preserve the image aspect ratio and the [component key](docs/storefront/ANATOMY_INTERACTIONS.md) at every size.

## Collection environments

Pair the Bodoni chapter title with a Manrope slogan. Reserve the full plate for photography. Use line weight, a small diamond and the checked radio state together. The four [compositions](docs/storefront/COLLECTION_EXPERIENCE.md) share this interaction and keep the foreground legible as palettes change.

## Phase 3.5

[S08](docs/storefront/PHASE_3_5_REVIEW.md) places ivory on #101010. The shelf reflows from four equal columns to one at narrow widths. Underlines, focus outlines and checked controls carry state independently of color.
