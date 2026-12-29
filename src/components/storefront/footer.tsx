import { BrandMonogram, BrandWordmark } from "@/components/brand";
import { site } from "@/config/site";
import {
  closingDestinations,
  type StoreNavigation,
} from "@/config/storefront-navigation";

export function StorefrontFooter({ nav }: { nav: StoreNavigation }) {
  const groups = [
    {
      title: "Collections",
      items: [{ ...nav.collections, name: "Collection index" }, ...nav.entries],
    },
    {
      title: "Discover",
      items: [
        { name: "All fragrances", href: closingDestinations.gallery.href },
        nav.fragrances,
        closingDestinations.anatomy,
        { ...nav.discover, name: "The Ingredients" },
        closingDestinations.gift,
      ],
    },
    {
      title: "The Maison",
      items: [
        { ...nav.maison, name: "Brand philosophy" },
        closingDestinations.finale,
        ...Object.values(nav.footer ?? {}).flat(),
      ],
    },
  ];
  return (
    <footer
      data-surface="dark"
      data-theme="dark"
      id="maison"
      tabIndex={-1}
      className="maison"
    >
      <div className="maison-intro">
        <BrandMonogram size="2.3rem" tone="gold" decorative />
        <p className="sf-label">The Maison</p>
        <h2>{site.slogan}</h2>
        <p>
          VANTÈRE composes fragrance through contrasts of light, shadow and
          texture.
        </p>
      </div>
      <div className="maison-index">
        <nav id="explore" tabIndex={-1} aria-label="Footer">
          {groups.map((group) => (
            <div className="maison-group" key={group.title}>
              <h3 className="sf-label">{group.title}</h3>
              <ul>
                {group.items.map((item) => (
                  <li key={item.href}>
                    <a href={item.href}>{item.name}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <a className="sf-action maison-top" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
      <div className="maison-signature">
        <BrandWordmark tone="text" />
      </div>
      <small className="maison-legal">
        <span>
          © {new Date().getFullYear()} {site.name}
        </span>
        <span>A fictional fragrance house · Portfolio project</span>
      </small>
    </footer>
  );
}
