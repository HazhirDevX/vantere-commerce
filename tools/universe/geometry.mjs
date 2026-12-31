import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import {
  buildNoctis,
  brushed,
  geometry,
  loft,
  neckRing,
  ring,
} from "../noctis/geometry.mjs";

function bottleRing(
  profile,
  [height, width, depth, corner],
  physicalSide = true,
) {
  const halfX = width / 2;
  const halfZ = depth / 2;
  const cut = Math.min(corner, halfZ * 0.45);
  const corners = [
    [-halfX + cut, halfZ],
    [halfX - cut, halfZ],
    [halfX, halfZ - cut],
    [halfX, -halfZ + cut],
    [halfX - cut, -halfZ],
    [-halfX + cut, -halfZ],
    [-halfX, -halfZ + cut],
    [-halfX, halfZ - cut],
  ];
  return corners.flatMap(([startX, startZ], index) => {
    const [endX, endZ] = corners[(index + 1) % 8];
    const isSide = index === 2 || index === 6;
    const edgeSteps = isSide && profile.sides ? 28 : profile.round ? 6 : 3;
    const angle = (((index - 1) / 2) * Math.PI) / 2;
    return Array.from({ length: edgeSteps }, (_, step) => {
      const position = step / edgeSteps;
      let x = startX + (endX - startX) * position;
      let z = startZ + (endZ - startZ) * position;
      if (index % 2 && profile.round) {
        const quarter = angle + (position * Math.PI) / 2;
        x = Math.sign(startX) * (halfX - cut) + cut * Math.sin(quarter);
        z = Math.sign(startZ) * (halfZ - cut) + cut * Math.cos(quarter);
      }
      if (physicalSide && isSide && profile.sides) {
        const t = index === 2 ? position : 1 - position;
        const strength = Math.min(
          1,
          Math.max(0, (height - 14) / 8),
          Math.max(0, (75 - height) / 6),
        );
        const envelope = Math.sin(t * Math.PI);
        const cuts = {
          flutes: 1.9 * Math.sin(t * Math.PI * 7) ** 2,
          wave: 3.4 * Math.sin(t * Math.PI * 2 + height * 0.078) ** 2,
          channel:
            3 *
            Math.max(0, 1 - Math.abs(t - (0.23 + (height - 14) * 0.009)) * 9),
        };
        x -= Math.sign(x) * strength * envelope * cuts[profile.sides];
      }
      return [x, height, z];
    });
  });
}

function ribbedCrown() {
  const strips = Array.from({ length: 9 }, (_, index) => {
    const x = (index - 4) * 4.6;
    const span = Math.abs(index - 4);
    return loft(
      [
        ring(5.2 + span * 0.15, 1.4, 25.1, 0.35),
        ring(6.4 + span * 0.15, 2.35, 28.6, 0.44),
        ring(20.7 - span * 0.24, 2.35, 28.6, 0.44),
        ring(22.2 - span * 0.24, 1.4, 25.1, 0.35),
      ],
      { top: true, bottom: true },
    ).translate(x * 0.001, 0, 0);
  });
  const batch = mergeGeometries(strips);
  for (const strip of strips) strip.dispose();
  return brushed(batch);
}

function numeral() {
  const strokes = [
    [
      [-4.2, -1.7],
      [-2.8, 1.7],
      [-2.4, 1.7],
      [-3.9, -1.7],
    ],
    [
      [-1.3, -1.7],
      [-2.8, 1.7],
      [-2.4, 1.7],
      [-0.9, -1.7],
    ],
    [
      [0.4, -1.7],
      [0.4, 1.7],
      [0.8, 1.7],
      [0.8, -1.7],
    ],
    [
      [2.1, -1.7],
      [2.1, 1.7],
      [2.5, 1.7],
      [2.5, -1.7],
    ],
  ];
  return geometry(
    strokes.flatMap((stroke) => stroke.map(([x, z]) => [x, 22.018, z + 5.8])),
    strokes.flatMap((_, index) =>
      [0, 1, 2, 0, 2, 3].map((slot) => index * 4 + slot),
    ),
  );
}

