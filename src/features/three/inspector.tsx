"use client";

import type { Dispatch, SetStateAction } from "react";
import {
  components,
  defaultSettings,
  glassStudies,
  photograph,
  type Camera,
  type Glass,
  type MaterialPart,
  type Mode,
  type RenderStats,
  type Settings,
} from "./config";

type Props = {
  settings: Settings;
  update: Dispatch<SetStateAction<Settings>>;
  camera: Camera;
  stats: RenderStats | null;
  renderer: string;
  overlay: number;
  setOverlay: (value: number) => void;
};

function Range({
  label,
  value,
  min,
  max,
  step = 0.01,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="atelier-range">
      {label}
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.valueAsNumber)}
      />
      <span>{Number(value.toFixed(3))}</span>
    </label>
  );
}

const surfaceDefaults = {
  Glass: {
    roughness: 0.085,
    metalness: 0,
    transmission: 0.95,
    ior: 1.52,
    thickness: 0.0046,
    attenuationDistance: 0.028,
  },
  Liquid: {
    roughness: 0.22,
    metalness: 0,
    transmission: 0,
    ior: 1.36,
    thickness: 0,
    attenuationDistance: 0.1,
  },
  Cap: {
    roughness: 0.29,
    metalness: 0.95,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    attenuationDistance: 0.1,
  },
  Collar: {
    roughness: 0.23,
    metalness: 0.93,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    attenuationDistance: 0.1,
  },
  Branding: {
    roughness: 0.49,
    metalness: 0.55,
    transmission: 0,
    ior: 1.5,
    thickness: 0,
    attenuationDistance: 0.1,
  },
} satisfies Record<MaterialPart, Record<string, number>>;
const parameters = [
  ["roughness", 0, 1, 0.01],
  ["metalness", 0, 1, 0.01],
  ["transmission", 0, 1, 0.01],
  ["ior", 1, 2.333, 0.01],
  ["thickness", 0, 0.04, 0.001],
  ["attenuationDistance", 0.001, 0.1, 0.001],
] as const;

