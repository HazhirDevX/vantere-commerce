import {
  BufferAttribute,
  BufferGeometry,
  ShapeUtils,
  Vector2,
  Vector3,
} from "three";

const mm = 0.001;
const fractions = [0, 0.055, 0.5, 0.945];
const count = 8 * fractions.length;

function contour(width, depth, cutX, cutZ = cutX) {
  const x = width / 2,
    z = depth / 2;
  const a = Math.min(cutX, x * 0.45),
    b = Math.min(cutZ, z * 0.45);
  const corners = [
    [-x + a, z],
    [x - a, z],
    [x, z - b],
    [x, -z + b],
    [x - a, -z],
    [-x + a, -z],
    [-x, -z + b],
    [-x, z - b],
  ];
  return corners.flatMap(([u, v], i) => {
    const [p, q] = corners[(i + 1) % 8];
    return fractions.map((t) => [u + (p - u) * t, v + (q - v) * t]);
  });
}

const ring = (y, w, d, c, cz) =>
  contour(w, d, c, cz).map(([x, z]) => [x, y, z]);

function circle(y, radius, n = count) {
  return Array.from({ length: n }, (_, i) => {
    const angle = (3 * Math.PI) / 4 - (i * 2 * Math.PI) / n;
    return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  });
}

function neckRing(y, radius, from) {
  return from.map(([x, , z]) => {
    const factor = radius / Math.hypot(x, z);
    return [x * factor, y, z * factor];
  });
}

function geometry(vertices, indexes, uv) {
  const shape = new BufferGeometry();
  shape.setAttribute(
    "position",
    new BufferAttribute(
      Float32Array.from(vertices.flat(), (n) => n * mm),
      3,
    ),
  );
  shape.setIndex(indexes);
  if (uv)
    shape.setAttribute("uv", new BufferAttribute(Float32Array.from(uv), 2));
  shape.computeVertexNormals();
  shape.computeBoundingBox();
  return shape;
}

function loft(rings, { bottom = false, top = false } = {}) {
  const n = rings[0].length;
  const vertices = rings.flat(),
    indices = [];
  for (let layer = 0; layer < rings.length - 1; layer++) {
    for (let i = 0; i < n; i++) {
      const a = layer * n + i,
        b = layer * n + ((i + 1) % n);
      indices.push(a, b, b + n, a, b + n, a + n);
    }
  }
  // Independent cap normals preserve the polished edge without a rounded lid.
  for (const [enabled, isTop] of [
    [bottom, false],
    [top, true],
  ]) {
    if (!enabled) continue;
    const last = rings[isTop ? rings.length - 1 : 0];
    const start = vertices.length;
    vertices.push([0, last[0][1], 0], ...last);
    for (let i = 0; i < n; i++) {
      const a = start + 1 + i,
        b = start + 1 + ((i + 1) % n);
      indices.push(start, ...(isTop ? [a, b] : [b, a]));
    }
  }
  return geometry(vertices, indices);
}

function turned(profile) {
  return loft(
    profile.map(([y, r]) => circle(y, r, 48)),
    { bottom: true, top: true },
  );
}

// A skew projection gives the brushed cap tangents on every face, including
// its top and short sides. No face is parallel to both UV axes.
function brushed(shape) {
  const positions = shape.getAttribute("position");
  const normals = shape.getAttribute("normal");
  const uv = new Float32Array(positions.count * 2);
  const tangents = new Float32Array(positions.count * 4);
  const axisU = new Vector3(1, 0, 0.31),
    axisV = new Vector3(0, 1, 0.49);
  const normal = new Vector3(),
    tangent = new Vector3(),
    bitangent = new Vector3();
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      y = positions.getY(i),
      z = positions.getZ(i);
    uv[i * 2] = (x + 0.31 * z) / 0.05 + 0.5;
    uv[i * 2 + 1] = (y + 0.49 * z) / 0.042 + 0.2;
    normal.fromBufferAttribute(normals, i);
    tangent.crossVectors(axisV, normal).normalize();
    if (tangent.dot(axisU) < 0) tangent.negate();
    bitangent.crossVectors(normal, tangent);
    tangents.set(
      [tangent.x, tangent.y, tangent.z, bitangent.dot(axisV) < 0 ? -1 : 1],
      i * 4,
    );
  }
  shape.setAttribute("uv", new BufferAttribute(uv, 2));
  shape.setAttribute("tangent", new BufferAttribute(tangents, 4));
  return shape;
}

function transfer() {
  return geometry(
    [
      [-21, 34, 21.012],
      [21, 34, 21.012],
      [21, 64, 21.012],
      [-21, 64, 21.012],
    ],
    [0, 1, 2, 0, 2, 3],
    [0, 1, 1, 1, 1, 0, 0, 0],
  );
}

