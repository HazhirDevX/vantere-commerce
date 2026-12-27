"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  BrandLogo,
  BrandWordmark,
  BrandMonogram,
  BrandSignature,
  BrandPattern,
} from "@/components/brand";
import { Button, IconButton, LinkButton, EditorialLink } from "@/components/ui";
import {
  Dialog,
  Drawer,
  ConfirmDialog,
  Accordion,
  Dropdown,
  Tooltip,
} from "@/components/ui/disclosure";
import {
  Checkbox,
  Input,
  RadioGroup,
  Textarea,
  Select,
} from "@/components/forms";
import {
  Spinner,
  Skeleton,
  Alert,
  Toast,
  EmptyState,
  Badge,
} from "@/components/feedback";
import {
  Container,
  Section,
  SectionHeading,
  EditorialHeading,
  EditorialText,
  Grid,
  Divider,
  Stack,
  AspectRatio,
} from "@/components/layout";
import { Header, Footer } from "@/components/navigation";
import {
  ProductImage,
  ProductTitle,
  Price,
  Availability,
  CollectionLabel,
  SizeSelector,
  Rating,
  Breadcrumbs,
} from "@/components/storefront";
import { QuantitySelector } from "@/components/storefront/quantity";
import { Visibility } from "@/components/animations/visibility";
import { colors, pair, types, space, timing } from "./reference.json";
import "./studio.css";
const titles = [
  "Identity",
  "Colour",
  "Typography",
  "Layout",
  "Controls",
  "Forms",
  "Feedback",
  "Navigation",
  "Overlays",
  "Storefront",
  "Motion",
  "Languages",
];
const items = [
  "Shop",
  "Collections",
  "Discover",
  "Gifts",
  "The Maison",
  "Journal",
].map((name, i) => ({
  name,
  href: "#s" + [10, 2, 3, 6, 1, 12][i],
  active: i === 0,
}));
function Sample({
  n,
  note,
  children,
}: {
  n: number;
  note: string;
  children: ReactNode;
}) {
  return (
    <Section id={"s" + n} data-theme={n % 2 ? "dark" : "light"}>
      <Container>
        <Stack gap={6}>
          <div className="row">
            <span className="type-eyebrow">
              {String(n).padStart(2, "0")} / 12
            </span>
            <SectionHeading>{titles[n - 1]}</SectionHeading>
            <EditorialLink href="#index">Index ↑</EditorialLink>
          </div>
          <p className="type-body">{note}</p>
          {children}
        </Stack>
      </Container>
    </Section>
  );
}
function luminance(hex: string) {
  return [0, 2, 4].reduce((total, n, i) => {
    const c = parseInt(hex.slice(n, n + 2), 16) / 255;
    return (
      total +
      [0.2126, 0.7152, 0.0722][i] *
        (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
    );
  }, 0);
}
function Swatch({ name, value }: { name: string; value: string }) {
  const hex = colors[value as keyof typeof colors] ?? value,
    L = luminance(hex),
    dark = L > 0.18;
  return (
    <div
      className="chip"
      style={{ background: "#" + hex, color: dark ? "black" : "white" }}
    >
      --{name}
      <br />#{hex} · {(dark ? (L + 0.05) / 0.05 : 1.05 / (L + 0.05)).toFixed(1)}
      :1
    </div>
  );
}
export function Studio() {
  const preview = useRef<HTMLElement>(null);
  useEffect(() => {
    preview.current?.setAttribute("data-ready", "");
  }, []);
  const [message, say] = useState("Ready for inspection"),
    [run, replay] = useState(0),
    [reset, resetSize] = useState(0),
    [size, choose] = useState("Choose a size");
  const tools = (
    <Dropdown
      label="Language"
      items={["English", "Français", "العربية", "کوردی"]}
      onSelect={say}
    />
  );
  return (
    <main ref={preview} className="studio">
      <Visibility />
      <div id="index">
        <BrandLogo size={250} />
        <h1 className="type-display-lg">Design reference</h1>
        <nav className="row" aria-label="Chapter index">
          {titles.map((name, i) => (
            <EditorialLink key={name} href={"#s" + (i + 1)}>
              {name}
            </EditorialLink>
          ))}
        </nav>
      </div>
      <Sample
        n={1}
        note="A · Architectural   /   B · Signature   /   C · Maison. The cut in A echoes the grave accent. Leave a quarter of the mark width free on each side."
      >
        <div className="trio">
          {[
            "M0 0H33L28 5 55 69 81 5 75 0H100L90 7 52 96H47L9 7Z M39 0H54L62 19 54 38Z",
            "M0 29C2 -2 36 -12 40 22L46 79C69 47 69 -9 100 2C80 4 83 60 34 96L24 24C21 5 9 8 3 30Z M49 59C49 31 54 13 72 7C59 21 59 44 49 59Z",
            "M0 0H100V25L90 9H57V67L86 25H99L50 96 1 25H14L43 67V9H10L0 25Z M24 17H35V43Z M65 17H76L65 43Z",
          ].map((d, i) => (
            <div className="proof" key={d}>
              <svg
                width="96"
                viewBox="0 0 100 96"
                role="img"
                aria-label={"Concept " + "ABC"[i]}
              >
                <path d={d} fill="currentColor" />
              </svg>
              {"ABC"[i]} {i === 0 ? "· Selected" : ""}
            </div>
          ))}
        </div>
        <div className="duo">
          <div className="proof">
            <BrandLogo size={380} />
            <BrandWordmark size={300} />
            <div className="row">
              {[16, 24, 48].map((s) => (
                <BrandMonogram key={s} size={s} small={s < 32} />
              ))}
            </div>
          </div>
          <div className="proof" data-theme="light">
            <BrandLogo stacked tone="ink" size={260} />
            <BrandSignature size={140} />
          </div>
        </div>
        <div className="row">
          <div className="guide">
            <BrandMonogram size={96} />
          </div>
          <BrandPattern size={180} />
          <span>100 × 96 units · 24 px clear space at 96 px</span>
        </div>
      </Sample>
      <Sample
        n={2}
        note="First eight swatches form the core palette. The following twelve are collection studies. Ratios compare the printed label with its solid swatch."
      >
        <div className="chips">
          {Object.entries(colors).map(([name, value]) => (
            <Swatch key={name} {...{ name, value }} />
          ))}
        </div>
        {(["dark", "light"] as const).map((tone, i) => (
          <div data-theme={tone} className="proof" key={tone}>
            <h3 className="type-h4">{tone} surfaces</h3>
            <div className="chips">
              {Object.entries(pair)
                .filter(([name]) => name !== "overlay")
                .map(([name, v]) => (
                  <Swatch key={name} name={name} value={v[i]} />
                ))}
            </div>
            --overlay · #000000A8
          </div>
        ))}
      </Sample>
      <Sample
        n={3}
        note="Bodoni Moda for editorial rhythm. Manrope for reading and decisions. All cuts use weight 400. Sizes interpolate between 320 and 1320 CSS pixels."
      >
        {types.map((t) => (
          <div className="spec" key={t.name}>
            <code>
              {t.name} · {t.font === "body" ? "Manrope" : "Bodoni Moda"} 400 ·{" "}
              {t.min}–{t.max}px / {t.line} · {t.track}em
            </code>
            <p className={"type-" + t.name}>
              {["metric", "price", "table-cell"].includes(t.name)
                ? "1,280.00"
                : t.font === "display"
                  ? "Amber light"
                  : "A trace of cedar and warm glass"}
            </p>
          </div>
        ))}
      </Sample>
      <Sample
        n={4}
        note="Four, eight and twelve tracks. Gaps follow a 4 px base. Choose measure (44rem), form (32rem), wide (96rem) or dashboard (112rem)."
      >
        <Grid>
          {Array.from({ length: 12 }, (_, i) => (
            <span className="track" key={i}>
              {i + 1}
            </span>
          ))}
        </Grid>
        {space.map((s, i) => (
          <div className="row" key={s}>
            <div style={{ width: s, height: 8, background: "var(--accent)" }} />
            --space-{i + 1} · {s}px
          </div>
        ))}
        <Divider />
        <EditorialHeading>A quiet interval</EditorialHeading>
        <Container width="measure">
          <EditorialText>
            A fragrance remembered long after you leave.
          </EditorialText>
        </Container>
      </Sample>
      <Sample
        n={5}
        note="Tab to see the focus ring. Press a control to announce its variant. Disabled and pending actions stay inert."
      >
        {(["sm", "md", "lg"] as const).map((s) => (
          <div key={s} className="row">
            {(["primary", "secondary", "outline", "text"] as const).map((v) => (
              <Button
                key={v}
                size={s}
                variant={v}
                onClick={() => say(v + " · " + s)}
              >
                {v} · {s}
              </Button>
            ))}
          </div>
        ))}
        <div className="row">
          <Button disabled>Unavailable</Button>
          <Button loading>Saving</Button>
          <IconButton
            label="Next section"
            onClick={() => (location.hash = "s6")}
          >
            <span className="arrow">→</span>
          </IconButton>
          <LinkButton href="#s8">Navigation</LinkButton>
          <EditorialLink href="#s9">See overlays</EditorialLink>
        </div>
        <Toast>{message}</Toast>
      </Sample>
      <Sample
        n={6}
        note="Local specimens only. The email error shows how to associate guidance and validation. Use fictional values."
      >
        <div className="duo">
          <Stack>
            <Input label="Name" required hint="As printed on the card" />
            <Input
              label="Email"
              type="email"
              error="Include an @ and domain."
              defaultValue="example"
            />
            <Input
              label="Password example"
              type="password"
              autoComplete="off"
            />
            <Input label="Search" type="search" />
            <Textarea label="Personal note" rows={3} />
          </Stack>
          <Stack>
            <Input label="Edition" defaultValue="01" readOnly />
            <Input label="Archive" disabled />
            <Select label="Finish">
              <option>Matte</option>
              <option>Polished</option>
            </Select>
            <Checkbox label="Use gift wrapping" />
            <RadioGroup label="Paper" options={["Ivory", "Obsidian"]} />
          </Stack>
        </div>
      </Sample>
      <Sample
        n={7}
        note="Reserve urgent announcements for errors. Status messages stay visible."
      >
        <div className="row">
          <Spinner />
          <Badge>Draft</Badge>
          <Button onClick={() => say("Preview refreshed")}>
            Refresh notice
          </Button>
        </div>
        <Skeleton />
        <Toast>{message}</Toast>
        <Alert>Inspect the preview.</Alert>
        <Alert tone="success">Selection recorded locally.</Alert>
        <Alert tone="warning">This is a demonstration.</Alert>
        <Alert tone="error">A selection is required.</Alert>
        <EmptyState>No saved samples</EmptyState>
      </Sample>
      <Sample
        n={8}
        note="Links lead to chapters on this page. Narrow headers switch to the navigation drawer. Language choices report a selection only."
      >
        {(["dark", "light"] as const).map((tone) => (
          <div className="nav-demo" data-theme={tone} key={tone}>
            <Header items={items} tone={tone} tools={tools} />
            <div className="texture">
              <Header items={items} tone={tone} transparent compact />
            </div>
          </div>
        ))}
        <Toast>{message}</Toast>
        <div className="nav-demo" style={{ maxWidth: 380 }}>
          <Header items={items} compact />
        </div>
        <Footer
          groups={{ Explore: items.slice(0, 3), Maison: items.slice(3) }}
          language={tools}
        />
        <div data-theme="dark">
          <Footer
            groups={{ Reference: items.slice(0, 2) }}
            legal="Design study"
          />
        </div>
      </Sample>
      <Sample
        n={9}
        note="Try Escape, Tab, menu arrow keys and an outside click. Closing restores focus to the trigger."
      >
        <div className="row">
          <Dialog title="Material study" trigger="Open dialog">
            <p>Brushed brass and fluted glass.</p>
          </Dialog>
          <ConfirmDialog
            trigger="Reset sample"
            title="Clear selection?"
            confirm={() => {
              choose("Choose a size");
              resetSize(reset + 1);
              say("Selection cleared");
            }}
          >
            This resets the sample size.
          </ConfirmDialog>
          <Drawer trigger="Open drawer" title="Details">
            <p>Warm ivory paper, blind emboss.</p>
          </Drawer>
          <Dropdown
            label="Material"
            items={["Glass", "Brass", "Paper"]}
            onSelect={say}
          />
          <Tooltip label="About foil" tip="A thin metallic transfer." />
        </div>
        <Accordion title="Printing notes">Keep foil clear of folds.</Accordion>
        <Toast>{message}</Toast>
      </Sample>
      <Sample
        n={10}
        note="Isolated UI fixture. Prices, stock and ratings are examples. No orders or account records are created."
      >
        <Breadcrumbs items={[items[0], items[1]]} />
        <Grid products>
          <ProductImage>
            <AspectRatio>
              <Image
                src="/brand/signature.webp"
                loading="eager"
                width={540}
                height={540}
                alt="Amber bottle study"
              />
            </AspectRatio>
          </ProductImage>
          <Stack>
            <CollectionLabel>Example collection</CollectionLabel>
            <ProductTitle>Glass study Nº 01</ProductTitle>
            <Price amount={85} previous={100} currency="EUR" />
            <Availability>Available · example</Availability>
            <Rating value={4} />
            <SizeSelector
              key={reset}
              sizes={["30 ml", "50 ml", "100 ml"]}
              onChange={choose}
            />
            <output>{size}</output>
            <QuantitySelector max={3} />
          </Stack>
        </Grid>
      </Sample>
      <Sample
        n={11}
        note="Replay the easing curve (.2, .75, .22, 1). The second specimen stays still. Reduced motion removes all movement."
      >
        <div className="row">
          {Object.entries(timing).map(([k, v]) => (
            <Badge key={k}>
              {k} · {v}ms
            </Badge>
          ))}
        </div>
        <Button onClick={() => replay(run + 1)}>Replay motion</Button>
        <div key={run} className="duo">
          <div className="proof stagger">
            <BrandMonogram size={62} />
            <p className="type-h4 masked">A slow reveal</p>
            <div className="image-reveal lift">
              <BrandSignature size={154} />
            </div>
          </div>
          <div className="proof" data-static>
            <p className="type-h4 reveal">Static fallback</p>
          </div>
        </div>
      </Sample>
      <Sample
        n={12}
        note="Keep the signature left to right. Use logical spacing and allow translated labels to wrap."
      >
        <EditorialText>Leave an Invisible Signature.</EditorialText>
        <p lang="fr">
          Une fragrance dont le souvenir demeure longtemps après votre départ.
        </p>
        <div lang="ar" dir="rtl">
          عطر يبقى في الذاكرة بعد رحيلك
          <Price amount={85} currency="EUR" locale="ar" />
        </div>
        <div lang="ckb" dir="rtl">
          بۆنێک کە لە یاددا دەمێنێتەوە
        </div>
      </Sample>
    </main>
  );
}
