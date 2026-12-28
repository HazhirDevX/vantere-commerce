import type { ReactNode } from "react";
import { BrandWordmark } from "@/components/brand";
import { site } from "@/config/site";
import type { StoreNavigation } from "@/config/storefront-navigation";
import { StorefrontHeader } from "./header";
import "./storefront.css";

export function StorefrontShell({
  nav,
  children,
  overlay,
}: {
  nav: StoreNavigation;
  children: ReactNode;
  overlay?: ReactNode;
}) {
  return (
    <div className="store" id="top" tabIndex={-1}>
      <a tabIndex={0} className="sf-skip" href="#content">
        Skip to content
      </a>
      <StorefrontHeader nav={nav} />
      <main id="content" tabIndex={-1}>
        {children}
      </main>
      <StorefrontFooter nav={nav} />
      {overlay}
    </div>
  );
}
function StorefrontFooter({ nav }: { nav: StoreNavigation }) {
  const items = [
    nav.fragrances,
    nav.collections,
    ...nav.entries,
    nav.discover,
    nav.maison,
    ...Object.values(nav.footer ?? {}).flat(),
  ];
  return (
    <footer data-surface="dark" data-theme="dark" id="maison" tabIndex={-1}>
      <div className="sf-end">
        <div>
          <h2 className="sf-label">The Maison</h2>
          <p>{site.slogan}</p>
          <a tabIndex={0} className="sf-action" href="#top">
            Back to top ↑
          </a>
        </div>
        <nav id="explore" tabIndex={-1} aria-label="Footer">
          {items.map((i) => (
            <a tabIndex={0} key={i.href} href={i.href}>
              {i.name}
            </a>
          ))}
        </nav>
      </div>
      <BrandWordmark tone="text" />
      <small>
        © {new Date().getFullYear()} VANTÈRE{" "}
        <span>A fictional fragrance house · Portfolio project</span>
      </small>
    </footer>
  );
}
