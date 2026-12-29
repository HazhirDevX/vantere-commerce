import type { ReactNode } from "react";
import { StorefrontFooter } from "./footer";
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