export function buildBottle(profile) {
  const rows = [];
  function add(name, material, mesh, parent, pivot) {
    rows.push({ name, material, mesh, parent, pivot });
  }
  const inherited = new Set([
    "MetallicCollar",
    "PumpAssembly",
    "DipTube",
    "Atomizer",
    "Nozzle",
    "CrownMonogram",
    "FrontBranding",
    "HeelSignature",
  ]);
  const shoulder = bottleRing(profile, [...profile.body.at(-1)]);
  const capTop = profile.crown.at(-1)[0];
  add(
    "GlassBody",
    "SmokeGlass",
    loft([
      ...profile.body.slice(0, -1).map((row) => bottleRing(profile, row)),
      shoulder,
      neckRing(84, 11.8, shoulder),
      neckRing(84.6, 8, shoulder),
      neckRing(85.2, 7.5, shoulder),
      neckRing(88.35, 7.5, shoulder),
      neckRing(88.8, 7.1, shoulder),
      neckRing(88.8, 4.45, shoulder),
    ]),
  );
  const heel = profile.heel ?? [
    [0, 73, 36, 3.2],
    [0.8, 76.8, 38.6, 3.8],
    [3, 80, 42, 4.5],
  ];
  add(
    "OpticalHeel",
    "OpticalGlass",
    loft(
      [...heel, profile.body[0]].map((row) => bottleRing(profile, row, false)),
      { bottom: true },
    ),
  );
  const cavityBottom = bottleRing(profile, [14, 67.8, 31.4, 4], false);
  add(
    "InnerCavity",
    "CavityGlass",
    loft(
      [
        neckRing(88.8, 4.45, shoulder),
        neckRing(82, 4.45, shoulder),
        ...profile.body
          .slice(1)
          .reverse()
          .map(([y, w, d, c]) =>
            bottleRing(
              profile,
              [y - 1.4, Math.min(w - 9.2, 70.8), d - 9.2, c * 0.8],
              false,
            ),
          ),
        bottleRing(profile, [15.3, 70.8, 32.4, 4], false),
        cavityBottom,
      ],
      { top: true },
    ),
  );
  add(
    "FragranceVolume",
    "AmberLiquid",
    loft(
      [
        [14.3, 67.7, 31.1, 4],
        [15.6, 69.8, 31.8, 4],
        [61.5, 69.8, 31.8, 4],
        [62.2, 69.1, 31.2, 4],
        [62.5, 67.9, 30, 4],
      ].map((row) => bottleRing(profile, row, false)),
      { bottom: true, top: true },
    ),
  );

  const capRings = profile.crown.map(([y, w, d, c]) => ring(y, w, d, c));
  const [, capWidth, capDepth, capCorner] = profile.crown[0];
  const capRing = (y, fit = 0) =>
    ring(y, capWidth - fit, capDepth - fit, capCorner);
  const foot = [capRing(0, 1.25), capRing(0.55, 0.3), capRing(2.2, 0.18)];
  add(
    "SignatureCap",
    "BlackBrass",
    brushed(loft(capRings, { top: true })),
    undefined,
    [0, 0.089, 0],
  );
  add(
    "CapSeat",
    "BlackBrass",
    brushed(loft(foot, { bottom: true })),
    "SignatureCap",
  );
  add(
    "CapBand",
    "GoldBrass",
    loft([
      capRing(2.2, 0.18),
      capRing(2.38),
      capRing(3.66),
      capRing(3.9, 0.18),
    ]),
    "SignatureCap",
  );
  add(
    "CapTransition",
    "BlackBrass",
    brushed(loft([capRing(3.9, 0.18), capRings[0]])),
    "SignatureCap",
  );
  add(
    "RecessedLiner",
    "Liner",
    loft([
      capRing(0.85, 4.8),
      capRing(8.3, 7.5),
      ring(8.3, 19, 18, 1.1),
      ring(0.85, 19, 18, 1.1),
    ]),
    "SignatureCap",
  );
  if (profile.ribs)
    add("NineCopperRibs", "BlackBrass", ribbedCrown(), "SignatureCap");
  if (profile.sides === "flutes")
    add("RomanVII", "Engraving", numeral(), "SignatureCap");
  for (const part of buildNoctis()) {
    if (!inherited.has(part.name)) {
      part.mesh.dispose();
      continue;
    }
    if (part.name === "CrownMonogram") {
      part.mesh.translate(0, (capTop - 26.681 + 0.012) * 0.001, 0);
      part.mesh.computeBoundingBox();
    }
    rows.push(part);
  }
  return rows;
}
