"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import {
  ACESFilmicToneMapping,
  AxesHelper,
  BoxHelper,
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshNormalMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PerspectiveCamera,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  Vector3,
  type Material,
  type WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  Component,
  memo,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { bindAssembly, type TransformReport } from "./model-motion";
import { anatomy, type Part } from "./assembly";
import {
  glassStudies,
  lighting,
  modelUrl,
  profiles,
  type Camera,
  type MaterialPart,
  type RenderStats,
  type Settings,
} from "./config";

type ViewerProps = {
  settings: Settings;
  camera: Camera;
  turn: boolean;
  inspect: boolean;
  suspended?: boolean;
  progress?: number;
  spread?: number;
  selected?: Part | null;
  hotspots?: RefObject<HTMLDivElement | null>;
  onTransforms?: (report: TransformReport) => void;
  onSlow?: () => void;
  loss?: number;
  spinReset?: number;
  onReady: (stats: RenderStats) => void;
  onFailure: (message: string) => void;
};
type Drawable = {
  root: Group;
  meshes: {
    mesh: Mesh;
    material: MeshPhysicalMaterial;
    original: MeshPhysicalMaterial;
  }[];
  loadMs: number;
  started: number;
  assembly: ReturnType<typeof bindAssembly>;
};

class RenderingBoundary extends Component<
  {
    children: ReactNode;
    onFailure: (message: string) => void;
  },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure(
      "The 3D renderer stopped. The original photograph is available.",
    );
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function dispose(root: Group) {
  const materials = new Set<Material>(),
    textures = new Set<Texture>();
  const geometry = new Set<Mesh["geometry"]>();
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    geometry.add(node.geometry);
    const material: Material[] = Array.isArray(node.material)
      ? node.material
      : [node.material];
    material.forEach((x) => materials.add(x));
  });
  materials.forEach((material) => {
    Object.values(material).forEach((value: unknown) => {
      if (value instanceof Texture) textures.add(value);
    });
    material.dispose();
  });
  geometry.forEach((shape) => shape.dispose());
  textures.forEach((texture) => texture.dispose());
}

function prepare(root: Group, started: number): Drawable {
  const meshes: Drawable["meshes"] = [];
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const material = node.material as MeshPhysicalMaterial;
    // glTF leaves basic surfaces as standard materials. Give all controls a shared physical contract.
    const editable = material.isMeshPhysicalMaterial
      ? material
      : new MeshPhysicalMaterial({
          color: material.color,
          roughness: material.roughness,
          metalness: material.metalness,
          map: material.map,
          opacity: material.opacity,
          transparent: material.transparent,
          alphaTest: material.alphaTest,
          depthWrite: material.depthWrite,
          side: material.side,
        });
    editable.name = material.name;
    if (editable !== material) material.dispose();
    node.material = editable;
    const original = editable.clone();
    meshes.push({ mesh: node, material: editable, original });
  });
  return {
    root,
    meshes,
    started,
    loadMs: performance.now() - started,
    assembly: bindAssembly(root),
  };
}

function materialPart(name: string): MaterialPart | undefined {
  if (
    name === "SmokeGlass" ||
    name === "OpticalGlass" ||
    name === "CavityGlass"
  )
    return "Glass";
  if (name === "AmberLiquid") return "Liquid";
  if (name === "BlackBrass") return "Cap";
  if (name === "GoldBrass") return "Collar";
  if (name === "FoilTransfer") return "Branding";
}

function isIn(node: Mesh, name: string) {
  for (let object: Mesh["parent"] | Mesh = node; object; object = object.parent)
    if (object.name === name) return true;
  return false;
}

