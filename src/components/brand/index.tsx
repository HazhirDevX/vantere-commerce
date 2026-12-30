type Props = {
  size?: number | string;
  decorative?: boolean;
  label?: string;
  tone?: "accent" | "text" | "gold" | "ink" | "ivory";
};
function Mark({
  name,
  size,
  decorative,
  label = "VANTÈRE",
  tone = "accent",
}: Props & { name: string }) {
  const ratio: Record<string, string> = {
    primary: "875/135",
    stacked: "691/281",
    wordmark: "691/101",
    monogram: "100/96",
    small: "100/96",
    signature: "400/88",
    pattern: "400/160",
  };
  return (
    <span
      className="brand-mask"
      role={decorative ? undefined : "img"}
      aria-hidden={decorative}
      aria-label={decorative ? undefined : label}
      style={{
        display: "block",
        inlineSize: size ?? "100%",
        maxInlineSize: "100%",
        aspectRatio: ratio[name],
        backgroundColor: "var(--brand-mark-fill, var(--" + tone + "))",
        mask:
          "url(/brand/logos/vantere-" +
          name +
          ".svg) center / contain no-repeat",
      }}
    />
  );
}
export const BrandLogo = ({
  stacked,
  ...props
}: Props & { stacked?: boolean }) => (
  <Mark name={stacked ? "stacked" : "primary"} {...props} />
);
export const BrandMonogram = ({
  small,
  ...props
}: Props & { small?: boolean }) => (
  <Mark name={small ? "small" : "monogram"} {...props} />
);
export const BrandWordmark = (props: Props) => (
  <Mark name="wordmark" tone="text" {...props} />
);
export const BrandSignature = (props: Props) => (
  <Mark name="signature" decorative {...props} />
);
export const BrandPattern = (props: Props) => (
  <Mark name="pattern" decorative {...props} />
);
