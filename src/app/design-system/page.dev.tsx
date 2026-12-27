import { notFound } from "next/navigation";
export default async function Preview() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { Studio } = await import("@/showcase/studio");
  return <Studio />;
}
