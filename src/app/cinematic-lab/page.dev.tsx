import { notFound } from "next/navigation";
export const metadata = {
  title: "VANTÈRE · The Journey of a Scent",
  robots: { index: false },
};
export default async function CinematicReview() {
  if (process.env.NODE_ENV !== "development") notFound();
  const { CinematicLab } = await import("@/cinematic-lab/viewer");
  const { validateScenes, plates } =
    await import("@/features/cinematic/registry");
  const { frames } = await import("@/features/cinematic/framing");
  validateScenes();
  return (
    <CinematicLab
      library={Object.fromEntries(plates.map((p) => [p.id, p]))}
      frames={frames}
    />
  );
}
