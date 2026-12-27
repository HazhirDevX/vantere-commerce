import type { ReactNode, ComponentProps } from "react";
type Content = { children: ReactNode };
export const Container = ({
  children,
  width = "wide",
}: Content & {
  width?: "wide" | "form" | "measure" | "dashboard" | "full";
}) => (
  <div
    className="container-inner"
    style={{ maxWidth: width === "full" ? "none" : "var(--" + width + ")" }}
  >
    {children}
  </div>
);
export const Section = (props: ComponentProps<"section">) => (
  <section className="section" {...props} />
);
export const SectionHeading = ({ children }: Content) => (
  <h2 className="type-h2">{children}</h2>
);
export const EditorialHeading = ({ children }: Content) => (
  <h3 className="type-display-md">{children}</h3>
);
export const EditorialText = ({ children }: Content) => (
  <p className="type-intro">{children}</p>
);
export const Grid = ({
  children,
  products,
}: Content & { products?: boolean }) => (
  <div className={products ? "products" : "columns-grid"}>{children}</div>
);
export const Stack = ({
  children,
  gap = 5,
}: Content & { gap?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 }) => (
  <div className="v-stack" style={{ gap: "var(--space-" + gap + ")" }}>
    {children}
  </div>
);
export const Divider = () => <hr className="rule" />;
export const AspectRatio = ({
  children,
  ratio = "1",
}: Content & { ratio?: string }) => (
  <div style={{ aspectRatio: ratio }}>{children}</div>
);
export const ImageFrame = ({ children }: Content) => (
  <figure className="image-frame">{children}</figure>
);
