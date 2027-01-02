import "server-only";
import { readFileSync } from "node:fs";
import { openingVersionPath } from "@/features/cinematic/opening-delivery";

let inline: string | undefined;

export function inlineOpeningPortrait() {
  if (!inline) {
    const body = readFileSync(
      "docs/cinematic/delivery/noctis-v1/noctis-portrait-760.avif",
      "base64",
    );
    inline = `data:image/avif;base64,${body} 760w, ${openingVersionPath}noctis-portrait-941.avif 941w`;
  }
  return inline;
}
