"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Component,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ACESFilmicToneMapping,
  AxesHelper,
  BoxHelper,
  Color,
  DataTexture,
  DoubleSide,
  Fog,
  Group,
  LinearFilter,
  Mesh,
  MeshNormalMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  RepeatWrapping,
  RGBAFormat,
  Texture,
  TextureLoader,
  Vector2,
  Vector3,
  type Material,
  type WebGLRendererParameters,
  type Scene as ThreeScene,
  type Side,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import {
  environments,
  type Diagnostics,
  type EnvironmentId,
  type ExperienceMode,
  type SceneAsset,
  type SceneSettings,
} from "./data";

import { downshift, framePacing, sampleSize } from "./frame-pacing";

const worldUp = new Vector3(0, 1, 0);
const noteOffset = new Vector3(0, 0.011, 0);

type Props = {
  assets: readonly SceneAsset[];
  mode: ExperienceMode;
  environment: EnvironmentId;
  settings: SceneSettings;
  note?: string;
  progress: number;
  lost: number;
  suspended: boolean;
  adaptive: boolean;
  review: boolean;
  onQuality: (quality: SceneSettings["quality"]) => void;
  sceneKey: string;
  onReady: (data: Diagnostics) => void;
  onFailure: (text: string) => void;
};

export function disposeModel(root: Group) {
  const textures = new Set<Texture>();
  const materials = new Set<Material>();
  root.traverse((mesh) => {
    if (!(mesh instanceof Mesh)) return;
    mesh.geometry.dispose();
    for (const material of Array.isArray(mesh.material)
      ? mesh.material
      : [mesh.material])
      materials.add(material);
  });
  for (const material of materials) {
    for (const value of Object.values(material))
      if (value instanceof Texture) textures.add(value);
    material.dispose();
  }
  for (const texture of textures) texture.dispose();
}

function loadModel(asset: SceneAsset, signal: AbortSignal) {
  const loader = new GLTFLoader().register((parser) => {
    parser.textureLoader = new TextureLoader();
    return { name: "VANTERE_embedded_image_texture" };
  });
  return fetch(asset.path, { signal }).then(async (response) => {
    if (!response.ok) throw new Error("Model unavailable");
    const bytes = await response.arrayBuffer();
    signal.throwIfAborted();
    const { scene: root } = await loader.parseAsync(bytes, "");
    if (signal.aborted) {
      disposeModel(root);
      signal.throwIfAborted();
    }
    root.position.x = asset.x ?? 0;
    try {
      if (asset.path.endsWith("-monolith.glb")) {
        const transfer = root.getObjectByName("FrontBranding");
        const cap = root.getObjectByName("SignatureCap");
        if (
          !(transfer instanceof Mesh) ||
          !transfer.material.map ||
          !(cap instanceof Mesh) ||
          !cap.material.normalMap
        )
          throw new Error("Missing bottle textures");
      }
      if (
        asset.path.endsWith("-presentation.glb") &&
        !(
          root.getObjectByName("FoilMaisonTransfer") as
            Mesh<never, MeshStandardMaterial> | undefined
        )?.material?.map
      )
        throw new Error("Missing gift foil");
      return root;
    } catch (error) {
      disposeModel(root);
      throw error;
    }
  });
}

// The bottle sits against pale satin here. An alpha-blended glass presentation
// avoids screen-space refraction sampling the interior walls at grazing angles.
function tuneNoctisGlass(root: Group, fittedToCase: boolean) {
  root.traverse((mesh) => {
    if (
      !(mesh instanceof Mesh) ||
      !(mesh.material instanceof MeshPhysicalMaterial)
    )
      return;
    const material = mesh.material;
    if (material.name !== "SmokeGlass" && material.name !== "OpticalGlass")
      return;
    const heel = material.name === "OpticalGlass";
    if (heel && !fittedToCase) return;
    material.color.set(heel ? "#b18260" : fittedToCase ? "#221316" : "#302023");
    material.transmission = 0;
    material.roughness = heel ? 0.13 : 0.19;
    material.clearcoat = 0.6;
    material.transparent = true;
    material.opacity = heel ? 0.44 : 0.79;
    material.depthWrite = false;
    material.side = DoubleSide;
    mesh.renderOrder = heel ? 3 : 2;
  });
}

