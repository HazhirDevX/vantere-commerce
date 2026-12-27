import type { ReactNode } from "react";
type Content = { children: ReactNode };
export const Spinner = ({ label = "Loading" }: { label?: string }) => (
  <span role="status">
    <span className="spinner" aria-hidden />
    <span className="sr-only">{label}</span>
  </span>
);
export const Skeleton = () => <div aria-hidden className="skeleton" />;
export function Alert({
  tone = "info",
  children,
}: Content & { tone?: "info" | "success" | "warning" | "error" }) {
  return (
    <p
      className="notice"
      data-tone={tone}
      style={{ color: "var(--" + tone + ")" }}
      role={tone === "error" ? "alert" : "status"}
    >
      <strong>{tone.toUpperCase()} · </strong>
      {children}
    </p>
  );
}
export const Toast = ({ children }: Content) => (
  <div role="status" aria-atomic className="toast">
    {children}
  </div>
);
export const EmptyState = ({ children }: Content) => (
  <div className="empty">{children}</div>
);
export const Badge = ({ children }: Content) => (
  <span className="badge type-caption">{children}</span>
);
