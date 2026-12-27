import type { ReactNode } from "react";
import { Badge } from "@/components/feedback";
import { ImageFrame } from "@/components/layout";
import { RadioGroup } from "@/components/forms";
import type { NavItem } from "@/components/navigation";
export const ProductImage = ImageFrame;
export const ProductTitle = ({ children }: { children: ReactNode }) => (
  <h3 className="type-product-title">{children}</h3>
);
export function Price({
  amount,
  previous,
  currency,
  locale = "en",
}: {
  amount: number;
  previous?: number;
  currency: string;
  locale?: string;
}) {
  const format = new Intl.NumberFormat(locale, { style: "currency", currency })
    .format;
  return (
    <p className="type-price">
      {previous !== undefined && (
        <>
          <span className="sr-only">Previously </span>
          <del>{format(previous)}</del> <span className="sr-only">Now </span>
        </>
      )}
      <bdi>{format(amount)}</bdi>
    </p>
  );
}
export const Availability = Badge;
export const CollectionLabel = ({ children }: { children: ReactNode }) => (
  <p className="type-eyebrow">{children}</p>
);
export const SizeSelector = ({
  sizes,
  onChange,
}: {
  sizes: string[];
  onChange: (size: string) => void;
}) => <RadioGroup label="Size" options={sizes} onChange={onChange} />;
export function Rating({ value }: { value: number }) {
  return (
    <span role="img" aria-label={value + " out of 5"}>
      {"★".repeat(Math.max(0, Math.min(5, Math.round(value))))} {value}/5
    </span>
  );
}
export function Breadcrumbs({ items }: { items: NavItem[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="row">
        {items.map((item, i) => (
          <li key={item.name}>
            {i > 0 && <span aria-hidden> / </span>}
            <a
              className="editorial-link"
              aria-current={i === items.length - 1 ? "page" : undefined}
              href={item.href}
            >
              {item.name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
