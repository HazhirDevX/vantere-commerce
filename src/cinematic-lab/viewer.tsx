"use client";
import { useRef, useState, useEffect } from "react";
import { BrandMonogram, BrandWordmark } from "@/components/brand";
import { scenes } from "@/features/cinematic/scenes";
import { transitions } from "@/features/cinematic/transitions";
import { selection } from "@/features/cinematic/selection";
import type { Plate, Rect, Frame, Scene } from "@/features/cinematic/types";
import { heroIds, responsiveSource } from "@/features/cinematic/delivery";
import "./lab.css";

const modes = [
  "Journey",
  "Hero concepts",
  "Transitions",
  "Collections",
  "Sources",
] as const;
const formats = ["Desktop", "Tablet", "Mobile"] as const;
type Mode = (typeof modes)[number];
type Format = (typeof formats)[number];
type Library = Record<string, Plate>;
const box = ([x, y, r, b]: Rect) => ({
  left: x + "%",
  top: y + "%",
  width: r - x + "%",
  height: b - y + "%",
});
const base = "/cinematic-lab/media/";
function ImagePlate({
  plate,
  small = false,
}: {
  plate: Plate;
  small?: boolean;
}) {
  const [error, fail] = useState(false);
  if (error) return <p role="status">Image unavailable · {plate.alt}</p>;
  // Allowlisted responsive assets also run from the offline review directory.
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...responsiveSource(
        plate,
        base,
        small
          ? "(max-width: 720px) 90vw, 30vw"
          : "(max-width: 720px) 100vw, 82vw",
        !small && heroIds.includes(plate.id),
      )}
      ref={(image) => {
        // A server-rendered image can finish failing before hydration.
        if (image?.complete && image.naturalWidth === 0) fail(true);
      }}
      onError={() => fail(true)}
    />
  );
}
export function Story({
  scene: original,
  plate,
  format,
  overlay = false,
  concept = 0,
  custom,
  reduce = false,
}: {
  scene: Scene;
  plate: Plate;
  format: Format;
  overlay?: boolean;
  concept?: number;
  custom?: Frame;
  reduce?: boolean;
}) {
  const s =
    original.order !== 9
      ? original
      : plate.id === "campaign-12"
        ? {
            ...original,
            heading: "A thread of saffron.",
            copy: "Rose sits low against the straight grain of cedarwood.",
          }
        : plate.id === "campaign-13"
          ? {
              ...original,
              heading: "What stays.",
              copy: "Oud, amber and musk. A glass lens and silk suggest the two accords.",
            }
          : original;
  const phone = format === "Mobile",
    tablet = format === "Tablet";
  const frame = custom ?? (phone ? s.portrait : s.framing);
  const split =
    tablet ||
    (plate.id !== s.desktop && concept === 0) ||
    phone ||
    (!concept && [3, 8, 9, 10, 11, 12].includes(s.order));
  const text = (
    <div className="cine-copy">
      {s.order === 1 ? (
        <>
          <BrandMonogram decorative size="17%" tone="gold" />
          <BrandWordmark label="VANTÈRE" size="90%" tone="ivory" />
        </>
      ) : (
        <>
          <small>VANTÈRE / {s.id.slice(1)}</small>
          <h2>{s.heading}</h2>
        </>
      )}
      <p>{s.copy}</p>
      <div className="cue">{s.action} ↗</div>
      {s.secondary && <div className="cue second">{s.secondary} →</div>}
    </div>
  );
  return (
    <div
      data-scene={s.id}
      className={
        "cine-stage " +
        format +
        (split ? " split" : "") +
        (concept === 1 ? " centered" : "") +
        (reduce ? " still" : "")
      }
      style={{ background: s.background, color: s.foreground }}
    >
      <div
        className="cine-photo"
        style={{ animationDuration: s.duration + "ms" }}
        key={plate.id}
      >
        <ImagePlate plate={plate} />
        {concept === 1 && !phone && !tablet && (
          <div className="spaced" aria-hidden="true">
            NOC<span>TIS</span>
          </div>
        )}
        {!split && (
          <div className="overcopy" style={box(frame.safe)}>
            {text}
          </div>
        )}
        {overlay &&
          (custom || plate.id === s.desktop || plate.id === s.mobile) && (
            <>
              <div className="safe" style={box(frame.safe)}>
                COPY
              </div>
              <div className="bounds" style={box(frame.bounds)}>
                SUBJECT
              </div>
              <div
                className="cross"
                style={{
                  left: frame.focus[0] + "%",
                  top: frame.focus[1] + "%",
                }}
              >
                ＋
              </div>
              <small className="lens">{s.camera}</small>
            </>
          )}
      </div>
      {split && text}
    </div>
  );
}
export function CinematicLab({
  library,
  frames,
}: {
  library: Library;
  frames: Record<string, Frame>;
}) {
  const [index, setIndex] = useState(0),
    [mode, setMode] = useState<Mode>("Journey"),
    [format, setFormat] = useState<Format>("Desktop");
  const [overlay, toggle] = useState(false),
    [clean, present] = useState(false),
    [reduced, reduce] = useState(false),
    [asset, choose] = useState("");
  const [variant, select] = useState(0),
    [transition, setTransition] = useState(0);
  const indexButtons = useRef<(HTMLButtonElement | null)[]>([]),
    back = useRef<HTMLButtonElement>(null);
  const container = useRef<HTMLElement>(null),
    previous = useRef<HTMLButtonElement>(null),
    touch = useRef<[number, number] | null>(null);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => reduce(mq.matches);
    const initial = requestAnimationFrame(() => {
      update();
      if (window.innerWidth < 680) setFormat("Mobile");
    });
    mq.addEventListener("change", update);

    const exit = () => {
      if (!document.fullscreenElement) present(false);
    };
    document.addEventListener("fullscreenchange", exit);
    return () => {
      cancelAnimationFrame(initial);
      mq.removeEventListener("change", update);
      document.removeEventListener("fullscreenchange", exit);
    };
  }, []);
  const go = (i: number) => {
    choose("");
    setIndex((i + scenes.length) % scenes.length);
  };
  const scene = scenes[index],
    tr = transitions[transition];
  const selected = mode === "Hero concepts" ? scenes[1] : scene;
  const heroes = ["campaign-01", "noctis-01-front", "campaign-03"];
  const current =
    mode === "Hero concepts"
      ? format === "Mobile" && variant === 0
        ? "campaign-02"
        : heroes[variant]
      : asset || (format === "Mobile" ? scene.mobile : scene.desktop);
  const choices = [...new Set([scene.desktop, scene.mobile, ...scene.support])];
  const linked =
    mode === "Sources"
      ? [...new Set([...choices, ...selection.opening])]
      : mode === "Collections"
        ? scenes
            .slice(3, 7)
            .map((x) => (format === "Mobile" ? x.mobile : x.desktop))
        : tr.frames;
  function advance(by: number) {
    if (mode === "Transitions")
      setTransition(
        (transition + by + transitions.length) % transitions.length,
      );
    else if (mode === "Hero concepts") select((variant + by + 3) % 3);
    else if (mode === "Collections") go(3 + ((index - 3 + by + 4) % 4));
    else go(index + by);
  }
  function switchMode(m: Mode) {
    setMode(m);
    choose("");
    if (m === "Collections") go(3);
    if (m === "Hero concepts") setFormat("Desktop");
  }
  function cleanView() {
    if (clean && document.fullscreenElement) void document.exitFullscreen();
    present(!clean);
    if (!clean) {
      switchMode("Journey");
      previous.current?.focus();
    }
  }
  return (
    <main
      ref={container}
      className={
        "cinema" + (clean ? " clean" : "") + (reduced ? " reduced" : "")
      }
      onKeyDown={(e) => {
        if (e.target instanceof HTMLSelectElement) return;
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          advance(e.key === "ArrowRight" ? 1 : -1);
        }
        if (e.key === "Escape" && clean) cleanView();
      }}
    >
      <header>
        <BrandWordmark size={154} tone="ivory" />
        <h1>The Journey of a Scent</h1>
        <small>STUDY / 02.8</small>
      </header>
      <nav aria-label="Review modes">
        {modes.map((m) => (
          <button
            key={m}
            aria-pressed={mode === m}
            onClick={() => switchMode(m)}
          >
            {m}
          </button>
        ))}
      </nav>
      <div className="cine-tools">
        {formats.map((f) => (
          <button
            key={f}
            aria-pressed={format === f}
            onClick={() => {
              choose("");
              setFormat(f);
            }}
          >
            {f}
          </button>
        ))}
        <button aria-pressed={overlay} onClick={() => toggle(!overlay)}>
          Guides
        </button>
        <button aria-pressed={reduced} onClick={() => reduce(!reduced)}>
          Reduced motion
        </button>
        <button
          onClick={() => {
            if (container.current?.requestFullscreen)
              void container.current
                .requestFullscreen()
                .catch(() => present(true));
            present(true);
            switchMode("Journey");
            previous.current?.focus();
          }}
        >
          Full screen
        </button>
      </div>
      <div className="cine-step">
        <button ref={previous} onClick={() => advance(-1)}>
          ← Previous
        </button>
        <span aria-live="polite">
          {mode === "Transitions"
            ? tr.title
            : mode === "Hero concepts"
              ? "Concept " + "ABC"[variant]
              : scene.id.slice(1) + " / " + scene.title}
        </span>
        <button onClick={() => advance(1)}>Next →</button>
        <button onClick={cleanView}>{clean ? "Exit" : "Present"}</button>
      </div>
      <div className="cine-layout">
        <aside>
          <h2>Scene index</h2>
          {scenes.map((v, i) => (
            <button
              key={v.id}
              aria-current={index === i ? "step" : undefined}
              onClick={() => {
                switchMode("Journey");
                go(i);
              }}
            >
              {v.id.slice(1)} {v.title}
            </button>
          ))}
        </aside>
        <div className="cine-content">
          {mode === "Hero concepts" && (
            <div className="cine-tabs">
              {["A · The cut", "B · The monument", "C · The threshold"].map(
                (v, i) => (
                  <button
                    key={v}
                    aria-pressed={variant === i}
                    onClick={() => select(i)}
                  >
                    {v}
                  </button>
                ),
              )}
            </div>
          )}
          {mode === "Transitions" && (
            <label>
              Study{" "}
              <select
                value={transition}
                onChange={(e) => setTransition(+e.target.value)}
              >
                {transitions.map((t, i) => (
                  <option value={i} key={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <div
            className="cine-preview"
            onTouchCancel={() => {
              touch.current = null;
            }}
            onTouchStart={(e) => {
              const t = e.touches[0];
              touch.current =
                e.touches.length === 1 ? [t.clientX, t.clientY] : null;
            }}
            onTouchEnd={(e) => {
              const start = touch.current;
              touch.current = null;
              if (!start || e.touches.length) return;
              const t = e.changedTouches[0],
                dx = t.clientX - start[0];
              if (
                Math.abs(dx) > 55 &&
                Math.abs(dx) > 1.5 * Math.abs(t.clientY - start[1])
              )
                advance(dx < 0 ? 1 : -1);
            }}
          >
            {mode === "Journey" &&
            index === 7 &&
            !asset &&
            (clean || !overlay) ? (
              <div
                className={"cine-index cine-stage " + format}
                data-scene="S08"
              >
                <small>VANTÈRE / 08</small>
                <h2>{scene.heading}</h2>
                <p>{scene.copy}</p>
                <div>
                  {selection.product.map((id, i) => (
                    <button
                      key={id}
                      ref={(el) => {
                        indexButtons.current[i] = el;
                      }}
                      onClick={() => {
                        choose(id);
                        requestAnimationFrame(() => back.current?.focus());
                      }}
                      aria-label={"Inspect " + library[id].alt.split(" — ")[0]}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={base + library[id].sizes[0].file}
                        width={240}
                        height={300}
                        alt=""
                      />
                      <span>
                        {String(i + 1).padStart(2, "0")} /{" "}
                        {library[id].alt.split(" — ")[0]}
                      </span>
                    </button>
                  ))}
                </div>
                <div className="cue">{scene.action} ↗</div>
              </div>
            ) : mode === "Journey" || mode === "Hero concepts" ? (
              <Story
                scene={selected}
                plate={library[current]}
                format={format}
                overlay={!clean && overlay}
                concept={mode === "Hero concepts" ? variant : 0}
                custom={frames[current]}
                reduce={reduced}
              />
            ) : (
              <div
                className={
                  "cine-board " + (mode === "Transitions" ? "three" : "")
                }
              >
                {linked.map((id, i) => (
                  <button
                    key={id + i}
                    onClick={() => {
                      if (mode === "Collections") go(i + 3);
                      setMode("Journey");
                      choose(id);
                      previous.current?.focus();
                    }}
                  >
                    <ImagePlate small key={id} plate={library[id]} />
                    <span>
                      {mode === "Transitions"
                        ? ["Start", "Bridge", "Arrival"][i]
                        : library[id].source}{" "}
                      · {id}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
          {clean && index === 7 && asset && (
            <button
              ref={back}
              onClick={() => {
                choose("");
                previous.current?.focus();
              }}
            >
              All twelve
            </button>
          )}
          <div className="cine-note">
            {!clean && mode === "Journey" && index === 7 && asset && (
              <button
                ref={back}
                onClick={() => {
                  const ix = selection.product.findIndex((x) => x === asset);
                  choose("");
                  requestAnimationFrame(() =>
                    indexButtons.current[ix]?.focus(),
                  );
                }}
              >
                All twelve
              </button>
            )}
            {mode === "Journey" && (
              <label>
                Asset{" "}
                <select
                  value={index === 7 && !asset ? "grid" : current}
                  onChange={(e) =>
                    choose(e.target.value === "grid" ? "" : e.target.value)
                  }
                >
                  {index === 7 && (
                    <option value="grid">Twelve front references</option>
                  )}
                  {[...new Set([...choices, current])].map((id) => (
                    <option key={id} value={id}>
                      {library[id].source} · {id}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {mode === "Transitions" ? (
              <p>
                {tr.continuity}. {tr.camera}. {tr.light}. {tr.duration} ms.
              </p>
            ) : (
              <>
                <p>
                  {selected.camera} / {selected.light} / {selected.duration} ms
                </p>
                <p>{reduced ? selected.reduced : selected.motion}</p>
                {mode === "Journey" && (
                  <p>
                    {index === 7 && !asset
                      ? "Twelve front references with a printable lineup at"
                      : library[current].alt}{" "}
                    · {library[current].sizes[2].width} ×{" "}
                    {library[current].sizes[2].height}
                  </p>
                )}
              </>
            )}
            <small>
              Art direction only. Action labels preview future copy. Use arrows
              or swipe to browse.
            </small>
          </div>
        </div>
      </div>
    </main>
  );
}