function rendererName(renderer: WebGLRenderer) {
  const context = renderer.getContext();
  const debug = context.getExtension("WEBGL_debug_renderer_info");
  return String(
    debug
      ? context.getParameter(debug.UNMASKED_RENDERER_WEBGL)
      : context.getParameter(context.RENDERER),
  );
}

const fallback =
  "The 3D scene is unavailable. The approved photography is still available.";

class FrameBoundary extends Component<
  { onFailure: Props["onFailure"]; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure(fallback);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function textureFor(id: "stone" | "porcelain" | "water" | "velvet" | "shadow") {
  const size = 128;
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const noise = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
      const random = noise - Math.floor(noise);
      const ripple = Math.sin(
        y * 0.44 + Math.cos(x * 0.11) + Math.sin(y * 0.08 - x * 0.047) * 2.6,
      );
      const grain =
        Math.sin(x * 0.55 + y * 0.72 + random * 0.5) *
        Math.cos(y * 0.65 - x * 0.07);
      const radial = Math.max(
        0,
        1 - Math.hypot((2 * x) / size - 1, (2 * y) / size - 1),
      );
      const shades = {
        stone: 170 + Math.abs(ripple) ** 18 * 13 + 25 * grain + random * 19,
        porcelain: 230 + grain * 2 + random * 7,
        water: 116 + Math.abs(ripple) ** 9 * 54 + random * 14,
        velvet: 133 + Math.sin(y * 0.23 + x * 0.027) * 20 + random * 23,
        shadow: 255 * radial ** 1.75,
      };
      const shade = shades[id];
      pixels.set([shade, shade, shade, 255], (y * size + x) * 4);
    }
  const texture = new DataTexture(pixels, size, size, RGBAFormat);
  texture.minFilter = texture.magFilter = LinearFilter;
  if (id !== "shadow") {
    texture.wrapS = texture.wrapT = RepeatWrapping;
    texture.repeat.set(21, 21);
  }
  texture.needsUpdate = true;
  return texture;
}

function reflectWith(scene: ThreeScene, texture: Texture) {
  scene.environment = texture;
  return () => {
    scene.environment = null;
  };
}

function paintStage(scene: ThreeScene, stage: (typeof environments)[number]) {
  scene.environmentIntensity = stage.texture === "porcelain" ? 1.08 : 0.78;
  scene.background = new Color(stage.backdrop);
  scene.fog = new Fog(stage.backdrop, 0.38, 0.91);
  return () => {
    scene.background = null;
    scene.fog = null;
  };
}

function onShaderError(renderer: WebGLRenderer, handler: () => void) {
  const old = renderer.debug.onShaderError;
  renderer.debug.onShaderError = handler;
  return () => {
    renderer.debug.onShaderError = old;
  };
}

