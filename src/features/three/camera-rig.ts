import { OrthographicCamera, PerspectiveCamera, Vector3 } from "three";
import type { Camera } from "./config";

export function createCameraRig(): Cameras {
  return {
    perspective: new PerspectiveCamera(32, 1, 0.002, 3),
    orthographic: new OrthographicCamera(-1, 1, 1, -1, 0.002, 3),
  };
}

export type Cameras = {
  perspective: PerspectiveCamera;
  orthographic: OrthographicCamera;
};

export function cameraPose(
  camera: Camera,
  width: number,
  height: number,
  rig: Cameras,
) {
  const aspect = width / Math.max(1, height);
  const span = (camera.span / 1000 / camera.zoom) * Math.max(1, 0.86 / aspect);
  const target = new Vector3(
    (camera.x ?? 0) / 1000,
    camera.y / 1000,
    (camera.z ?? 0) / 1000,
  );
  const yaw = (camera.yaw * Math.PI) / 180,
    pitch = (camera.pitch * Math.PI) / 180;
  const distance = span / (2 * Math.tan((rig.perspective.fov * Math.PI) / 360));
  const { perspective, orthographic } = rig;
  const next = camera.orthographic ? orthographic : perspective;
  if (next === orthographic) {
    orthographic.left = (-span * aspect) / 2;
    orthographic.right = (span * aspect) / 2;
    orthographic.top = span / 2;
    orthographic.bottom = -span / 2;
  } else {
    perspective.aspect = aspect;
  }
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
