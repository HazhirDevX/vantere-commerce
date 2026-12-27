import Image from "next/image";
import { site } from "@/config/site";
import { Visibility } from "@/components/animations/visibility";
export const metadata = { alternates: { canonical: "/" } };
export const revalidate = 86400;
export default function Home() {
  return (
    <div className="scene">
      <Visibility />
      <main>
        <div className="portrait">
          <Image
            src="/brand/signature.webp"
            width={1254}
            height={1254}
            sizes="(min-aspect-ratio: 6/5) 60vw, 100vw"
            preload
            alt="Fluted amber glass perfume bottle with a brushed gold cap in a shaft of warm light"
          />
        </div>
        <div className="copy text-center">
          <div className="identity">
            <svg aria-hidden="true" viewBox="0 0 100 100" className="mx-auto">
              <path
                fill="#c6a76d"
                d="M11 20h32v2h-9l22 50 20-50H65v-2h24v2h-9L53 85h-3L21 22H11z"
              />
              <path
                fill="#f5f1eb"
                d="M50 13q1 13 8 16-7 3-8 16-1-13-8-16 7-3 8-16"
              />
            </svg>
            <h1>{site.name}</h1>
          </div>
          <p className="slogan">{site.slogan}</p>
          <p className="description">
            An exclusive collection of fine fragrances.
          </p>
          <p className="announcement flex items-center justify-center">
            Coming Soon
          </p>
        </div>
      </main>
      <footer className="flex flex-wrap justify-between items-center">
        <span>
          © {new Date().getUTCFullYear()} {site.name}
        </span>
        <span>Concept by Hazhir Aso</span>
      </footer>
    </div>
  );
}