function Stage({
  id,
  mode,
  progress,
}: {
  id: EnvironmentId;
  mode: ExperienceMode;
  progress: number;
}) {
  const stage = environments.find((entry) => entry.id === id)!;
  const { gl, scene, invalidate } = useThree();
  const surface = useMemo(() => textureFor(stage.texture), [stage]);
  const shadow = useMemo(() => textureFor("shadow"), []);
  useEffect(() => {
    const env = new RoomEnvironment();
    const pmrem = new PMREMGenerator(gl);
    const reflection = pmrem.fromScene(env, 0.027, 0.05, 100);
    const clear = reflectWith(scene, reflection.texture);
    invalidate();
    env.dispose();
    pmrem.dispose();
    return () => {
      clear();
      reflection.dispose();
    };
  }, [gl, invalidate, scene]);
  useEffect(() => {
    const clear = paintStage(scene, stage);
    invalidate();
    return () => {
      clear();
      surface.dispose();
    };
  }, [invalidate, scene, stage, surface]);
  useEffect(() => () => shadow.dispose(), [shadow]);
  const centered =
    mode === "collection"
      ? [-0.102, 0, 0.102]
      : [mode === "gift" ? -0.041 * progress : 0];
  const gift = mode === "gift";
  const layers = mode === "ingredients";
  return (
    <>
      <ambientLight intensity={0.46} color={stage.fill} />
      <directionalLight
        color={stage.key}
        position={[-0.35, 0.58, 0.34]}
        intensity={2.75}
      />
      <directionalLight
        color={stage.fill}
        position={[0.4, 0.31, 0.21]}
        intensity={1.15}
      />
      <directionalLight
        color={stage.edge}
        position={[0.08, 0.24, -0.33]}
        intensity={1.8}
      />
      <mesh position={[0, -0.0014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[5, 5]} />
        <meshStandardMaterial
          color={stage.ground}
          roughness={stage.texture === "water" ? 0.37 : 0.78}
          map={surface}
        />
      </mesh>
      {centered.map((x, index) => (
        <mesh
          key={index}
          position={[x + 0.008, -0.0011, 0.012]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry
            args={[
              gift ? 0.248 + progress * 0.07 : layers ? 0.19 : 0.136,
              gift ? 0.207 : layers ? 0.115 : 0.094,
            ]}
          />
          <meshBasicMaterial
            color="#0d090c"
            alphaMap={shadow}
            opacity={0.82}
            transparent
            depthWrite={false}
          />
        </mesh>
      ))}
    </>
  );
}

const cameraTarget = new Vector3();
const viewPoints = {
  front: [0, 0.061, 0.245],
  "three-quarter": [0.132, 0.139, 0.229],
  rear: [0, 0.077, -0.246],
  cap: [0.065, 0.175, 0.108],
  branding: [0, 0.056, 0.105],
  detail: [0.084, 0.04, 0.112],
  side: [0.245, 0.071, 0.001],
  left: [-0.245, 0.071, 0.001],
  collar: [0.044, 0.106, 0.087],
  shoulder: [0.069, 0.114, 0.117],
  overhead: [0, 0.333, 0.035],
} as const;

function Scene({
  assets,
  mode,
  settings,
  note,
  progress,
  lost,
  suspended,
  adaptive,
  review,
  onQuality,
  onReady,
  onFailure,
}: Props) {
  const { gl, scene, camera, size, invalidate } = useThree();
  const [assembly, setAssembly] = useState<{
    group: Group;
    duration: number;
    started: number;
    nodes: string[];
  }>();
  const statistics = useRef({
    last: -1,
    iterations: 0,
    time: 0,
    angle: 0,
    previousFrame: 0,
    progress,
    warm: 0,
    intervals: [] as number[],
    pacing: null as ReturnType<typeof framePacing>,
    quality: settings.quality,
    slowWindows: 0,
    firstFrameMs: 0,
  });
  const failure = useRef(false);
  const motion = useRef(new Vector3());
  const renderer = useRef("");
  const effect = useRef<BoxHelper>(null);
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      controller.abort();
      onFailure(fallback);
    }, 15000);
    const started = performance.now();
    const group = new Group();
    const results = Promise.allSettled(
      assets.map((asset) => loadModel(asset, controller.signal)),
    );
    void results.then((models) => {
      window.clearTimeout(timer);
      const items = models.flatMap((item) =>
        item.status === "fulfilled" ? [item.value] : [],
      );
      if (controller.signal.aborted || items.length !== assets.length) {
        for (const item of items) disposeModel(item);
        if (!controller.signal.aborted) onFailure(fallback);
        return;
      }
      if (mode === "gift") {
        const seat = items[0].getObjectByName("BottleSeat");
        if (!seat) {
          for (const item of items) disposeModel(item);
          onFailure(fallback);
          return;
        }
        tuneNoctisGlass(items[1], true);
        seat.add(items[1]);
        group.add(items[0]);
      } else {
        items.forEach((item, index) => {
          if (assets[index].path.endsWith("/noctis-monolith.glb"))
            tuneNoctisGlass(item, false);
          group.add(item);
        });
      }
      const nodes: string[] = [];
      group.traverse((node) => {
        if (node.name) nodes.push(node.name);
      });
      setAssembly({
        group,
        nodes,
        started,
        duration: performance.now() - started,
      });
    });
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      queueMicrotask(() => disposeModel(group));
    };
  }, [assets, mode, onFailure]);

  useEffect(() => {
    renderer.current = rendererName(gl);
    if (
      /swiftshader|llvmpipe|softpipe|software rasterizer|microsoft basic render/i.test(
        renderer.current,
      )
    )
      onFailure(
        "Software graphics detected. The approved photography is available.",
      );
    function contextLost(event: Event) {
      event.preventDefault();
      failure.current = true;
      onFailure(
        "Graphics context lost. Retry 3D or continue with the approved photography.",
      );
    }
    const stopListening = onShaderError(gl, () => {
      failure.current = true;
      onFailure(fallback);
    });
    gl.domElement.addEventListener("webglcontextlost", contextLost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", contextLost);
      stopListening();
    };
  }, [gl, onFailure]);

  useEffect(() => {
    if (lost) gl.forceContextLoss();
  }, [gl, lost]);

  useEffect(() => {
    configureQuality(gl, settings.quality);
    if (!assembly) return;
    const physical = new Map<
      MeshPhysicalMaterial,
      {
        transmission: number;
        transparent: boolean;
        opacity: number;
        color: Color;
        depthWrite: boolean;
        side: Side;
      }
    >();
    assembly.group.traverse((node) => {
      if (
        !(node instanceof Mesh) ||
        !(node.material instanceof MeshPhysicalMaterial)
      )
        return;
      const material = node.material;
      if (!material.transmission || physical.has(material)) return;
      const inexpensiveGlass =
        settings.quality === "low" &&
        (material.name === "SmokeGlass" || material.name === "OpticalGlass");
      if (!inexpensiveGlass && settings.quality !== "low" && mode !== "gift")
        return;
      physical.set(material, {
        transmission: material.transmission,
        transparent: material.transparent,
        opacity: material.opacity,
        color: material.color.clone(),
        depthWrite: material.depthWrite,
        side: material.side,
      });
      if (inexpensiveGlass) {
        material.transmission = 0;
        material.transparent = true;
        const heel = material.name === "OpticalGlass";
        const frost = material.roughness >= 0.3;
        const dark =
          material.attenuationColor.r +
            material.attenuationColor.g +
            material.attenuationColor.b <
          0.58;
        if (!heel && !frost)
          material.color.lerp(material.attenuationColor, 0.7);
        material.opacity = heel ? 0.35 : frost ? 0.65 : dark ? 0.62 : 0.26;
        material.depthWrite = false;
        material.side = DoubleSide;
        material.needsUpdate = true;
      } else {
        material.transmission *= settings.quality === "low" ? 0.58 : 0.82;
      }
    });
    invalidate();
    return () => {
      for (const [material, state] of physical) {
        const recompile =
          (material.transmission === 0) !== (state.transmission === 0);
        material.setValues(state);
        if (recompile) material.needsUpdate = true;
      }
    };
  }, [assembly, gl, invalidate, mode, settings.quality]);

  useEffect(() => {
    if (!assembly) return;
    const originals = new Map<Mesh, Material>();
    const replacement =
      settings.finish === "normals"
        ? new MeshNormalMaterial()
        : new MeshStandardMaterial({
            color: settings.finish === "wireframe" ? "#e7cfa2" : "#c5ac98",
            roughness: 0.66,
            wireframe: settings.finish === "wireframe",
          });
    if (settings.finish !== "material")
      assembly.group.traverse((node) => {
        if (node instanceof Mesh) {
          originals.set(node, node.material);
          node.material = replacement;
        }
      });
    invalidate();
    return () => {
      for (const [node, original] of originals) node.material = original;
      replacement.dispose();
    };
  }, [assembly, invalidate, settings.finish]);

  useEffect(() => {
    if (!assembly) return;
    const helper = settings.bounds
      ? new BoxHelper(assembly.group, 0xddb979)
      : null;
    const axes = settings.axes ? new AxesHelper(0.06) : null;
    effect.current = helper;
    if (helper) scene.add(helper);
    if (axes) scene.add(axes);
    invalidate();
    return () => {
      effect.current = null;
      if (helper) {
        scene.remove(helper);
        helper.dispose();
      }
      if (axes) {
        scene.remove(axes);
        axes.dispose();
      }
    };
  }, [assembly, invalidate, scene, settings.axes, settings.bounds]);

  useEffect(() => {
    if (!assembly || mode !== "gift") return;
    const hinge = assembly.group.getObjectByName("PresentationHinge");
    if (hinge) hinge.rotation.z = progress * Math.PI;
  }, [assembly, mode, progress]);

  useEffect(() => {
    invalidate();
  }, [assembly, invalidate, note, progress, settings, size, suspended]);

  useEffect(() => {
    if (!suspended) return;
    const flags = statistics.current;
    flags.previousFrame = 0;
    flags.warm = 0;
    flags.intervals.length = 0;
    flags.slowWindows = 0;
  }, [suspended]);

  useFrame((_, delta) => {
    const flags = statistics.current;
    if (suspended || document.hidden || failure.current) {
      flags.previousFrame = 0;
      flags.warm = 0;
      flags.intervals.length = 0;
      flags.slowWindows = 0;
      return;
    }
    if (!assembly) return;
    if (flags.quality !== settings.quality) {
      flags.quality = settings.quality;
      flags.last = -1;
      flags.warm = 0;
      flags.previousFrame = 0;
      flags.intervals.length = 0;
      flags.pacing = null;
      flags.slowWindows = 0;
    }
    const moving = settings.orbit && !settings.stationary;
    const hingeMoving = Math.abs(progress - flags.progress) > 0.0001;
    flags.progress = progress;
    if (moving && flags.previousFrame > 0)
      flags.angle += Math.min(delta, 0.05) * 0.43;
    else if (!moving) flags.angle = 0;
    if (mode === "gift") {
      cameraTarget.set(-0.058 * progress, 0.019, 0);
      if (settings.view === "overhead") motion.current.set(0, 0.48, 0.007);
      else if (settings.view === "detail") {
        cameraTarget.set(-0.058, 0.043, 0);
        motion.current.set(0.08, 0.12, 0.08);
      } else if (settings.view === "front") motion.current.set(0, 0.24, 0.24);
      else motion.current.set(0.08, 0.34, 0.259);
    } else if (mode === "ingredients") {
      const part = note ? assembly?.group.getObjectByName(note) : null;
      cameraTarget.set(0, 0, 0);
      if (part) cameraTarget.copy(part.position);
      cameraTarget.add(noteOffset);
      motion.current.set(
        note?.length ? 0.023 : 0.016,
        note ? 0.087 : 0.128,
        note ? 0.072 : 0.126,
      );
    } else if (mode === "collection") {
      cameraTarget.set(0, 0.05, 0);
      motion.current.set(0.07, 0.185, 0.407);
    } else {
      const view = settings.view;
      cameraTarget.set(
        0,
        view === "cap"
          ? 0.101
          : view === "detail"
            ? 0.021
            : view === "branding"
              ? 0.049
              : view === "collar"
                ? 0.086
                : view === "shoulder"
                  ? 0.075
                  : 0.056,
        0,
      );
      const [x, y, z] = viewPoints[view];
      motion.current.set(x, y, z).sub(cameraTarget);
    }
    const narrow = Math.max(1, 0.95 / (size.width / Math.max(size.height, 1)));
    motion.current
      .applyAxisAngle(worldUp, settings.angle + flags.angle)
      .multiplyScalar(narrow / settings.zoom);
    camera.position.copy(cameraTarget).add(motion.current);
    camera.lookAt(cameraTarget);
    effect.current?.update();
    const begin = performance.now();
    gl.render(scene, camera);
    const now = performance.now();
    flags.iterations++;
    flags.time += now - begin;
    if (!flags.firstFrameMs) flags.firstFrameMs = now - assembly.started;

    if (moving || hingeMoving) {
      const previous = flags.previousFrame;
      flags.previousFrame = begin;
      if (previous && ++flags.warm > 8) flags.intervals.push(begin - previous);
      if (flags.intervals.length >= sampleSize) {
        flags.pacing = framePacing(flags.intervals);
        flags.intervals.length = 0;
        if (adaptive && flags.pacing) {
          const next = downshift(
            settings.quality,
            flags.pacing,
            flags.slowWindows,
          );
          flags.slowWindows = next.windows;
          if (next.quality !== settings.quality) onQuality(next.quality);
        }
      }
    } else {
      flags.previousFrame = 0;
      flags.warm = 0;
      flags.intervals.length = 0;
      flags.slowWindows = 0;
    }

    if (
      flags.last < 0 ||
      (review && (moving || hingeMoving) && now - flags.last > 800)
    ) {
      const { render, memory } = gl.info;
      const screen = gl.getDrawingBufferSize(new Vector2());
      const hinge = assembly.group.getObjectByName("PresentationHinge");
      onReady({
        calls: render.calls,
        triangles: render.triangles,
        geometries: memory.geometries,
        textures: memory.textures,
        ms: assembly.duration,
        firstFrameMs: flags.firstFrameMs,
        renderMs: flags.time / flags.iterations,
        renderer: renderer.current,
        programs: gl.info.programs?.length ?? 0,
        dpr: gl.getPixelRatio(),
        fps: moving || hingeMoving ? (flags.pacing?.fps ?? null) : null,
        pacing: flags.pacing ?? undefined,
        resolution: screen.width + " × " + screen.height,
        nodes: assembly.nodes,
        hinge: hinge ? (hinge.rotation.z * 180) / Math.PI : undefined,
      });
      flags.last = now;
      flags.iterations = 0;
      flags.time = 0;
    }
    if (moving) invalidate();
  }, 1);
  return <>{assembly && <primitive object={assembly.group} />}</>;
}

