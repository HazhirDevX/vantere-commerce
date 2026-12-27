import { BrandLogo } from "@/components/brand";
import { Drawer } from "@/components/ui/disclosure";
import type { ReactNode } from "react";
export type NavItem = { name: string; href: string; active?: boolean };
function Links({ items }: { items: NavItem[] }) {
  return items.map((i) => (
    <a
      tabIndex={0}
      className="type-nav"
      key={i.name}
      href={i.href}
      aria-current={i.active ? "page" : undefined}
    >
      {i.name}
    </a>
  ));
}
export function Header({
  items,
  tools,
  tone = "dark",
  transparent,
  compact,
  mega,
}: {
  items: NavItem[];
  tools?: ReactNode;
  tone?: "dark" | "light";
  transparent?: boolean;
  compact?: boolean;
  mega?: ReactNode;
}) {
  return (
    <div style={{ container: "header / inline-size" }}>
      <header
        className={
          "mast" + (transparent ? " clear" : "") + (compact ? " compact" : "")
        }
        data-theme={tone}
      >
        <BrandLogo size={compact ? 120 : 154} tone="text" />
        <nav
          aria-label={
            tone + (transparent ? " transparent" : " solid") + " storefront"
          }
          className="desktop-nav"
        >
          <Links items={items} />
          {mega}
        </nav>
        <div className="tools">{tools}</div>
        <div className="mobile-nav">
          <Drawer trigger="Open navigation" icon="☰" title="Explore">
            <nav aria-label="Mobile storefront">
              <Links items={items} />
              {mega}
            </nav>
            {tools}
          </Drawer>
        </div>
      </header>
    </div>
  );
}
export function Footer({
  groups,
  language,
  newsletter,
  social,
  legal,
  payment,
  year = new Date().getUTCFullYear(),
}: {
  groups: Record<string, NavItem[]>;
  language?: ReactNode;
  newsletter?: ReactNode;
  social?: ReactNode;
  legal?: ReactNode;
  payment?: ReactNode;
  year?: number;
}) {
  return (
    <footer className="store-foot">
      <BrandLogo size={180} />
      {Object.entries(groups).map(([title, items]) => (
        <nav key={title} aria-label={title}>
          <strong>{title}</strong>
          <Links items={items} />
        </nav>
      ))}
      {language}
      {newsletter}
      {social}
      {payment}
      <small>
        © {year} VANTÈRE {legal}
      </small>
    </footer>
  );
}
