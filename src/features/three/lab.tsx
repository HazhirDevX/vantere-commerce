"use client";

import { usePageActive } from "./page-activity";

import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { createPortal } from "react-dom";
import {
  cameraFor,
  chooseProfile,
  defaultSettings,
  lighting,
  photograph,
  profiles,
  views,
  type Camera,
  type Lighting,
  type Profile,
  type RenderStats,
  type View,
} from "./config";
import { Inspector } from "./inspector";
import { parts } from "@/features/storefront/anatomy/data";
import {
  anatomy,
  assembledOverview,
  assemblyStages,
  cameraStudies,
  inspectionCamera,
  mixCamera,
  type Part,
} from "./assembly";
import type { TransformReport } from "./model-motion";

type ViewerComponent = typeof import("./viewer").default;

function capability() {
  const context = document
    .createElement("canvas")
    .getContext("webgl2", { failIfMajorPerformanceCaveat: false });
  if (!context) return null;
  const info = context.getExtension("WEBGL_debug_renderer_info");
  const renderer = String(
    context.getParameter(info?.UNMASKED_RENDERER_WEBGL ?? context.RENDERER),
  );
  const profile = chooseProfile(
    renderer,
    Number(context.getParameter(context.MAX_TEXTURE_SIZE)),
    navigator.hardwareConcurrency,
  );
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return { renderer, profile };
}

const minimum = 0.75,
  maximum = 2.5;
const zoomTo = (zoom: number) =>
  Math.max(minimum, Math.min(maximum, Math.round(zoom * 100) / 100));
const clampPitch = (value: number) => Math.max(-89.9, Math.min(89.9, value));

type Playable = { kill(): void; pause(): void; resume(): void };

