# Component catalogue

Import from @/components followed by the module below. Import @/styles/components.css once in the consuming route group. Theme the nearest section with data-theme. The showcase renders the variants. U means dedicated unit assertions, B means browser interaction or identity tests, S means showcase rendering and automated accessibility coverage. S does not imply individual interaction tests.

| Module and exports                                       | Purpose and API                                                                                          | States and accessibility                                                                              | Evidence                        |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------- |
| brand · BrandLogo, BrandMonogram, BrandWordmark          | size, tone, stacked logo, small symbol                                                                   | label or decorative, responsive mask                                                                  | U B                             |
| brand · BrandSignature, BrandPattern                     | divider or engraving, size and tone                                                                      | decorative by default                                                                                 | S                               |
| ui · Button, IconButton                                  | variant primary, secondary, outline, text and size sm, md, lg                                            | hover, focus, active, disabled, loading, icon label                                                   | U B                             |
| ui · LinkButton, EditorialLink                           | actual href, styled anchor                                                                               | keyboard navigation, hover underline                                                                  | U S                             |
| ui · VisuallyHidden                                      | children for assistive technology                                                                        | sr-only                                                                                               | S via equivalent launch utility |
| forms · Input, Textarea, Select, Checkbox                | label, hint, error, required and native props. Input supports text, search, email, password and checkbox | default, focus, filled, invalid, disabled and native readOnly where applicable. IDs link descriptions | U S                             |
| forms · FormLabel, Description, Validation               | label and message primitives                                                                             | required indicator, alert for errors                                                                  | U S                             |
| forms · RadioGroup                                       | label, options, required, disabled and onChange                                                          | fieldset, legend and native checked state                                                             | U B                             |
| feedback · Spinner, Skeleton                             | labelled busy state and visual placeholder                                                               | status or hidden decoration                                                                           | S                               |
| feedback · Alert, Toast                                  | info, success, warning, error and polite update                                                          | visible tone prefix, alert or status                                                                  | U B                             |
| feedback · EmptyState, Badge                             | empty copy or status text                                                                                | readable without colour                                                                               | S                               |
| layout · Container, Section, Stack, Grid                 | width, landmark props, gap 1–10, products flag                                                           | fluid columns and flow                                                                                | S B                             |
| layout · SectionHeading, EditorialHeading, EditorialText | h2, h3 and introduction                                                                                  | preserve heading order                                                                                | S                               |
| layout · Divider, ImageFrame, AspectRatio                | rule, figure and CSS ratio                                                                               | caller provides alt and dimensions                                                                    | S                               |
| ui/disclosure · Dialog, ConfirmDialog, Drawer            | trigger, title, children, confirm callback                                                               | native top layer, Escape, restoration, close, scroll lock                                             | B                               |
| ui/disclosure · Accordion                                | title and children                                                                                       | native details and summary, keyboard toggle                                                           | B                               |
| ui/disclosure · Dropdown                                 | label, items and onSelect                                                                                | popover, keyboard menu, outside dismissal                                                             | B                               |
| ui/disclosure · Tooltip                                  | label and tip                                                                                            | focus, hover and Escape, supplemental text                                                            | S                               |
| navigation · Header                                      | items, tools, mega, tone, transparent, compact                                                           | current link, responsive drawer, labelled controls supplied through tools                             | B                               |
| navigation · Footer                                      | groups, language, newsletter, social, payment, legal, year                                               | render only real destinations and working slots                                                       | S                               |
| storefront · ProductImage, ProductTitle, CollectionLabel | figure, heading and category children                                                                    | caller supplies image description                                                                     | S                               |
| storefront · Price                                       | amount, previous, currency, locale in major units                                                        | current and deleted amount, localized output                                                          | U S                             |
| storefront · Availability, Rating, Breadcrumbs           | text, value 0–5, items                                                                                   | announced score and current crumb                                                                     | S                               |
| storefront · SizeSelector, quantity · QuantitySelector   | sizes and onChange, min and max integer bounds                                                           | native radio and labelled stepper with disabled limits                                                | U B                             |
| animations/visibility · Visibility                       | mount once                                                                                               | suspends animation during hidden tabs and cleans up                                                   | U B                             |

## Example

```tsx
import { Button } from "@/components/ui";
import { Input } from "@/components/forms";
import { Section } from "@/components/layout";

export function ContactFields() {
  return (
    <Section data-theme="light">
      <Input name="email" type="email" label="Email" required />
      <Button type="submit" variant="primary">
        Continue
      </Button>
    </Section>
  );
}
```

Place those fields inside a real form with server validation. Use client boundaries for callbacks and local interactions. The header accepts real search, account, wishlist, bag and locale controls through tools. Keep IDs unique when slots repeat in the mobile drawer. Never turn sample prices, ratings or selections into public claims.