function save(settings: Settings, camera: Camera) {
  const blob = new Blob([JSON.stringify({ settings, camera }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "noctis-session.json";
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function Inspector({
  settings,
  update,
  camera,
  stats,
  renderer,
  overlay,
  setOverlay,
}: Props) {
  const set = <Key extends keyof Settings>(key: Key, value: Settings[Key]) =>
    update((current) => ({ ...current, [key]: value }));
  return (
    <section className="atelier-inspector" aria-labelledby="technical-heading">
      <p className="atelier-kicker">Phase 4.1 · Review</p>
      <h2 id="technical-heading">Technical inspection</h2>
      <div className="atelier-inspector-grid">
        <details open>
          <summary>Geometry and assembly</summary>
          <p>80 × 42 × 116 mm · 14 mm heel · Y up · metre export</p>
          <label className="atelier-select">
            Surface view
            <select
              aria-label="Surface view"
              value={settings.mode}
              onChange={(e) => set("mode", e.target.value as Mode)}
            >
              {["Materials", "Wireframe", "Clay", "Normals"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.bounds}
              onChange={(e) => set("bounds", e.target.checked)}
            />{" "}
            Bounding box
          </label>
          <label>
            <input
              type="checkbox"
              checked={settings.axes}
              onChange={(e) => set("axes", e.target.checked)}
            />{" "}
            World axes
          </label>
          <label>
            <input
              type="checkbox"
              checked={!settings.cap}
              onChange={(e) => set("cap", !e.target.checked)}
            />{" "}
            Hide cap
          </label>
          <label className="atelier-select">
            Isolate component
            <select
              aria-label="Isolate component"
              value={settings.isolation}
              onChange={(e) => set("isolation", e.target.value)}
            >
              <option value="">Complete bottle</option>
              {components.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <details>
            <summary>Model hierarchy</summary>
            <ul className="atelier-components">
              {components.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
          </details>
        </details>
        <details open>
          <summary>Materials and light</summary>
          <label className="atelier-select">
            Glass study
            <select
              aria-label="Glass study"
              value={settings.glass}
              onChange={(e) =>
                update((s) => ({
                  ...s,
                  glass: e.target.value as Glass,
                  edits: { ...s.edits, Glass: undefined },
                }))
              }
            >
              {Object.keys(glassStudies).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {(Object.keys(surfaceDefaults) as MaterialPart[]).map((part) => (
            <details key={part}>
              <summary>{part} parameters</summary>
              {(part === "Glass" || part === "Liquid"
                ? parameters
                : parameters.slice(0, 2)
              ).map(([key, min, max, step]) => {
                const glass = glassStudies[settings.glass];
                const defaults =
                  part === "Glass"
                    ? {
                        ...surfaceDefaults.Glass,
                        roughness: glass.roughness,
                        transmission: glass.transmission,
                        attenuationDistance: glass.distance,
                      }
                    : surfaceDefaults[part];
                return (
                  <Range
                    key={key}
                    label={key}
                    value={settings.edits[part]?.[key] ?? defaults[key]}
                    min={min}
                    max={max}
                    step={step}
                    onChange={(value) =>
                      update((s) => ({
                        ...s,
                        edits: {
                          ...s.edits,
                          [part]: { ...s.edits[part], [key]: value },
                        },
                      }))
                    }
                  />
                );
              })}
            </details>
          ))}
          <Range
            label="Environment"
            value={settings.intensity}
            min={0.25}
            max={2}
            onChange={(x) => set("intensity", x)}
          />
          <Range
            label="Exposure"
            value={settings.exposure}
            min={0.5}
            max={2}
            onChange={(x) => set("exposure", x)}
          />
          <Range
            label="Key light"
            value={settings.key}
            min={0}
            max={2}
            onChange={(x) => set("key", x)}
          />
          <Range
            label="Fill light"
            value={settings.fill}
            min={0}
            max={2}
            onChange={(x) => set("fill", x)}
          />
          <Range
            label="Rim light"
            value={settings.rim}
            min={0}
            max={2}
            onChange={(x) => set("rim", x)}
          />
          <Range
            label="Contact shadow"
            value={settings.shadow}
            min={0}
            max={1.35}
            onChange={(x) => set("shadow", x)}
          />
        </details>
        <details open>
          <summary>Camera and performance</summary>
          <p>
            {camera.orthographic
              ? "Orthographic"
              : "Perspective · 32° vertical FOV"}{" "}
            · Target {camera.y} mm · Zoom {camera.zoom.toFixed(2)}×
          </p>
          <p>
            Azimuth {Math.round(camera.yaw)}° · Elevation{" "}
            {Math.round(camera.pitch)}°
          </p>
          <p>{renderer || "WebGL has not been requested."}</p>
          {stats && (
            <dl className="atelier-stats">
              <div>
                <dt>Render submission</dt>
                <dd>{stats.frameMs.toFixed(1)} ms</dd>
              </div>
              <div>
                <dt>Frame interval</dt>
                <dd>
                  {stats.intervalMs
                    ? `${stats.intervalMs.toFixed(1)} ms`
                    : "On demand"}
                </dd>
              </div>
              <div>
                <dt>GPU draw timer</dt>
                <dd>
                  {stats.gpuMs === null
                    ? "Unavailable / pending"
                    : `${stats.gpuMs.toFixed(2)} ms`}
                </dd>
              </div>
              <div>
                <dt>First model frame</dt>
                <dd>{Math.round(stats.firstFrameMs)} ms</dd>
              </div>
              <div>
                <dt>Model fetch and decode</dt>
                <dd>{Math.round(stats.loadMs)} ms</dd>
              </div>
              <div>
                <dt>Draw calls</dt>
                <dd>{stats.calls}</dd>
              </div>
              <div>
                <dt>Triangles</dt>
                <dd>{stats.triangles}</dd>
              </div>
              <div>
                <dt>Geometries / textures</dt>
                <dd>
                  {stats.geometries} / {stats.textures}
                </dd>
              </div>
              <div>
                <dt>Programs</dt>
                <dd>{stats.programs}</dd>
              </div>
              <div>
                <dt>Surface / DPR</dt>
                <dd>
                  {stats.width} × {stats.height} / {stats.dpr.toFixed(2)}
                </dd>
              </div>
            </dl>
          )}
          <p>
            Frame intervals are sampled while rendering. The viewer idles
            between inputs.
          </p>
          <div className="atelier-actions">
            <button
              type="button"
              onClick={() => {
                update(defaultSettings);
                setOverlay(0);
              }}
            >
              Reset inspection
            </button>
            <button type="button" onClick={() => save(settings, camera)}>
              Export settings
            </button>
          </div>
        </details>
        <details open>
          <summary>Reference comparison</summary>
          <figure className="atelier-reference">
            {/* Approved private photograph, delivered by the asset registry. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photograph}
              alt="Approved NOCTIS front photograph"
              width={680}
              height={850}
              loading="lazy"
            />
            <figcaption>Approved frontal photograph</figcaption>
          </figure>
          <Range
            label="Photo overlay"
            min={0}
            max={1}
            value={overlay}
            onChange={setOverlay}
          />
          <p>
            Choose Front for a centered visual comparison. Photography
            perspective and crop differ from the dimensional drawing.
          </p>
          <a href="/3d-lab/media/orthographic.svg">Orthographic reference</a>
          {" · "}
          <a href="/3d-lab/media/noctis-monolith.glb" download>
            Download GLB
          </a>
        </details>
      </div>
    </section>
  );
}