function applyMaterials(
  model: Drawable,
  settings: Settings,
  clay: Material,
  normals: Material,
  selected: Part | null,
) {
  for (const { mesh, material, original } of model.meshes) {
    mesh.visible =
      (settings.cap || !isIn(mesh, "SignatureCap")) &&
      (!settings.isolation || isIn(mesh, settings.isolation));
    material.copy(original);
    const study = glassStudies[settings.glass];
    if (original.name === "SmokeGlass") {
      material.color.set(study.color);
      material.roughness = study.roughness;
      material.transmission = study.transmission;
      material.attenuationColor.set(study.tint);
      material.attenuationDistance = study.distance;
    }
    const part = materialPart(original.name);
    if (
      selected &&
      isIn(mesh, anatomy[selected].node) &&
      settings.mode === "Materials"
    ) {
      material.emissive.set("#876044");
      material.emissiveIntensity = 0.21;
    }
    if (part && settings.edits[part]) material.setValues(settings.edits[part]!);
    if (
      settings.profile === "Low" &&
      (original.name === "OpticalGlass" || original.name === "SmokeGlass")
    ) {
      material.transmission = 0;
      material.transparent = true;
      material.opacity = original.name === "OpticalGlass" ? 0.42 : 0.3;
      material.depthWrite = false;
      material.side = DoubleSide;
      mesh.renderOrder = original.name === "OpticalGlass" ? 3 : 2;
    } else {
      mesh.renderOrder = original.name === "FoilTransfer" ? 4 : 0;
    }
    if (settings.mode === "Materials" && original.name === "CavityGlass") {
      material.depthWrite = false;
      mesh.renderOrder = 1;
    }
    // Leaving the form visible in diagnostic views also exposes the true heel and neck seams.
    if (
      settings.mode !== "Materials" &&
      ["CavityGlass", "AmberLiquid", "FoilTransfer"].includes(original.name) &&
      !settings.isolation
    )
      mesh.visible = false;
    material.wireframe = settings.mode === "Wireframe";
    if (settings.mode === "Wireframe") {
      material.transmission = 0;
      material.opacity = 1;
      material.transparent = false;
      material.depthWrite = true;
      material.color.set("#dcc08e");
      material.metalness = 0.1;
      material.map = null;
    }
    mesh.material =
      settings.mode === "Clay"
        ? clay
        : settings.mode === "Normals"
          ? normals
          : material;
    material.needsUpdate = true;
  }
}

function cameraPose(camera: Camera, width: number, height: number) {
  const aspect = width / Math.max(1, height);
  const span = (camera.span / 1000 / camera.zoom) * Math.max(1, 0.86 / aspect);
  const target = new Vector3(
    (camera.x ?? 0) / 1000,
    camera.y / 1000,
    (camera.z ?? 0) / 1000,
  );
  const yaw = (camera.yaw * Math.PI) / 180,
    pitch = (camera.pitch * Math.PI) / 180;
  const fov = 32;
  const distance = span / (2 * Math.tan((fov * Math.PI) / 360));
  const next = camera.orthographic
    ? new OrthographicCamera(
        (-span * aspect) / 2,
        (span * aspect) / 2,
        span / 2,
        -span / 2,
        0.002,
        3,
      )
    : new PerspectiveCamera(fov, aspect, 0.002, 3);
  next.position
    .set(
      Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(yaw) * Math.cos(pitch),
    )
    .multiplyScalar(distance)
    .add(target);
  next.lookAt(target);
  next.updateProjectionMatrix();
  return next;
}

const groundFragment = `
  varying vec2 coord;
  uniform vec3 floorColor;
  uniform vec3 backdrop;
  uniform float shadow;
  void main() {
    vec2 p=(coord-0.5)*2.0;
    float contact=exp(-28.0*(p.x*p.x+2.6*p.y*p.y));
    float umbra=exp(-88.0*(p.x*p.x+5.0*p.y*p.y));
    float wash=exp(-4.1*dot(p,p));
    vec3 color=mix(backdrop,floorColor,wash)*(1.0-shadow*(0.29*contact+0.47*umbra));
    gl_FragColor=vec4(color,1.0);
    #include <colorspace_fragment>
  }
`;