const rendererOptions: WebGLRendererParameters = {
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
};
function configureQuality(
  gl: WebGLRenderer,
  quality: SceneSettings["quality"],
) {
  gl.transmissionResolutionScale =
    quality === "high" ? 0.78 : quality === "low" ? 0.34 : 0.58;
}

export default function UniverseCanvas(props: Props) {
  const [webgl, setWebgl] = useState(false);
  const { onFailure } = props;
  useEffect(() => {
    if (webgl) return;
    const timer = window.setTimeout(() => onFailure(fallback), 6000);
    return () => window.clearTimeout(timer);
  }, [webgl, onFailure]);
  return (
    <FrameBoundary onFailure={props.onFailure}>
      <Canvas
        aria-hidden="true"
        frameloop={props.suspended ? "never" : "demand"}
        dpr={
          props.settings.quality === "high"
            ? [1, 1.6]
            : props.settings.quality === "low"
              ? [0.75, 1]
              : [1, 1.25]
        }
        gl={rendererOptions}
        camera={{ fov: 34, near: 0.003, far: 9 }}
        onCreated={({ gl }) => {
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.05;
          configureQuality(gl, props.settings.quality);
          setWebgl(true);
        }}
      >
        <Stage
          id={props.environment}
          mode={props.mode}
          progress={props.progress}
        />
        <Scene key={props.sceneKey} {...props} />
      </Canvas>
    </FrameBoundary>
  );
}
