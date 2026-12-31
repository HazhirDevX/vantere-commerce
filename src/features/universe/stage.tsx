"use client";

import dynamic from "next/dynamic";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  environments,
  perspectives,
  type Diagnostics,
  type EnvironmentId,
  type ExperienceMode,
  type Quality,
  type SceneAsset,
  type SceneSettings,
} from "./data";

import { usePageActive } from "@/features/three/page-activity";

const Canvas = dynamic(() => import("./canvas"), { ssr: false });
const eventName = "vantere:graphics-owner";
const hydrated = () => true;
const server = () => false;
const subscribeReady = () => () => {};
const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (listener: () => void) => {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
};
const prefersReduced = () => window.matchMedia(motionQuery).matches;
const compactQuery = "(max-width: 680px), (pointer: coarse)";
const isCompact = () => window.matchMedia(compactQuery).matches;
function subscribeCompact(listener: () => void) {
  const media = window.matchMedia(compactQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
const limits = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, max));

type Props = {
  id?: string;
  title: string;
  action: string;
  assets: readonly SceneAsset[];
  mode: ExperienceMode;
  sceneKey: string;
  environment: EnvironmentId;
  poster: ReactNode;
  note?: string;
  review: boolean;
  metadata?: ReactNode;
  children?: ReactNode;
};