const Stage = memo(function Stage({
  settings,
  showGround,
}: {
  settings: Settings;
  showGround: boolean;
}) {
  const preset = lighting[settings.light];
  const profile = profiles[settings.profile];
  const daylight = settings.light === "Editorial Daylight";
  return (
    <>
      <color attach="background" args={[preset.background]} />
      <Environment
        key={`${settings.light}-${settings.profile}-${settings.key}-${settings.fill}-${settings.rim}`}
        resolution={profile.environment}
        frames={1}
        environmentIntensity={settings.intensity}
      >
        <Lightformer
          form="rect"
          color={preset.key}
          intensity={(daylight ? 6 : 4.5) * settings.key}
          position={[-0.16, 0.15, 0.12]}
          target={[0, 0.057, 0]}
          scale={[0.06, 0.22, 1]}
        />
        <Lightformer
          form="rect"
          color={preset.rim}
          intensity={7.5 * settings.rim}
          position={[0.125, 0.095, -0.065]}
          target={[0, 0.06, 0]}
          scale={[0.026, 0.19, 1]}
        />
        <Lightformer
          form="rect"
          color={preset.fill}
          intensity={(daylight ? 4.2 : 2.9) * settings.fill}
          position={[0.12, 0.115, 0.18]}
          target={[0, 0.06, 0]}
          scale={[0.16, 0.22, 1]}
        />
        <Lightformer
          form="rect"
          color={preset.key}
          intensity={3.2 * settings.key}
          position={[0, 0.2, -0.02]}
          target={[0, 0, 0]}
          scale={[0.23, 0.1, 1]}
        />
        <Lightformer
          form="rect"
          color={preset.rim}
          intensity={4 * settings.rim}
          position={[0, 0.021, 0.18]}
          target={[0, 0.008, 0]}
          scale={[0.2, 0.014, 1]}
        />
      </Environment>
      <ambientLight intensity={daylight ? 1 : 0.72} />
      <directionalLight
        position={[-0.16, 0.19, 0.22]}
        color={preset.key}
        intensity={preset.energy * settings.key}
      />
      <directionalLight
        position={[0.052, 0.09, -0.23]}
        color={preset.rim}
        intensity={0.55 * settings.rim}
      />
      {showGround && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.00075, 0]}>
          <planeGeometry args={[0.56, 0.56]} />
          <shaderMaterial
            vertexShader="varying vec2 coord; void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}"
            fragmentShader={groundFragment}
            uniforms={{
              floorColor: { value: new Color(preset.floor) },
              backdrop: { value: new Color(preset.background) },
              shadow: { value: profile.shadows * settings.shadow },
            }}
          />
        </mesh>
      )}
    </>
  );
});

// The renderer and scene live outside React. Effects update them through these APIs.
function configureRenderer(renderer: WebGLRenderer, settings: Settings) {
  renderer.toneMappingExposure = settings.exposure;
  renderer.transmissionResolutionScale =
    profiles[settings.profile].transmission || 0.25;
}

function listenForShaderErrors(renderer: WebGLRenderer, listener: () => void) {
  const previous = renderer.debug.onShaderError;
  renderer.debug.onShaderError = listener;
  return () => {
    renderer.debug.onShaderError = previous;
  };
}