// The master detail drawing uses straight path segments for both original marks.
const cutV = [
  [
    [0, 0],
    [33, 0],
    [28, 5],
    [55, 69],
    [81, 5],
    [75, 0],
    [100, 0],
    [90, 7],
    [52, 96],
    [47, 96],
    [9, 7],
  ],
  [
    [39, 0],
    [54, 0],
    [62, 19],
    [54, 38],
  ],
];
const heelV = [
  [
    [0, 0],
    [166, 0],
    [200, 78],
    [232, 0],
    [400, 0],
    [400, 3],
    [235, 3],
    [200, 88],
    [162, 3],
    [0, 3],
  ],
  [
    [176, 0],
    [190, 0],
    [200, 23],
    [193, 40],
  ],
];

function mark(polygons, width, viewWidth, y, underside = false) {
  const pts = [],
    triangles = [];
  for (const outline of polygons) {
    const points = outline.map(([x, z]) => new Vector2(x, z));
    const index = pts.length;
    const centerZ = Math.max(...polygons.flat().map((p) => p[1])) * 0.5;
    pts.push(
      ...outline.map(([x, z]) => [
        ((x - viewWidth / 2) * width) / viewWidth,
        y,
        (((z - centerZ) * width) / viewWidth) * (underside ? -1 : 1),
      ]),
    );
    for (const face of ShapeUtils.triangulateShape(points, [])) {
      const [a, b, c] = face;
      const aa = pts[index + a],
        bb = pts[index + b],
        cc = pts[index + c];
      const normal =
        (bb[2] - aa[2]) * (cc[0] - aa[0]) - (bb[0] - aa[0]) * (cc[2] - aa[2]);
      triangles.push(
        index + a,
        ...(normal > 0 !== underside
          ? [index + b, index + c]
          : [index + c, index + b]),
      );
    }
  }
  return geometry(pts, triangles);
}

function crownRoof(outer) {
  const holes = cutV.map((path) =>
    path.map(([x, z]) => new Vector2((x - 50) * 0.12, (z - 48) * 0.12)),
  );
  const perimeter = outer.map(([x, , z]) => new Vector2(x, z));
  const faces = ShapeUtils.triangulateShape(perimeter, holes);
  const points = [...perimeter, ...holes.flat()].map(({ x, y }) => [x, 27, y]);
  const indices = faces.flatMap(([a, b, c]) => {
    const p = points[a],
      q = points[b],
      r = points[c];
    const y = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]);
    return y > 0 ? [a, b, c] : [a, c, b];
  });
  const grooves = holes.map((path) => {
    const winding = ShapeUtils.isClockWise(path) ? path : [...path].reverse();
    return loft(
      [27, 26.68].map((y) => winding.map(({ x, y: z }) => [x, y, z])),
    );
  });
  const plate = geometry(points, indices);
  const normals = plate.getAttribute("normal");
  for (let i = 0; i < normals.count; i++) normals.setXYZ(i, 0, 1, 0);
  return { plate, grooves };
}

