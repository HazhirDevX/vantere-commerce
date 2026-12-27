import { BrandMonogram, BrandWordmark } from "@/components/brand";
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
            <div className="seal">
              <BrandMonogram decorative />
            </div>
            <h1>
              <span className="sr-only">{site.name}</span>
              <BrandWordmark decorative />
            </h1>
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
          © {new Date().getUTCFullYear()}{" "}
          <span className="sr-only">{site.name}</span>
          <BrandWordmark decorative size={82} />
        </span>
        <span>Concept by Hazhir Aso</span>
      </footer>
    </div>
  );
}
