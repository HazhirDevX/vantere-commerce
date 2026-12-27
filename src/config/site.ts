export function origin(value?: string) {
  const url = new URL(value || "https://vantere-commerce.vercel.app");
  if (
    (url.protocol !== "https:" &&
      !(url.protocol === "http:" && url.hostname === "localhost")) ||
    url.username ||
    url.password ||
    url.pathname !== "/" ||
    url.search ||
    url.hash
  )
    throw new Error("NEXT_PUBLIC_APP_URL must be a secure origin");
  return url.origin;
}
export const site = {
  name: "VANTÈRE",
  slogan: "Leave an Invisible Signature.",
  url: origin(process.env.NEXT_PUBLIC_APP_URL),
};
