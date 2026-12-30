import { Vector3, type Camera, type Group } from "three";
import { anatomy, separation, type Part } from "./assembly";

export function bindAssembly(root: Group) {
  const slots = Object.keys(separation(0, 1)) as (keyof ReturnType<
    typeof separation
  >)[];
  const moving = slots.map((name) => {
    const node = root.getObjectByName(name);
    if (!node) throw Error(`The NOCTIS assembly is missing ${name}`);
    return {
      name,
      node,
      position: node.position.clone(),
      rotation: node.quaternion.clone(),
      scale: node.scale.clone(),
    };
  });
  const anchors = (Object.keys(anatomy) as Part[]).map((part) => {
    const data = anatomy[part];
    return {
      part,
      node: root.getObjectByName(data.node),
      point: new Vector3(...data.point),
    };
  });
  const projected = new Vector3(),
    forward = new Vector3(),
    origin = new Vector3();

  return {
    position(progress: number, spread: number) {
      const delta = separation(progress, spread);
      for (const item of moving) {
        const { name, node, position, rotation, scale } = item;
        const [x, y, z] = delta[name];
        node.position.set(position.x + x, position.y + y, position.z + z);
        node.quaternion.copy(rotation);
        node.scale.copy(scale);
      }
    },
    report() {
      return moving.map(({ name, node, position, rotation, scale }) => ({
        name,
        original: [
          ...position.toArray(),
          ...rotation.toArray(),
          ...scale.toArray(),
        ],
        current: [
          ...node.position.toArray(),
          ...node.quaternion.toArray(),
          ...node.scale.toArray(),
        ],
      }));
    },
    project(
      camera: Camera,
      layer: HTMLElement,
      width: number,
      height: number,
      selected: Part | null,
      progress: number,
    ) {
      root.getWorldPosition(origin);
      forward.set(0, 0, 1).transformDirection(root.matrixWorld);
      const front =
        projected.copy(camera.position).sub(origin).dot(forward) > 0.025;
      const placed: [number, number][] = [];
      const order = selected
        ? [
            ...anchors.filter((a) => a.part === selected),
            ...anchors.filter((a) => a.part !== selected),
          ]
        : anchors;
      for (const anchor of order) {
        const { part, node, point } = anchor;
        const marker = layer.querySelector<HTMLButtonElement>(
          `[data-part="${part}"]`,
        );
        if (!marker) continue;
        if (
          !node ||
          !front ||
          !node.visible ||
          (progress < 0.26 &&
            (part === "Cap_Inner" ||
              part === "Atomizer" ||
              part === "Bottle_Neck"))
        ) {
          marker.hidden = true;
          continue;
        }
        node.localToWorld(projected.copy(point)).project(camera);
        const anchorX = (projected.x * 0.5 + 0.5) * width,
          y = (0.5 - projected.y * 0.5) * height;
        const offset = Math.min(100, width * 0.15);
        const left = anchorX < width / 2;
        const x = Math.min(
          width - 24,
          Math.max(24, anchorX + (left ? -offset : offset)),
        );
        marker.hidden =
          projected.z < -1 ||
          projected.z > 1 ||
          anchorX < 4 ||
          y < 26 ||
          anchorX > width - 4 ||
          y > height - 26 ||
          placed.some(([px, py]) => Math.hypot(px - x, py - y) < 48);
        if (!marker.hidden) {
          marker.style.transform = `translate(${x - 22}px,${y - 22}px)`;
          marker.style.setProperty(
            "--marker-line",
            `${Math.max(0, Math.abs(x - anchorX) - 22)}px`,
          );
          marker.dataset.edge = left ? "left" : "right";
          placed.push([x, y]);
        }
      }
    },
  };
}

export type TransformReport = ReturnType<
  ReturnType<typeof bindAssembly>["report"]
>;