export function buildNoctis() {
  const shoulder = ring(84, 55.4, 17.4, 3.0);
  const barrel = [
    ring(14, 80, 42, 4.9, 3.6),
    ring(69.6, 80, 42, 4.9, 3.6),
    ring(71, 79.8, 41.8, 4.85, 3.55),
    ring(72, 78.3, 40.3, 4.8, 3.45),
    ring(82.8, 57.7, 19.7, 3.2, 2.5),
    shoulder,
  ];
  const innerFloor = ring(14, 66.8, 28.8, 5, 3.2);
  const innerLip = neckRing(88.8, 4.45, shoulder);
  const innerLedge = ring(79.6, 48.5, 13.7, 3, 2);
  const liquid = [
    ring(14.2, 65.9, 27.9, 4.9, 3.15),
    ring(15.1, 70.25, 32.25, 4.7, 3.1),
    ring(67.5, 70.35, 32.35, 4.7, 3.1),
    ring(69.6, 68.0, 29.8, 4.6, 3),
    ring(70.04, 67.2, 29.0, 4.4, 2.9),
  ];
  const capPivot = [0, 89, 0];
  const capFoot = ring(0, 45.95, 27.95, 0.54);
  const bandStart = ring(2.2, 46.92, 28.92, 0.63);
  const bandEnd = ring(3.9, 46.92, 28.92, 0.63);
  const cap = [
    bandEnd,
    ring(4.1, 47, 29, 0.68),
    ring(22.0, 47, 29, 0.68),
    ring(22.65, 46.25, 28.25, 0.57),
    ring(23, 45.6, 27.6, 0.5),
    ring(23, 35.8, 22, 0.48),
    ring(23.5, 35.8, 22, 0.48),
    ring(26.5, 35.8, 22, 0.48),
    ring(27, 34.9, 21.1, 0.43),
  ];
  const capShell = loft(cap);
  const roof = crownRoof(cap.at(-1));
  const rows = [];
  function add(name, material, mesh, parent = null, pivot = [0, 0, 0]) {
    rows.push({
      name,
      material,
      mesh: material === "BlackBrass" ? brushed(mesh) : mesh,
      parent,
      pivot: pivot.map((x) => x * mm),
    });
  }
  add("BottleBody", "SmokeGlass", loft(barrel));
  add(
    "OpticalHeel",
    "OpticalGlass",
    loft(
      [
        ring(0, 74, 36, 3.1, 2.7),
        ring(0.65, 76.7, 38.7, 3.7, 3.1),
        ring(2, 79.4, 41.4, 4.7, 3.5),
        ring(3.1, 80, 42, 4.9, 3.6),
        barrel[0],
      ],
      { bottom: true },
    ),
  );
  add(
    "GlassNeck",
    "SmokeGlass",
    loft([
      shoulder,
      neckRing(84, 11.8, shoulder),
      neckRing(84.5, 8.1, shoulder),
      neckRing(85.2, 7.5, shoulder),
      neckRing(88.35, 7.5, shoulder),
      neckRing(88.8, 7.1, shoulder),
      innerLip,
    ]),
  );
  add(
    "InnerCavity",
    "CavityGlass",
    loft(
      [
        innerLip,
        neckRing(82, 4.45, shoulder),
        innerLedge,
        ring(68.2, 71, 33, 4.8, 3.2),
        ring(16, 71, 33, 4.8, 3.2),
        innerFloor,
      ],
      { top: true },
    ),
  );
  add(
    "MetallicCollar",
    "GoldBrass",
    loft([
      circle(84, 11.45, 48),
      circle(84.42, 12, 48),
      circle(88.54, 12, 48),
      circle(89, 11.46, 48),
      circle(89, 7.95, 48),
      circle(84, 7.95, 48),
      circle(84, 11.45, 48),
    ]),
  );
  add(
    "PumpAssembly",
    "PumpMetal",
    turned([
      [85, 4],
      [91.4, 4],
      [91.7, 4.9],
      [94, 4.9],
    ]),
  );
  add(
    "DipTube",
    "Tube",
    turned([
      [18, 0.55],
      [18.3, 0.65],
      [84.9, 0.65],
      [85, 0.55],
    ]),
    "PumpAssembly",
  );
  add(
    "Atomizer",
    "GoldBrass",
    turned([
      [89, 7.36],
      [89.5, 8],
      [102.4, 8],
      [103, 7.35],
    ]),
  );
  const nozzle = turned([
    [-0.45, 1.43],
    [0.25, 1.43],
    [0.43, 1.27],
  ]);
  nozzle.rotateX(Math.PI / 2);
  nozzle.translate(0, 0.097, 0.0079);
  add("Nozzle", "Engraving", nozzle, "Atomizer");
  add("SignatureCap", "BlackBrass", capShell, null, capPivot);
  add("CrownFace", "BlackBrass", roof.plate, "SignatureCap");
  roof.grooves.forEach((groove, index) =>
    add("CrownCutWall" + (index + 1), "BlackBrass", groove, "SignatureCap"),
  );
  add(
    "CapUnderside",
    "BlackBrass",
    loft(
      [
        ring(24.25, 41.5, 23.5, 0.65),
        ring(22, 43.5, 25.1, 0.68),
        ring(0.5, 43.5, 25.1, 0.68),
        ring(0, 44.25, 25.9, 0.69),
        capFoot,
        ring(0.55, 46.9, 28.9, 0.63),
        ring(1.6, 47, 29, 0.68),
        bandStart,
      ],
      { bottom: true },
    ),
    "SignatureCap",
  );
  add(
    "CapBand",
    "GoldBrass",
    loft([
      bandStart,
      ring(2.4, 47, 29, 0.65),
      ring(3.7, 47, 29, 0.65),
      bandEnd,
    ]),
    "SignatureCap",
  );
  add(
    "InnerLiner",
    "Liner",
    loft([
      ring(0.75, 43.1, 24.7, 0.9),
      ring(8.9, 43.1, 24.7, 0.9),
      ring(9.7, 42.4, 24.1, 0.8),
      ring(9.7, 18, 18, 0.9),
      ring(0.75, 18, 18, 0.9),
      ring(0.75, 43.1, 24.7, 0.9),
    ]),
    "SignatureCap",
  );
  add(
    "CrownMonogram",
    "Engraving",
    mark(cutV, 12, 100, 26.681),
    "SignatureCap",
  );
  add("FragranceVolume", "AmberLiquid", loft(liquid, { bottom: true }));
  add(
    "LiquidSurface",
    "AmberLiquid",
    loft([liquid.at(-1), ring(69.91, 64.8, 26.8, 4.2, 2.7)], { top: true }),
  );
  add("FrontBranding", "FoilTransfer", transfer());
  add("HeelSignature", "HeelGold", mark(heelV, 26, 400, 0.012, true));
  return rows;
}

export { brushed, geometry, loft, neckRing, ring };
