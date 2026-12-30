import { readFileSync } from "node:fs";
import { Group, Object3D } from "three";
import { describe, expect, it } from "vitest";
import {
  anatomy,
  cameraStudies,
  inspectionCamera,
  mixCamera,
  separation,
} from "@/features/three/assembly";
import { cameraPose, createCameraRig } from "@/features/three/camera-rig";
import { cameraFor } from "@/features/three/config";
import { bindAssembly } from "@/features/three/model-motion";

function model() {
  const bytes = readFileSync("docs/3d/assets/noctis-monolith.glb");
  const { nodes } = JSON.parse(
    bytes.subarray(20, 20 + bytes.readUInt32LE(12)).toString(),
  ) as {
    nodes: {
      name: string;
      translation?: [number, number, number];
      rotation?: [number, number, number, number];
      scale?: [number, number, number];
      children?: number[];
    }[];
  };
  const objects = nodes.map((data) => {
    const object = new Object3D();
    object.name = data.name;
    if (data.translation) object.position.fromArray(data.translation);
    if (data.rotation) object.quaternion.fromArray(data.rotation);
    if (data.scale) object.scale.fromArray(data.scale);
    return object;
  });
  nodes.forEach((node, index) =>
    node.children?.forEach((child) => objects[index].add(objects[child])),
  );
  const root = new Group();
  root.add(objects[0]);
  return root;
}

describe("reversible NOCTIS assembly", () => {
  it("maps all eight labels to actual model objects", () => {
    const root = model();
    for (const part of Object.values(anatomy))
      expect(root.getObjectByName(part.node)).toBeDefined();
    expect(root.getObjectByName("InnerLiner")?.parent?.name).toBe(
      "SignatureCap",
    );
  });

  it("restores exact transforms across 20 interrupted cycles and keeps continuous regions fixed", () => {
    const root = model();
    const animation = bindAssembly(root);
    const initial = animation.report();
    for (let i = 0; i < 20; i++) {
      for (const progress of [0.26, 0.78, 0.39, 1, 0.51, 0])
        animation.position(progress, 0.65 + i * 0.035);
      expect(animation.report()).toEqual(initial);
    }
    animation.position(1, 1);
    expect(
      animation
        .report()
        .every(
          (part) =>
            part.current[1] > part.original[1] || part.name === "InnerLiner",
        ),
    ).toBe(true);
    for (const name of [
      "GlassNeck",
      "BottleBody",
      "OpticalHeel",
      "FragranceVolume",
    ])
      expect(root.getObjectByName(name)?.position.toArray()).toEqual([0, 0, 0]);
  });

  it("lifts along the axis before translating the cap liner and collar sideways", () => {
    expect(separation(0.26, 1).SignatureCap[1]).toBeGreaterThan(0.02);
    expect(Math.abs(separation(0.44, 1).InnerLiner[0])).toBe(0);
    expect(separation(0.74, 1).MetallicCollar[0]).toBe(0);
    expect(separation(0.74, 1).MetallicCollar[1]).toBeGreaterThan(0.021);
  });

  it("interpolates shortest yaw and targets the moved components", () => {
    const front = cameraFor("Front");
    expect(
      mixCamera({ ...front, yaw: 355 }, { ...front, yaw: 5 }, 0.5).yaw,
    ).toBe(360);
    expect(inspectionCamera("Cap_Outer", 1, 1).y).toBeGreaterThan(150);
    expect(inspectionCamera("Collar_Metal", 1, 1).x).toBeCloseTo(35);
    expect(Object.values(cameraStudies)).toHaveLength(3);
  });
  it("keeps one camera identity per projection through repeated moves and resizes", () => {
    const rig = createCameraRig();
    const start = cameraFor("Three-quarter");
    for (let i = 0; i < 20; i++) {
      expect(
        cameraPose({ ...start, yaw: i * 18 }, 1440 - i * 10, 900, rig),
      ).toBe(rig.perspective);
      expect(
        cameraPose(
          { ...cameraFor("Front"), zoom: 1 + i * 0.05 },
          1440 - i * 10,
          900,
          rig,
        ),
      ).toBe(rig.orthographic);
    }
    expect(rig.perspective.id).not.toBe(rig.orthographic.id);
  });
});