export function Stage({
  id,
  title,
  action,
  assets,
  mode,
  sceneKey,
  environment: defaultEnvironment,
  poster,
  note,
  review,
  metadata,
  children,
}: Props) {
  const uid = useId();
  const anchor = id ?? uid;
  const [active, setActive] = useState(false);
  const [visible, setVisible] = useState(true);
  const tabVisible = usePageActive();
  const [failed, setFailed] = useState("");
  const [rendered, setRendered] = useState<string>();
  const [lost, setLost] = useState(0);
  const [previousScene, setPreviousScene] = useState(sceneKey);
  if (previousScene !== sceneKey) {
    setPreviousScene(sceneKey);
    setRendered(undefined);
    setFailed("");
    setLost(0);
  }
  const [diagnostics, setDiagnostics] = useState<Diagnostics>();
  const [environment, setEnvironment] = useState<EnvironmentId>();
  const [view, setView] = useState<SceneSettings["view"]>("three-quarter");
  const compact = useSyncExternalStore(subscribeCompact, isCompact, server);
  const [selectedQuality, setQuality] = useState<Quality | "auto">("auto");
  const [automatic, setAutomatic] = useState<"low" | "static">();
  const quality =
    selectedQuality === "auto"
      ? (automatic ?? (compact ? "low" : "balanced"))
      : selectedQuality;
  const [finish, setFinish] = useState<SceneSettings["finish"]>("material");
  const [bounds, setBounds] = useState(false);
  const [axes, setAxes] = useState(false);
  const [angle, setAngle] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [orbit, setOrbit] = useState(false);
  const [progress, setProgress] = useState(0);
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const [controls, setControls] = useState<HTMLDivElement | null>(null);
  const touch = useRef<{
    x: number;
    y: number;
    id: number;
    direction?: "horizontal" | "vertical";
  }>(null);
  const latestProgress = useRef(0);
  const enabledScene = active && !failed && quality !== "static";
  const ready = enabledScene && rendered === sceneKey;
  const suspended = !visible || !tabVisible;
  const current = enabledScene && (!suspended || ready);
  const reduced = useSyncExternalStore(
    subscribeMotion,
    prefersReduced,
    hydrated,
  );
  const enabled = useSyncExternalStore(subscribeReady, hydrated, server);
  const onFailure = useCallback((message: string) => {
    setFailed(message);
    setRendered(undefined);
  }, []);
  const onReady = useCallback(
    (info: Diagnostics) => {
      setRendered(sceneKey);
      if (review) setDiagnostics(info);
    },
    [review, sceneKey],
  );
  const onQuality = useCallback((next: Quality) => {
    if (next === "static" || next === "low") setAutomatic(next);
    if (next === "static") {
      setRendered(undefined);
      setDirection(0);
      setOrbit(false);
    }
  }, []);
  const start = () => {
    document.dispatchEvent(new CustomEvent(eventName, { detail: uid }));
    setFailed("");
    setLost(0);
    if (quality === "static") {
      setAutomatic(undefined);
      setQuality("low");
    }
    setActive(true);
    setVisible(true);
  };
  function stop() {
    setActive(false);
    setRendered(undefined);
    setDirection(0);
    setOrbit(false);
  }
  function turnBy(step: number) {
    setAngle((old) => old + step);
  }
  function zoomBy(step: number) {
    setZoom((old) => limits(old + step, 0.7, 2.3));
  }
  function place(next: number) {
    latestProgress.current = next;
    setProgress(next);
  }
  function play(next: -1 | 1) {
    if (reduced) {
      place(next === 1 ? 1 : 0);
      setDirection(0);
    } else setDirection(next);
  }
  function reset() {
    setAngle(0);
    setZoom(1);
    setDirection(0);
    setOrbit(false);
    place(0);
    setView("three-quarter");
  }

  useEffect(() => {
    function changed(event: Event) {
      if ((event as CustomEvent<string>).detail !== uid) {
        setActive(false);
        setRendered(undefined);
        setDirection(0);
        setOrbit(false);
      }
    }
    document.addEventListener(eventName, changed);
    return () => document.removeEventListener(eventName, changed);
  }, [uid]);

  useEffect(() => {
    if (!controls || !active) return;
    let timer: number | undefined;
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry.isIntersecting) setVisible(true);
        else
          timer = window.setTimeout(() => {
            setVisible(false);
          }, 700);
      },
      { rootMargin: "100px" },
    );
    observer.observe(controls);
    return () => {
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [active, controls]);

  useEffect(() => {
    if (!ready || suspended || !direction) return;
    let frame = 0;
    let previous: number | undefined;
    function tick(now: number) {
      if (document.hidden) return;
      if (previous === undefined) previous = now;
      const next = reduced
        ? direction === 1
          ? 1
          : 0
        : limits(
            latestProgress.current +
              (direction * Math.min(40, now - previous)) / 2300,
            0,
            1,
          );
      previous = now;
      place(next);
      if ((direction === 1 && next === 1) || (direction === -1 && next === 0))
        setDirection(0);
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [direction, ready, reduced, suspended]);

  const surface = environment ?? defaultEnvironment;
  const status =
    failed ||
    (active
      ? quality === "static"
        ? "Graphics switched to photography. You can retry at low quality."
        : suspended
          ? "3D paused."
          : ready
            ? "Interactive 3D ready."
            : "Loading 3D."
      : "");
  const settings = {
    quality,
    angle,
    zoom,
    view,
    finish,
    bounds,
    axes,
    orbit,
    stationary: reduced,
  };
  return (
    <div
      id={anchor}
      className={"universe-stage universe-" + mode}
      data-universe={sceneKey}
      data-render={ready ? "webgl" : failed ? "fallback" : "photograph"}
      data-suspended={suspended}
      data-quality={quality}
    >
      <div
        className="universe-frame"
        ref={setControls}
        aria-label={title}
        role="group"
        onPointerDown={(event) => {
          if (!ready || event.button !== 0) return;
          touch.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
          };
        }}
        onPointerMove={(event) => {
          const pointer = touch.current;
          if (!pointer || pointer.id !== event.pointerId) return;
          const x = event.clientX - pointer.x;
          const y = event.clientY - pointer.y;
          if (!pointer.direction && Math.max(Math.abs(x), Math.abs(y)) > 6)
            pointer.direction =
              Math.abs(x) >= Math.abs(y) ? "horizontal" : "vertical";
          if (pointer.direction !== "horizontal") return;
          event.currentTarget.setPointerCapture(event.pointerId);
          pointer.x = event.clientX;
          turnBy(x * 0.008);
        }}
        onPointerUp={() => {
          touch.current = null;
        }}
        onPointerCancel={() => {
          touch.current = null;
        }}
      >
        {poster}
        {current && (
          <div
            className="universe-viewport"
            aria-hidden="true"
            data-visible={ready}
          >
            <Canvas
              assets={assets}
              sceneKey={sceneKey}
              mode={mode}
              environment={surface}
              note={note}
              settings={settings}
              progress={progress}
              lost={lost}
              suspended={suspended}
              adaptive={selectedQuality === "auto"}
              review={review}
              onQuality={onQuality}
              onReady={onReady}
              onFailure={onFailure}
            />
          </div>
        )}
      </div>
      <div className="universe-title">
        <div>
          <h3>{title}</h3>
          {mode === "bottle" && <p>100 ml · 3D study</p>}
        </div>
        <div className="universe-actions">
          {(review || active) && (
            <label className="universe-quality">
              Quality{" "}
              <select
                aria-label="Quality"
                value={selectedQuality}
                onChange={(event) => {
                  setQuality(event.target.value as Quality | "auto");
                  setAutomatic(undefined);
                  if (event.target.value === "static") stop();
                }}
              >
                <option value="auto">Auto</option>
                <option value="static">Static</option>
                <option value="low">Low</option>
                <option value="balanced">Balanced</option>
                <option value="high">High</option>
              </select>
            </label>
          )}
          <button
            type="button"
            disabled={!enabled}
            onClick={enabledScene ? stop : start}
          >
            {enabledScene
              ? "Return to photography"
              : failed || (active && quality === "static")
                ? "Retry 3D"
                : action}
          </button>
        </div>
      </div>
      {children}
      <p className="universe-status" role="status">
        {status}
      </p>
      {current && (
        <div
          className="universe-actions universe-controls"
          role="group"
          aria-label="3D view controls"
          onKeyDown={(event) => {
            const directions: Record<string, () => void> = {
              ArrowLeft: () => turnBy(-0.22),
              ArrowRight: () => turnBy(0.22),
              "+": () => zoomBy(0.12),
              "-": () => zoomBy(-0.12),
              Home: reset,
            };
            if (
              !directions[event.key] ||
              event.target instanceof HTMLInputElement ||
              event.target instanceof HTMLSelectElement
            )
              return;
            event.preventDefault();
            directions[event.key]();
          }}
        >
          <button
            type="button"
            onClick={() => turnBy(-0.27)}
            aria-label="Rotate left"
          >
            ↶
          </button>
          <button
            type="button"
            onClick={() => turnBy(0.27)}
            aria-label="Rotate right"
          >
            ↷
          </button>
          <button
            type="button"
            onClick={() => zoomBy(0.2)}
            disabled={zoom >= 2.3}
            aria-label="Zoom in"
          >
            +
          </button>
          <button
            type="button"
            onClick={() => zoomBy(-0.2)}
            disabled={zoom <= 0.7}
            aria-label="Zoom out"
          >
            −
          </button>
          <button
            type="button"
            aria-pressed={orbit && !reduced}
            disabled={reduced}
            onClick={() => setOrbit(!orbit)}
          >
            Orbit
          </button>
          <button type="button" onClick={reset}>
            Reset view
          </button>
          {mode === "gift" && (
            <>
              <button
                type="button"
                onClick={() => play(1)}
                disabled={progress === 1}
              >
                Open case
              </button>
              <button
                type="button"
                onClick={() => play(-1)}
                disabled={progress === 0}
              >
                Close case
              </button>
              <button
                type="button"
                onClick={() => setDirection(0)}
                disabled={!direction}
              >
                Pause
              </button>
              <label className="universe-progress">
                Lid opening <output>{Math.round(progress * 100)}%</output>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={Math.round(progress * 100)}
                  onChange={(event) => {
                    setDirection(0);
                    place(event.target.valueAsNumber / 100);
                  }}
                />
              </label>
            </>
          )}
        </div>
      )}
      {review && (
        <details className="universe-review" open>
          <summary>3D review controls</summary>
          <div className="universe-actions">
            <label>
              View{" "}
              <select
                aria-label="View"
                value={view}
                onChange={(event) => {
                  setView(event.target.value as SceneSettings["view"]);
                  setAngle(0);
                  setZoom(1);
                }}
              >
                {perspectives.map(({ id, label }) => (
                  <option key={id} value={id}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Environment{" "}
              <select
                aria-label="Environment"
                value={surface}
                onChange={(event) =>
                  setEnvironment(event.target.value as EnvironmentId)
                }
              >
                {environments.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Surface{" "}
              <select
                aria-label="Surface"
                value={finish}
                onChange={(event) =>
                  setFinish(event.target.value as SceneSettings["finish"])
                }
              >
                <option value="material">Materials</option>
                <option value="wireframe">Wireframe</option>
                <option value="clay">Clay</option>
                <option value="normals">Normals</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={bounds}
                onChange={(event) => setBounds(event.target.checked)}
              />{" "}
              Bounds
            </label>
            <label>
              <input
                type="checkbox"
                checked={axes}
                onChange={(event) => setAxes(event.target.checked)}
              />{" "}
              Axes
            </label>
            {ready && (
              <button type="button" onClick={() => setLost((old) => old + 1)}>
                Simulate context loss
              </button>
            )}
          </div>
          {metadata}
          {ready && diagnostics && (
            <>
              <dl
                className="universe-stats"
                data-diagnostics={JSON.stringify(diagnostics)}
              >
                <div>
                  <dt>Draw calls</dt>
                  <dd>{diagnostics.calls}</dd>
                </div>
                <div>
                  <dt>Drawn triangles</dt>
                  <dd>{diagnostics.triangles}</dd>
                </div>
                <div>
                  <dt>Resources</dt>
                  <dd>
                    {diagnostics.geometries} geometry · {diagnostics.textures}{" "}
                    textures
                  </dd>
                </div>
                <div>
                  <dt>Model load</dt>
                  <dd>{Math.round(diagnostics.ms)} ms</dd>
                </div>
                <div>
                  <dt>CPU submit</dt>
                  <dd>{diagnostics.renderMs.toFixed(2)} ms</dd>
                </div>
                <div>
                  <dt>Orbit frame rate</dt>
                  <dd>
                    {diagnostics.fps === null
                      ? "Idle"
                      : diagnostics.fps.toFixed(1) + " FPS"}
                  </dd>
                </div>
                <div>
                  <dt>Renderer</dt>
                  <dd>{diagnostics.renderer}</dd>
                </div>
                <div>
                  <dt>Drawing buffer</dt>
                  <dd>
                    {diagnostics.resolution} · DPR {diagnostics.dpr.toFixed(2)}
                  </dd>
                </div>
                <div>
                  <dt>Shader programs</dt>
                  <dd>{diagnostics.programs}</dd>
                </div>
                <div>
                  <dt>First 3D frame</dt>
                  <dd>{Math.round(diagnostics.firstFrameMs)} ms</dd>
                </div>
                <div>
                  <dt>Frame intervals (median / p95 / p99)</dt>
                  <dd>
                    {diagnostics.pacing
                      ? [
                          diagnostics.pacing.median,
                          diagnostics.pacing.p95,
                          diagnostics.pacing.p99,
                        ]
                          .map((value) => value.toFixed(1))
                          .join(" / ") + " ms"
                      : "Waiting for sustained interaction"}
                  </dd>
                </div>
                {mode === "gift" && (
                  <div>
                    <dt>Hinge angle</dt>
                    <dd>{(progress * 180).toFixed(1)}°</dd>
                  </div>
                )}
              </dl>
              <details>
                <summary>Loaded mesh hierarchy</summary>
                <ul>
                  {diagnostics.nodes.map((node, index) => (
                    <li key={index}>{node}</li>
                  ))}
                </ul>
              </details>
            </>
          )}
        </details>
      )}
    </div>
  );
}