function Scene(props: ViewerProps) {
  const {
    settings,
    camera,
    turn,
    inspect,
    onReady,
    onFailure,
    progress = 0,
    spread = 1,
    selected = null,
    hotspots,
    onTransforms,
    onSlow,
    suspended,
    loss = 0,
    spinReset = 0,
  } = props;
  const { gl, scene, size, invalidate } = useThree();
  const [drawable, setDrawable] = useState<Drawable>();
  const faulted = useRef(false);
  const materialSet = useRef<{
    clay: MeshStandardMaterial;
    normal: MeshNormalMaterial;
  } | null>(null);
  const flags = useRef({
    angle: 0,
    frame: 0,
    reported: false,
    last: 0,
    previous: 0,
    slow: 0,
    notified: 0,
    spinReset: 0,
  });
  const cameraRef = useRef<PerspectiveCamera | OrthographicCamera | null>(null);
  const gpu = useRef<{
    api: WebGL2RenderingContext;
    query: WebGLQuery | null;
    ms: number | null;
    extension: { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number };
  } | null>(null);

  useEffect(() => {
    if (!inspect) return;
    const api = gl.getContext();
    if (!(api instanceof WebGL2RenderingContext)) return;
    const extension = api.getExtension("EXT_disjoint_timer_query_webgl2");
    if (extension) gpu.current = { api, query: null, ms: null, extension };
    return () => {
      if (gpu.current?.query) api.deleteQuery(gpu.current.query);
      gpu.current = null;
    };
  }, [gl, inspect]);

  useEffect(() => {
    const controller = new AbortController();
    let loaded: Drawable | undefined;
    const started = performance.now();
    materialSet.current = {
      clay: new MeshStandardMaterial({ color: "#b8a28d", roughness: 0.75 }),
      normal: new MeshNormalMaterial(),
    };
    const loader = new GLTFLoader().register((parser) => {
      // Embedded textures use this route's existing img-src blob permission.
      parser.textureLoader = new TextureLoader();
      return { name: "VANTERE_image_element_decoder" };
    });
    fetch(modelUrl, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("model unavailable");
        const data = await response.arrayBuffer();
        return loader.parseAsync(data, "");
      })
      .then(({ scene: root }) => {
        if (controller.signal.aborted) {
          dispose(root);
          return;
        }
        const foil = root.getObjectByName("FrontBranding");
        const cap = root.getObjectByName("SignatureCap");
        if (
          !(foil instanceof Mesh) ||
          !(foil.material instanceof MeshStandardMaterial) ||
          !foil.material.map ||
          !(cap instanceof Mesh) ||
          !(cap.material instanceof MeshStandardMaterial) ||
          !cap.material.normalMap
        ) {
          dispose(root);
          throw new Error("The original transfer texture is missing");
        }
        loaded = prepare(root, started);
        setDrawable(loaded);
      })
      .catch(() => {
        if (!controller.signal.aborted)
          onFailure(
            "The model could not load. Retry or view the original photograph.",
          );
      });
    return () => {
      controller.abort();
      if (loaded) {
        for (const item of loaded.meshes) {
          item.mesh.material = item.material;
          item.original.dispose();
        }
        dispose(loaded.root);
      }
      materialSet.current?.clay.dispose();
      materialSet.current?.normal.dispose();
      materialSet.current = null;
    };
  }, [onFailure]);

  useEffect(() => {
    const handleLost = (event: Event) => {
      event.preventDefault();
      faulted.current = true;
      onFailure(
        "Main graphics context lost. The original photograph is available.",
      );
    };
    gl.domElement.addEventListener("webglcontextlost", handleLost);
    const stopListening = listenForShaderErrors(gl, () => {
      faulted.current = true;
      onFailure(
        "A graphics shader did not compile. The original photograph is available.",
      );
    });
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", handleLost);
      stopListening();
    };
  }, [gl, onFailure]);

  useEffect(() => {
    if (drawable && materialSet.current)
      applyMaterials(
        drawable,
        settings,
        materialSet.current.clay,
        materialSet.current.normal,
        selected,
      );
    configureRenderer(gl, settings);
    invalidate();
  }, [drawable, gl, invalidate, settings, selected]);

  useEffect(() => {
    cameraRef.current = cameraPose(camera, size.width, size.height);
    invalidate();
  }, [camera, size.width, size.height, invalidate]);

  useEffect(() => {
    if (!drawable || !settings.bounds) return;
    const helper = new BoxHelper(drawable.root, 0xdeb77e);
    scene.add(helper);
    invalidate();
    return () => {
      scene.remove(helper);
      helper.dispose();
      invalidate();
    };
  }, [drawable, invalidate, scene, settings.bounds]);

  useEffect(() => {
    if (!settings.axes) return;
    const axes = new AxesHelper(selected ? 0.028 : 0.08);
    const pivot = selected
      ? drawable?.root.getObjectByName(anatomy[selected].node)
      : scene;
    pivot?.add(axes);
    invalidate();
    return () => {
      pivot?.remove(axes);
      axes.dispose();
      invalidate();
    };
  }, [scene, settings.axes, invalidate, drawable, selected]);

  useEffect(() => {
    invalidate();
  }, [
    invalidate,
    turn,
    progress,
    spread,
    selected,
    suspended,
    hotspots,
    spinReset,
  ]);

  useEffect(() => {
    if (!drawable) return;
    drawable.assembly.position(progress, spread);
    if (suspended || progress === 0 || progress === 1)
      onTransforms?.(drawable.assembly.report());
    invalidate();
  }, [drawable, progress, spread, suspended, onTransforms, invalidate]);

  useEffect(() => {
    if (loss > 0)
      gl.getContext().getExtension("WEBGL_lose_context")?.loseContext();
  }, [gl, loss]);

  useFrame((_, delta) => {
    const active = cameraRef.current;
    if (!active || faulted.current || (suspended && flags.current.reported))
      return;
    const tick = performance.now();
    if (drawable) {
      if (flags.current.spinReset !== spinReset) {
        flags.current.angle = 0;
        flags.current.spinReset = spinReset;
      }
      if (turn) {
        flags.current.angle += Math.min(0.055, delta) * 0.76;
        invalidate();
      }
      drawable.root.rotation.set(0, flags.current.angle, 0);
    }
    const timer = gpu.current;
    if (
      timer?.query &&
      timer.api.getQueryParameter(timer.query, timer.api.QUERY_RESULT_AVAILABLE)
    ) {
      const api = timer.api;
      if (!api.getParameter(timer.extension.GPU_DISJOINT_EXT)) {
        timer.ms =
          Number(api.getQueryParameter(timer.query, api.QUERY_RESULT)) / 1e6;
      }
      api.deleteQuery(timer.query);
      timer.query = null;
    }
    const query =
      timer && !timer.query && drawable ? timer.api.createQuery() : null;
    if (timer && query)
      timer.api.beginQuery(timer.extension.TIME_ELAPSED_EXT, query);
    gl.render(scene, active);
    if (drawable && hotspots?.current)
      drawable.assembly.project(
        active,
        hotspots.current,
        size.width,
        size.height,
        selected,
        progress,
      );
    if (timer && query) {
      timer.api.endQuery(timer.extension.TIME_ELAPSED_EXT);
      timer.query = query;
    }
    if (drawable && !faulted.current && (!flags.current.reported || inspect)) {
      const info = gl.info,
        now = performance.now();
      const stamp = flags.current;
      if (!stamp.reported) stamp.frame = now - drawable.started;
      if (!stamp.reported || now - stamp.last > 250) {
        onReady({
          calls: info.render.calls,
          triangles: info.render.triangles,
          geometries: info.memory.geometries,
          textures: info.memory.textures,
          programs: info.programs?.length ?? 0,
          width: gl.domElement.width,
          height: gl.domElement.height,
          dpr: gl.getPixelRatio(),
          frameMs: now - tick,
          intervalMs: turn ? delta * 1000 : 0,
          gpuMs: timer?.ms ?? null,
          loadMs: drawable.loadMs,
          firstFrameMs: stamp.frame,
        });
        onTransforms?.(drawable.assembly.report());
        stamp.last = now;
        stamp.reported = true;
      }
    }
    if (drawable && onSlow && tick - flags.current.notified > 2300) {
      const sample = flags.current;
      const gap = tick - sample.previous;
      sample.previous = tick;
      sample.slow =
        gap > 65 && gap < 1100 ? sample.slow + 1 : Math.max(0, sample.slow - 1);
      if (sample.slow >= 5) {
        sample.slow = 0;
        sample.notified = tick;
        onSlow();
      }
    }
  }, 1);

  return (
    <>
      <Stage settings={settings} showGround={camera.pitch > -19} />
      {drawable && <primitive object={drawable.root} dispose={null} />}
    </>
  );
}

export default function Viewer(props: ViewerProps) {
  const { settings, onFailure } = props;
  return (
    <RenderingBoundary onFailure={onFailure}>
      <Canvas
        frameloop="demand"
        dpr={[0.75, profiles[settings.profile].dpr]}
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: "default",
        }}
        onCreated={({ gl }: { gl: WebGLRenderer }) => {
          gl.outputColorSpace = SRGBColorSpace;
          gl.toneMapping = ACESFilmicToneMapping;
          gl.toneMappingExposure = settings.exposure;
        }}
        aria-hidden="true"
      >
        <Scene {...props} />
      </Canvas>
    </RenderingBoundary>
  );
}
