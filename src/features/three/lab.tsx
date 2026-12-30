"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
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

export function Lab({ review }: { review: boolean }) {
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
  const [visible, setVisible] = useState(true);
  const [inView, setInView] = useState(true);
  const [reduced, setReduced] = useState(true);
  const [overlay, setOverlay] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);
  const capabilities = useRef<ReturnType<typeof capability>>(null);
  const loadId = useRef(0);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const visibility = () => setVisible(!document.hidden);
    const motion = () => {
      setReduced(media.matches);
      if (media.matches) setTurn(false);
    };
    const initial = requestAnimationFrame(() => {
      motion();
      visibility();
      if (frame.current) frame.current.dataset.hydrated = "true";
    });
    document.addEventListener("visibilitychange", visibility);
    media.addEventListener("change", motion);
    const observer = new IntersectionObserver(([entry]) =>
      setInView(entry.isIntersecting),
    );
    if (frame.current) observer.observe(frame.current);
    return () => {
      cancelAnimationFrame(initial);
      observer.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      media.removeEventListener("change", motion);
    };
  }, []);

  useEffect(() => {
    if (!active || ready) return;
    const timer = window.setTimeout(() => {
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
    setReady(true);
    setStats(value);
    setStatus("3D model ready.");
  }, []);
  const onFailure = useCallback((message: string) => {
    loadId.current++;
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
    loadId.current++;
    setActive(false);
    setReady(false);
    setTurn(false);
    setFailure(false);
    setStats(null);
    setStatus("Photograph ready.");
  }

  function select(name: View) {
    setView(name);
    setCamera(cameraFor(name));
    setTurn(false);
  }

  function rotate(x: number, y: number) {
    setCamera((s) => ({
      ...s,
      yaw: s.yaw + x,
      pitch: clampPitch(s.pitch + y),
      orthographic: false,
    }));
    setTurn(false);
  }

  function key(event: KeyboardEvent<HTMLDivElement>) {
    if (!ready) return;
    const actions: Record<string, () => void> = {
      ArrowLeft: () => rotate(-12, 0),
      ArrowRight: () => rotate(12, 0),
      ArrowUp: () => rotate(0, 10),
      ArrowDown: () => rotate(0, -10),
      "+": () => setCamera((c) => ({ ...c, zoom: zoomTo(c.zoom + 0.2) })),
      "-": () => setCamera((c) => ({ ...c, zoom: zoomTo(c.zoom - 0.2) })),
      Home: () => select("Three-quarter"),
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

  return (
    <>
      <section className="atelier-layout" aria-labelledby="noctis-title">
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
            {!ready && (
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
              <button
                className="atelier-fullscreen"
                type="button"
                onPointerDown={(event) => event.stopPropagation()}
                onClick={fullscreen}
              >
                Full screen
              </button>
            )}
          </div>
          <p className="atelier-status" role="status">
            {status}
          </p>
        </div>
        <div className="atelier-copy">
          <p className="atelier-kicker">
            Les Ombres <span aria-hidden="true">·</span> The Architecture
          </p>
          <h1 id="noctis-title">NOCTIS</h1>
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
                onClick={() =>
                  setCamera((c) => ({ ...c, zoom: zoomTo(c.zoom - 0.2) }))
                }
              >
                −
              </button>
              <button
                type="button"
                disabled={!ready || camera.zoom >= maximum}
                aria-label="Zoom in"
                onClick={() =>
                  setCamera((c) => ({ ...c, zoom: zoomTo(c.zoom + 0.2) }))
                }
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
              onClick={() => setTurn(!turn)}
            >
              {turn ? "Stop turntable" : "Start turntable"}
            </button>
          </div>
        </div>
      </section>
      {review && (
        <Inspector
          settings={settings}
          update={setSettings}
          camera={camera}
          stats={stats}
          renderer={renderer}
          overlay={overlay}
          setOverlay={setOverlay}
        />
      )}
      <footer className="atelier-footer">
        VANTÈRE · Private digital product study
      </footer>
    </>
  );
}
