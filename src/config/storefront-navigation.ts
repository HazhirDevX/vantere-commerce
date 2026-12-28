import type { NavItem } from "@/components/navigation";
export type CollectionLink = NavItem & {
  phrase: string;
  scents: string;
  image: string;
  alt: string;
};
export type StoreNavigation = {
  fragrances: NavItem;
  collections: NavItem;
  discover: NavItem;
  maison: NavItem;
  entries: CollectionLink[];
  tools?: Partial<
    Record<"search" | "account" | "wishlist" | "bag" | "language", NavItem>
  >;
  footer?: Partial<
    Record<
      | "service"
      | "shipping"
      | "faq"
      | "newsletter"
      | "language"
      | "legal"
      | "social",
      NavItem[]
    >
  >;
};
export const destinations = {
  fragrances: { name: "Fragrances", href: "#fragrances" },
  collections: { name: "Collections", href: "#collections" },
  discover: { name: "Discover", href: "#discover" },
  maison: { name: "The Maison", href: "#maison" },
} satisfies Omit<StoreNavigation, "entries">;
