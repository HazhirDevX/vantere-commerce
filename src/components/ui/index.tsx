import type { ComponentProps, ReactNode } from "react";
type Style = {
  variant?: "primary" | "secondary" | "outline" | "text";
  size?: "sm" | "md" | "lg";
};
function style({ variant = "primary", size = "md" }: Style) {
  return "control type-button " + variant + " " + size;
}
export function Button({
  variant,
  size,
  loading,
  children,
  className = "",
  disabled,
  ...props
}: Style & ComponentProps<"button"> & { loading?: boolean }) {
  return (
    <button
      type="button"
      className={style({ variant, size }) + " " + className}
      aria-busy={loading}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="spinner" aria-hidden />}
      {children}
    </button>
  );
}
export function IconButton({
  label,
  ...props
}: ComponentProps<typeof Button> & { label: string }) {
  return <Button variant="text" {...props} aria-label={label} />;
}
export function LinkButton({
  variant,
  size,
  ...props
}: Style & ComponentProps<"a"> & { href: string }) {
  return <a {...props} className={style({ variant, size })} />;
}
export function EditorialLink(props: ComponentProps<"a"> & { href: string }) {
  return <a {...props} className="editorial-link" />;
}
export function VisuallyHidden({ children }: { children: ReactNode }) {
  return <span className="sr-only">{children}</span>;
}