export function Lab({
  review,
  embedded,
}: {
  review: boolean;
  embedded?: { host: HTMLDivElement; startAt: "hero" | "anatomy" };
}) {
  const [Viewer, setViewer] = useState<ViewerComponent | null>(null);
  const [settings, setSettings] = useState(defaultSettings);
  const [active, setActive] = useState(false);
  const [status, setStatus] = useState("Photograph ready.");
  const [ready, setReady] = useState(false);
  const [failure, setFailure] = useState(false);
  const [renderer, setRenderer] = useState("");
  const [view, setView] = useState<View>("Three-quarter");
  const [camera, setCamera] = useState<Camera>(() =>
    cameraFor("Three-quarter"),
  );
  const [stats, setStats] = useState<RenderStats | null>(null);
  const [turn, setTurn] = useState(false);
  const visible = usePageActive();
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(true);
  const [overlay, setOverlay] = useState(0);
  const [progress, setProgress] = useState(0);
  const [spread, setSpread] = useState(1);
  const [selected, setSelected] = useState<Part | null>(null);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [journey, setJourney] = useState(true);
  const [showAnatomy, setShowAnatomy] = useState(false);
  const [loss, setLoss] = useState(0);
  const [spinReset, setSpinReset] = useState(0);
  const pauseIntent = useRef(false);
  const [transforms, setTransforms] = useState<TransformReport>([]);
  const frame = useRef<HTMLDivElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const assemblyTween = useRef<Playable | null>(null);
  const cameraTween = useRef<Playable | null>(null);
  const assemblyIntent = useRef(0);
  const cameraIntent = useRef(0);
  const target = useRef(1);
  const adaptive = useRef(0);
  const opener = useRef<HTMLElement | null>(null);
  const fullscreenControl = useRef<HTMLButtonElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const capabilities = useRef<ReturnType<typeof capability>>(null);
  const loadId = useRef(0);
  const requested = useRef(false);
  const motionReduced = () =>
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  function cancelCamera(manual = true) {
    ++cameraIntent.current;
    cameraTween.current?.kill();
    cameraTween.current = null;
    if (manual) setJourney(false);
  }

  function cancelAssembly() {
    ++assemblyIntent.current;
    assemblyTween.current?.kill();
    assemblyTween.current = null;
    pauseIntent.current = false;
    setPlaying(false);
    setPaused(false);
  }

  useEffect(
    () => () => {
      ++loadId.current;
      ++assemblyIntent.current;
      ++cameraIntent.current;
      assemblyTween.current?.kill();
      cameraTween.current?.kill();
    },
    [],
  );

  const pausedByPage = useRef(false);

  const settleMotion = useEffectEvent(() => {
    if (!motionReduced()) return;
    const end = playing ? target.current : progress;
    cancelAssembly();
    cancelCamera();
    setProgress(end);
    setCamera(
      selected
        ? inspectionCamera(selected, end, spread)
        : end
          ? assembledOverview(end, spread)
          : cameraFor(view),
    );
  });

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => {
      setReduced(media.matches);
      if (media.matches) {
        setTurn(false);
        settleMotion();
      }
    };
    const initial = requestAnimationFrame(() => {
      motion();
      if (frame.current) frame.current.dataset.hydrated = "true";
    });
    media.addEventListener("change", motion);
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    if (frame.current) observer.observe(frame.current);
    return () => {
      cancelAnimationFrame(initial);
      observer.disconnect();
      media.removeEventListener("change", motion);
    };
  }, []);

  useEffect(() => {
    const trigger = fullscreenControl.current;
    const restore = () => {
      if (!document.fullscreenElement && trigger?.isConnected)
        trigger.focus({ preventScroll: true });
    };
    if (ready) document.addEventListener("fullscreenchange", restore);
    return () => document.removeEventListener("fullscreenchange", restore);
  }, [ready]);

  useEffect(() => {
    pausedByPage.current = !visible || !inView;
    if (pausedByPage.current) {
      assemblyTween.current?.pause();
      cameraTween.current?.pause();
    } else {
      if (!paused) assemblyTween.current?.resume();
      cameraTween.current?.resume();
    }
  }, [visible, inView, paused]);

  useEffect(() => {
    if (!active || ready) return;
    const timer = window.setTimeout(() => {
      requested.current = false;
      loadId.current++;
      setFailure(true);
      setActive(false);
      setStatus(
        "The 3D model took too long to load. The original photograph is available.",
      );
    }, 18000);
    return () => window.clearTimeout(timer);
  }, [active, ready]);

  const onReady = useCallback((value: RenderStats) => {
    if (!requested.current) return;
    setReady(true);
    setStats(value);
    setStatus("3D model ready.");
  }, []);
  const onFailure = useCallback((message: string) => {
    requested.current = false;
    loadId.current++;
    ++assemblyIntent.current;
    ++cameraIntent.current;
    assemblyTween.current?.kill();
    cameraTween.current?.kill();
    setPlaying(false);
    setPaused(false);
    setReady(false);
    setActive(false);
    setTurn(false);
    setFailure(true);
    setStatus(message);
  }, []);

  function start(preferred?: Profile) {
    try {
      const result = capabilities.current ?? capability();
      if (!result) {
        onFailure(
          "WebGL 2 is unavailable. The original photograph is available.",
        );
        return;
      }
      capabilities.current = result;
      requested.current = true;
      if (document.activeElement instanceof HTMLElement)
        opener.current = document.activeElement;
      adaptive.current = 0;
      setLoss(0);
      setRenderer(result.renderer);
      setSettings((s) => ({ ...s, profile: preferred ?? result.profile }));
      setReady(false);
      setFailure(false);
      setStats(null);
      setActive(true);
      setStatus("Loading the NOCTIS 3D model.");
      if (!Viewer) {
        const current = ++loadId.current;
        void import("./viewer").then(
          ({ default: Component }) => {
            if (loadId.current === current) setViewer(() => Component);
          },
          () => {
            if (loadId.current === current)
              onFailure(
                "The 3D engine could not load. The original photograph is available.",
              );
          },
        );
      }
    } catch {
      onFailure(
        "Graphics initialization failed. The original photograph is available.",
      );
    }
  }

  function photo() {
    requested.current = false;
    loadId.current++;
    setActive(false);
    setReady(false);
    setTurn(false);
    setFailure(false);
    setStats(null);
    cancelAssembly();
    cancelCamera(false);
    setProgress(0);
    setSelected(null);
    setShowAnatomy(false);
    setCamera(cameraFor("Three-quarter"));
    setStatus("Photograph ready.");
    requestAnimationFrame(() => opener.current?.focus({ preventScroll: true }));
  }

  function moveCamera(to: Camera, duration = 0.42) {
    cancelCamera();
    setSpinReset((value) => value + 1);
    if (motionReduced() || !duration) {
      setCamera(to);
      return;
    }
    const token = cameraIntent.current;
    void import("./motion").then(({ animateValue }) => {
      if (token !== cameraIntent.current) return;
      cameraTween.current = animateValue(
        0,
        1,
        duration,
        (value) =>
          setCamera(mixCamera(camera, to, value * value * (3 - 2 * value))),
        () => {
          cameraTween.current = null;
          setCamera(to);
        },
      );
      if (pausedByPage.current || document.hidden) cameraTween.current.pause();
    });
  }

  function directProgress(value: number, distance = spread) {
    cancelAssembly();
    cancelCamera();
    setTurn(false);
    setSpinReset((value) => value + 1);
    setSelected(null);
    setProgress(value);
    setCamera(assembledOverview(value, distance));
  }

  function animateAssembly(end: number) {
    cancelAssembly();
    cancelCamera();
    setTurn(false);
    setSpinReset((value) => value + 1);
    setSelected(null);
    target.current = end;
    if (motionReduced() || end === progress) {
      setProgress(end);
      setCamera(assembledOverview(end, spread));
      return;
    }
    const token = assemblyIntent.current;
    setPlaying(true);
    void import("./motion").then(({ animateValue }) => {
      if (token !== assemblyIntent.current) return;
      assemblyTween.current = animateValue(
        progress,
        end,
        Math.max(0.2, 2.8 * Math.abs(end - progress)) / speed,
        (value) => {
          setProgress(value);
          setCamera(assembledOverview(value, spread));
        },
        () => {
          assemblyTween.current = null;
          setPlaying(false);
          setPaused(false);
        },
      );
      if (pauseIntent.current || pausedByPage.current || document.hidden)
        assemblyTween.current.pause();
    });
  }

  function inspectPart(part: Part) {
    cancelAssembly();
    setTurn(false);
    setSelected(part);
    setShowAnatomy(true);
    const step =
      part === "Cap_Inner"
        ? 0.73
        : part === "Atomizer" || part === "Bottle_Neck"
          ? 0.84
          : 0;
    const arrangement = Math.max(progress, step);
    setProgress(arrangement);
    moveCamera(inspectionCamera(part, arrangement, spread));
  }

  function study(name: keyof typeof cameraStudies) {
    cancelAssembly();
    cancelCamera();
    setTurn(false);
    setSpinReset((value) => value + 1);
    setProgress(0);
    setSelected(null);
    if (motionReduced()) {
      setCamera(cameraFor(cameraStudies[name][0]));
      return;
    }
    const token = cameraIntent.current;
    void import("./motion").then(({ playStudy }) => {
      if (token === cameraIntent.current) {
        cameraTween.current = playStudy(
          cameraStudies[name],
          camera,
          speed,
          setCamera,
          () => {
            cameraTween.current = null;
          },
        );
        if (pausedByPage.current || document.hidden)
          cameraTween.current.pause();
      }
    });
  }

  const beginEmbedded = useEffectEvent((place: "hero" | "anatomy") => {
    setJourney(place === "hero");
    if (!active) {
      setCamera(
        place === "hero"
          ? { ...cameraFor("Three-quarter"), yaw: -12, pitch: 5, span: 173 }
          : cameraFor("Three-quarter"),
      );
      start();
    }
  });

  useEffect(() => {
    if (!embedded) return;
    let initial = requestAnimationFrame(() => beginEmbedded(embedded.startAt));
    const activate = (event: Event) => {
      cancelAnimationFrame(initial);
      const place = (event as CustomEvent<"hero" | "anatomy">).detail;
      initial = requestAnimationFrame(() => beginEmbedded(place));
    };
    document.addEventListener("noctis:explore", activate);
    return () => {
      cancelAnimationFrame(initial);
      document.removeEventListener("noctis:explore", activate);
    };
  }, [embedded]);

  const scrollCamera = useEffectEvent((value: number) => {
    if (journey && !reduced && visible && !playing && !turn) {
      setCamera(
        mixCamera(
          { ...cameraFor("Three-quarter"), yaw: -12, pitch: 5, span: 173 },
          { ...cameraFor("Three-quarter"), yaw: 29, pitch: 11, span: 130 },
          value,
        ),
      );
    }
  });

  useEffect(() => {
    if (!embedded || !ready) return;
    const hero = document.getElementById("noctis-hero-viewport");
    const anatomy = document.getElementById("noctis-anatomy-viewport");
    if (!hero || !anatomy) return;
    let closed = false;
    let trigger: ReturnType<typeof import("./motion").linkJourney> | undefined;
    void import("./motion").then(({ linkJourney }) => {
      if (closed) return;
      const update = (value: number) => {
        if (!document.fullscreenElement) {
          const destination = value > 0.58 ? anatomy : hero;
          if (embedded.host.parentElement !== destination)
            destination.append(embedded.host);
        }
        scrollCamera(value);
      };
      trigger = linkJourney(hero, anatomy, update);
      update(trigger.progress);
    });
    return () => {
      closed = true;
      trigger?.kill();
    };
  }, [embedded, ready]);

  const onSlow = useCallback(() => {
    if (adaptive.current === 0) {
      adaptive.current++;
      setSettings((s) => ({ ...s, profile: "Low" }));
      return;
    }
    onFailure(
      "This graphics device could not sustain the 3D view. The original photograph is available.",
    );
  }, [onFailure]);

  function select(name: View) {
    setView(name);
    cancelAssembly();
    setSelected(null);
    if (name === "Atomizer" || name === "Liner" || name === "Neck") {
      inspectPart(
        name === "Atomizer"
          ? "Atomizer"
          : name === "Liner"
            ? "Cap_Inner"
            : "Bottle_Neck",
      );
      return;
    }
    setProgress(0);
    moveCamera(cameraFor(name));
    setTurn(false);
  }

  function rotate(x: number, y: number) {
    cancelCamera();
    cancelAssembly();
    setCamera((s) => ({
      ...s,
      yaw: s.yaw + x,
      pitch: clampPitch(s.pitch + y),
      orthographic: false,
    }));
    setTurn(false);
  }

  function zoom(step: number) {
    cancelCamera();
    cancelAssembly();
    setTurn(false);
    setCamera((c) => ({ ...c, zoom: zoomTo(c.zoom + step) }));
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-12, 0),
      ArrowRight: () => rotate(12, 0),
      ArrowUp: () => rotate(0, 10),
      ArrowDown: () => rotate(0, -10),
      "+": () => zoom(0.2),
      "-": () => zoom(-0.2),
      Home: () => select("Three-quarter"),
      Escape: () => {
        if (!document.fullscreenElement) photo();
      },
    };
    if (Object.hasOwn(actions, event.key)) {
      event.preventDefault();
      actions[event.key]();
    }
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (!ready || !event.isPrimary || event.button !== 0) return;
    pointer.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x,
      dy = event.clientY - start.y;
    if (Math.abs(dx) + Math.abs(dy) < 1) return;
    pointer.current = { id: start.id, x: event.clientX, y: event.clientY };
    rotate(-dx * 0.43, event.pointerType === "touch" ? 0 : dy * 0.32);
  }

  function fullscreen() {
    const element = frame.current;
    if (!element || !document.fullscreenEnabled) return;
    const result = document.fullscreenElement
      ? document.exitFullscreen()
      : element.requestFullscreen();
    void result.catch(() =>
      setStatus("Full screen is unavailable in this browser."),
    );
  }

  const preview = (
    <div className="atelier-preview">
      <div
        ref={frame}
        className="atelier-stage"
        tabIndex={0}
        role="region"
        aria-label="NOCTIS bottle inspection"
        aria-describedby="atelier-instructions"
        data-render={active ? (ready ? "webgl" : "loading") : "static"}
        onKeyDown={key}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={() => {
          pointer.current = null;
        }}
        onPointerCancel={() => {
          pointer.current = null;
        }}
        onLostPointerCapture={() => {
          pointer.current = null;
        }}
      >
        {!ready && !embedded && (
          <figure className="atelier-photo">
            {/* Approved, private product photograph with intrinsic dimensions. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photograph}
              alt="NOCTIS 100 ml bottle with its stepped blackened brass cap, gold collar and clear optical heel"
              width={680}
              height={850}
              fetchPriority="high"
            />
          </figure>
        )}
        {active && Viewer && (
          <div className="atelier-canvas" data-ready={ready}>
            <Viewer
              settings={settings}
              camera={camera}
              turn={turn && !reduced && visible && inView}
              inspect={review}
              suspended={!visible || !inView}
              pageInactive={!visible}
              progress={progress}
              spread={spread}
              selected={selected}
              hotspots={showAnatomy ? markers : undefined}
              onTransforms={review ? setTransforms : undefined}
              onSlow={embedded ? onSlow : undefined}
              animatedAssembly={playing && !paused && visible && inView}
              loss={loss}
              spinReset={spinReset}
              onReady={onReady}
              onFailure={onFailure}
            />
          </div>
        )}
        {ready && overlay > 0 && review && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="atelier-overlay"
            src={photograph}
            alt=""
            style={{ opacity: overlay }}
          />
        )}
        <span className="atelier-frame-index" aria-hidden="true">
          NOCTIS / 01
        </span>
        {ready && (
          <div className="atelier-frame-actions">
            <button
              ref={fullscreenControl}
              className="atelier-fullscreen"
              type="button"
              onPointerDown={(event) => event.stopPropagation()}
              onClick={fullscreen}
            >
              Full screen
            </button>
            {embedded && (
              <button
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={photo}
              >
                Close 3D
              </button>
            )}
          </div>
        )}
        {ready && showAnatomy && (
          <div
            ref={markers}
            className="atelier-hotspots"
            role="group"
            aria-label="Model hotspots"
          >
            {parts.map((part) => (
              <button
                key={part.id}
                hidden
                type="button"
                data-part={part.id}
                aria-label={`${part.number} · Inspect ${part.name.toLowerCase()} on model`}
                aria-pressed={selected === part.id}
                onPointerDown={(event) => event.stopPropagation()}
                onClick={() => inspectPart(part.id)}
              >
                {part.number}
              </button>
            ))}
          </div>
        )}
      </div>
      <p className="atelier-status" role="status">
        {status}
      </p>
    </div>
  );

  return (
    <>
      <section className="atelier-layout" aria-labelledby="noctis-title">
        {embedded ? createPortal(preview, embedded.host) : preview}
        <div className="atelier-copy">
          <p className="atelier-kicker">
            Les Ombres <span aria-hidden="true">·</span> The Architecture
          </p>
          {embedded ? (
            <h2 id="noctis-title">Inspect NOCTIS</h2>
          ) : (
            <h1 id="noctis-title">NOCTIS</h1>
          )}
          <p className="atelier-concentration">
            Extrait de Parfum <span aria-hidden="true">/</span> 100 ml
          </p>
          <p className="atelier-lede">
            Obsidian smoke glass. A precise brass collar. The Architectural
            Monolith, rendered in three dimensions.
          </p>
          {!active ? (
            <button
              type="button"
              className="atelier-primary"
              onClick={() => start()}
            >
              {failure ? "Retry 3D" : "Explore in 3D"}
            </button>
          ) : (
            <button type="button" className="atelier-primary" onClick={photo}>
              View original photograph
            </button>
          )}
          <p id="atelier-instructions">
            Drag to rotate. Use arrow keys, + and −, or the view controls. On
            touch screens, swipe sideways to rotate.
          </p>
          <div className="atelier-controls">
            <label className="atelier-select">
              Inspection angle
              <select
                aria-label="Inspection angle"
                value={view}
                disabled={!active}
                onChange={(e) => select(e.target.value as View)}
              >
                {Object.keys(views).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="atelier-select">
              Studio lighting
              <select
                aria-label="Studio lighting"
                value={settings.light}
                disabled={!active}
                onChange={(e) =>
                  setSettings((s) => ({
                    ...s,
                    light: e.target.value as Lighting,
                  }))
                }
              >
                {Object.keys(lighting).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <label className="atelier-select">
              Render quality
              <select
                aria-label="Render quality"
                value={active ? settings.profile : "Static"}
                onChange={(e) => {
                  const key = e.target.value;
                  if (key === "Static") photo();
                  else if (active)
                    setSettings((s) => ({ ...s, profile: key as Profile }));
                  else start(key as Profile);
                }}
              >
                <option>Static</option>
                {Object.keys(profiles).map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </select>
            </label>
            <div
              className="atelier-actions"
              role="group"
              aria-label="Camera controls"
            >
              <button
                type="button"
                disabled={!ready}
                aria-label="Rotate left"
                onClick={() => rotate(-15, 0)}
              >
                ←
              </button>
              <button
                type="button"
                disabled={!ready}
                aria-label="Rotate right"
                onClick={() => rotate(15, 0)}
              >
                →
              </button>
              <button
                type="button"
                disabled={!ready || camera.zoom <= minimum}
                aria-label="Zoom out"
                onClick={() => zoom(-0.2)}
              >
                −
              </button>
              <button
                type="button"
                disabled={!ready || camera.zoom >= maximum}
                aria-label="Zoom in"
                onClick={() => zoom(0.2)}
              >
                +
              </button>
              <button
                type="button"
                disabled={!ready}
                onClick={() => select("Three-quarter")}
              >
                Reset camera
              </button>
            </div>
            <button
              type="button"
              aria-pressed={turn}
              disabled={!ready || reduced}
              onClick={() => {
                cancelAssembly();
                cancelCamera();
                setTurn(!turn);
              }}
            >
              {turn ? "Stop turntable" : "Start turntable"}
            </button>
            {ready && (
              <button
                type="button"
                aria-expanded={showAnatomy}
                aria-controls="noctis-assembly"
                onClick={() => setShowAnatomy(!showAnatomy)}
              >
                {showAnatomy ? "Hide 3D anatomy" : "Explore 3D anatomy"}
              </button>
            )}
            {ready && embedded && !reduced && !journey && (
              <button
                type="button"
                onClick={() => {
                  cancelAssembly();
                  cancelCamera(false);
                  setSelected(null);
                  setProgress(0);
                  setTurn(false);
                  setJourney(true);
                }}
              >
                Resume scroll-guided camera
              </button>
            )}
          </div>
        </div>
      </section>
      {ready && (
        <section
          id="noctis-assembly"
          className="atelier-assembly"
          hidden={!showAnatomy}
          aria-labelledby="noctis-assembly-title"
        >
          <header>
            <h2 id="noctis-assembly-title">The anatomy of NOCTIS</h2>
            <p>
              Lift the cap and examine the eight parts. The glass neck, body and
              heel stay together.
            </p>
          </header>
          <div
            className="atelier-mechanism"
            role="group"
            aria-label="Assembly controls"
          >
            <button type="button" onClick={() => animateAssembly(1)}>
              Expand
            </button>
            <button type="button" onClick={() => animateAssembly(0)}>
              Collapse
            </button>
            <button
              type="button"
              disabled={!playing}
              onClick={() => {
                pauseIntent.current = !paused;
                if (paused && !pausedByPage.current)
                  assemblyTween.current?.resume();
                else assemblyTween.current?.pause();
                setPaused(!paused);
              }}
            >
              {paused ? "Resume" : "Pause"}
            </button>
            <button
              type="button"
              disabled={!playing && progress === 0}
              onClick={() => animateAssembly(target.current === 1 ? 0 : 1)}
            >
              Reverse
            </button>
            <button
              type="button"
              onClick={() => {
                target.current = 1;
                directProgress(0);
              }}
            >
              Reset assembly
            </button>
          </div>
          <ol className="atelier-parts">
            {parts.map((part) => (
              <li key={part.id}>
                <button
                  type="button"
                  aria-pressed={selected === part.id}
                  onClick={() => inspectPart(part.id)}
                >
                  <span aria-hidden="true">{part.number}</span>
                  {part.name}
                </button>
              </li>
            ))}
          </ol>
          {selected &&
            (() => {
              const part = parts.find((item) => item.id === selected)!;
              return (
                <div className="atelier-part-copy" aria-live="polite">
                  <h3>{part.name}</h3>
                  <p>{part.material}</p>
                  <p>{part.description}</p>
                  <small>
                    {anatomy[selected].moving
                      ? "Separates in the visual study"
                      : "Inspected in place"}
                  </small>
                </div>
              );
            })()}
        </section>
      )}
      {review && (
        <>
          {ready && (
            <details className="atelier-animation-review">
              <summary>Animation review</summary>
              <div className="atelier-animation-controls">
                <label>
                  Assembly stage
                  <select
                    aria-label="Assembly stage"
                    value={
                      assemblyStages.reduce((best, stage) =>
                        Math.abs(stage[1] - progress) <
                        Math.abs(best[1] - progress)
                          ? stage
                          : best,
                      )[1]
                    }
                    onChange={(event) => {
                      setShowAnatomy(true);
                      directProgress(+event.target.value);
                    }}
                  >
                    {assemblyStages.map(([name, value]) => (
                      <option key={name} value={value}>
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Assembly progress
                  <input
                    aria-label="Assembly progress"
                    type="range"
                    min="0"
                    max="1"
                    step="0.001"
                    value={progress}
                    onChange={(event) => {
                      setShowAnatomy(true);
                      directProgress(+event.target.value);
                    }}
                  />
                </label>
                <label>
                  Separation distance
                  <input
                    aria-label="Separation distance"
                    type="range"
                    min="0.65"
                    max="1.35"
                    step="0.05"
                    value={spread}
                    onChange={(event) => {
                      const value = +event.target.value;
                      setSpread(value);
                      directProgress(progress, value);
                    }}
                  />
                </label>
                <label>
                  Playback speed
                  <select
                    aria-label="Playback speed"
                    value={speed}
                    onChange={(event) => setSpeed(+event.target.value)}
                  >
                    {[0.5, 1, 1.5, 2].map((rate) => (
                      <option key={rate} value={rate}>
                        {rate}×
                      </option>
                    ))}
                  </select>
                </label>
                <div
                  className="atelier-mechanism"
                  role="group"
                  aria-label="Camera presentation studies"
                >
                  {(
                    Object.keys(cameraStudies) as (keyof typeof cameraStudies)[]
                  ).map((name) => (
                    <button
                      type="button"
                      key={name}
                      onClick={() => study(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setLoss((value) => value + 1)}
                >
                  Test graphics context loss
                </button>
                <p>
                  Target {(camera.x ?? 0).toFixed(1)}, {camera.y.toFixed(1)},{" "}
                  {(camera.z ?? 0).toFixed(1)} mm
                </p>
              </div>
              <details>
                <summary>Original and current component transforms</summary>
                <p>Position in metres, quaternion x/y/z/w, scale x/y/z.</p>
                <dl>
                  {transforms.map((item) => (
                    <div key={item.name}>
                      <dt>{item.name}</dt>
                      <dd>
                        Original{" "}
                        <code>
                          {item.original.map((v) => v.toFixed(5)).join(" · ")}
                        </code>
                      </dd>
                      <dd>
                        Current{" "}
                        <code>
                          {item.current.map((v) => v.toFixed(5)).join(" · ")}
                        </code>
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            </details>
          )}
          <Inspector
            settings={settings}
            update={setSettings}
            camera={camera}
            stats={stats}
            renderer={renderer}
            overlay={overlay}
            setOverlay={setOverlay}
          />
        </>
      )}
      {!embedded && (
        <footer className="atelier-footer">
          VANTÈRE · Private digital product study
        </footer>
      )}
    </>
  );
}
