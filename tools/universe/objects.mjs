import {
  BoxGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DodecahedronGeometry,
  Euler,
  IcosahedronGeometry,
  Quaternion,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { brushed, geometry } from "../noctis/geometry.mjs";

const mm = 0.001;
const vector = (point) => new Vector3(...point);
const box = (size) => new BoxGeometry(...size);
const sphere = (size) => new SphereGeometry(1, 16, 10).scale(...size);
const pivot = (point) => point.map((value) => value * mm);
const quat = (angles) =>
  new Quaternion().setFromEuler(new Euler(...angles)).toArray();

function tube(points, radius, steps = 16) {
  return new TubeGeometry(
    new CatmullRomCurve3(points.map(vector)),
    steps,
    radius,
    6,
    false,
  );
}

function combine(geometries) {
  const merged = mergeGeometries(geometries);
  for (const shape of geometries) shape.dispose();
  if (!merged) throw new Error("Object mesh could not be joined");
  return merged;
}

function faceted(shape) {
  shape.setIndex(
    Array.from(
      { length: shape.attributes.position.count },
      (_, index) => index,
    ),
  );
  return shape;
}

function irregular(shape, strength, seed) {
  const position = shape.attributes.position;
  const coordinate = new Vector3();
  const originalNormals = shape.attributes.normal.clone();
  for (let index = 0; index < position.count; index++) {
    coordinate.fromBufferAttribute(position, index);
    const variation =
      Math.sin(0.9 * coordinate.x + 1.8 * coordinate.y + seed) *
      Math.cos(1.6 * coordinate.z - coordinate.x * 1.1 + seed);
    coordinate.multiplyScalar(1 + strength * variation);
    position.setXYZ(index, ...coordinate.toArray());
  }
  shape.computeVertexNormals();
  const normals = shape.attributes.normal;
  for (let i = 0; i < normals.count; i++) {
    if (coordinate.fromBufferAttribute(normals, i).lengthSq() < 0.1)
      normals.setXYZ(
        i,
        ...coordinate.fromBufferAttribute(originalNormals, i).toArray(),
      );
  }
  return shape;
}

function material(name, hex, roughness, metallic = 0, extensions) {
  return {
    name,
    pbrMetallicRoughness: {
      baseColorFactor: [...new Color(hex).toArray(), 1],
      roughnessFactor: roughness,
      metallicFactor: metallic,
    },
    ...(extensions ? { extensions } : {}),
  };
}

export const ingredientMaterials = [
  material("BergamotOilSkin", "#8b962b", 0.6),
  material("BergamotPith", "#edeb97", 0.7),
  material("BergamotSegments", "#c4bd50", 0.28, 0, {
    KHR_materials_clearcoat: { clearcoatFactor: 0.35 },
  }),
  material("PepperWrinkles", "#312220", 0.83),
  material("PodSkin", "#a6a764", 0.73),
  material("CardamomSeams", "#677a46", 0.69),
  material("SaffronCrimson", "#a22223", 0.56),
  material("SaffronGold", "#ef711c", 0.52),
  material("RoseVelvet", "#9e2543", 0.44, 0, {
    KHR_materials_sheen: {
      sheenColorFactor: [0.38, 0.04, 0.065],
      sheenRoughnessFactor: 0.65,
    },
  }),
  material("CedarGrain", "#ad6b44", 0.63),
  material("CedarEndGrain", "#d89862", 0.66),
  material("DistortedWood", "#412b21", 0.7),
  material("DarkResin", "#261910", 0.24, 0, {
    KHR_materials_clearcoat: { clearcoatFactor: 0.64 },
  }),
  material("AmberAccord", "#e98a22", 0.14, 0, {
    KHR_materials_transmission: { transmissionFactor: 0.72 },
    KHR_materials_ior: { ior: 1.52 },
    KHR_materials_volume: {
      thicknessFactor: 0.015,
      attenuationColor: [0.97, 0.52, 0.13],
      attenuationDistance: 0.022,
    },
  }),
  material("SilkAccord", "#efe0c6", 0.34, 0, {
    KHR_materials_sheen: {
      sheenColorFactor: [0.65, 0.56, 0.38],
      sheenRoughnessFactor: 0.44,
    },
  }),
];
ingredientMaterials.at(-1).doubleSided = true;

function ribbon(length, width, fn, rows = 28, columns = 8) {
  const points = [];
  const indices = [];
  const uv = [];
  for (let row = 0; row <= rows; row++) {
    const u = row / rows;
    for (let column = 0; column <= columns; column++) {
      const v = column / columns;
      points.push(fn(u * length, (v - 0.5) * width, u, v));
      uv.push(u, 1 - v);
      if (row && column) {
        const i = row * (columns + 1) + column;
        indices.push(
          i - columns - 2,
          i - 1,
          i,
          i - columns - 2,
          i,
          i - columns - 1,
        );
      }
    }
  }
  return geometry(points, indices, uv);
}

export const ingredientNames = [
  ["bergamot", "black-pepper", "cardamom"],
  ["saffron", "rose", "cedarwood"],
  ["oud", "amber", "musk"],
];

export function ingredientScene(index) {
  const parts = [];
  const groups = ingredientNames[index];
  const groupPositions = [
    [-31, 0, 7],
    [0, 0, -8],
    [32, 0, 7],
  ];
  groups.forEach((name, i) =>
    parts.push({ name, pivot: pivot(groupPositions[i]) }),
  );
  function add(parent, name, finish, shape, position = [0, 0, 0], angles) {
    shape.scale(mm, mm, mm);
    shape.computeBoundingBox();
    parts.push({
      parent,
      name,
      material: finish,
      mesh: shape,
      pivot: pivot(position),
      rotation: angles && quat(angles),
    });
  }
  if (index === 0) {
    add(
      "bergamot",
      "Oil-pored rind",
      "BergamotOilSkin",
      irregular(sphere([12, 10.5, 11.3]), 0.047, 1).translate(-3, 0, -2),
      [0, 11, 0],
    );
    const disk = new CylinderGeometry(10, 10, 2.7, 36).rotateX(Math.PI * 0.5);
    add(
      "bergamot",
      "Thick pale cut pith",
      "BergamotPith",
      disk,
      [7, 9, 6],
      [0.37, -0.34, 0.26],
    );
    const wedges = Array.from({ length: 9 }, (_, j) => {
      const start = (2 * Math.PI * j) / 9;
      return new CylinderGeometry(
        7.8,
        7.8,
        1.55,
        5,
        1,
        false,
        start,
        0.62,
      ).rotateX(Math.PI * 0.5);
    });
    add(
      "bergamot",
      "Nine separate juicy wedges",
      "BergamotSegments",
      combine(wedges),
      [7, 9, 7.15],
      [0.37, -0.34, 0.26],
    );
    const pepper = Array.from({ length: 11 }, (_, j) =>
      irregular(
        sphere([2.8 + (j % 3) * 0.6, 2.6 + (j % 2) * 0.65, 2.9]),
        0.12,
        3 + j,
      )
        .rotateY(j * 2.1)
        .translate(
          Math.cos(j * 2.3998) * (3 + j * 0.8),
          3 + (j % 3),
          Math.sin(j * 2.3998) * (3 + j * 0.62),
        ),
    );
    add(
      "black-pepper",
      "Eleven wrinkled peppercorns",
      "PepperWrinkles",
      combine(pepper),
    );
    for (let j = 0; j < 3; j++) {
      const angles = [0, j * 0.7 - 0.65, j * 0.23 - 0.18];
      add(
        "cardamom",
        "Ribbed green cardamom pod " + (j + 1),
        "PodSkin",
        irregular(sphere([4.6, 8, 4]), 0.105, j),
        [(j - 1) * 8.2, 5, (j - 1) * 5],
        angles,
      );
      const ribs = Array.from({ length: 6 }, (_, rib) => {
        const a = (rib * Math.PI) / 3;
        return tube(
          [
            [0, -7, 0],
            [Math.cos(a) * 4, -3, Math.sin(a) * 3.6],
            [Math.cos(a) * 4.55, 2, Math.sin(a) * 3.8],
            [0, 7.65, 0],
          ],
          0.28,
        );
      });
      add(
        "cardamom",
        "Raised pod seams " + (j + 1),
        "CardamomSeams",
        combine(ribs),
        [(j - 1) * 8.2, 5, (j - 1) * 5],
        angles,
      );
    }
  }
  if (index === 1) {
    for (const [finish, offset] of [
      ["SaffronCrimson", 0],
      ["SaffronGold", 1],
    ]) {
      const strands = Array.from({ length: 12 }, (_, j) => {
        const a = j * 2.399 + offset;
        const length = 5 + (j % 5);
        return tube(
          [
            [Math.cos(a) * length, 0.4, Math.sin(a) * length],
            [Math.cos(a + 0.58) * 7, 2 + (j % 3), Math.sin(a + 0.58) * 6],
            [Math.cos(a + 1.5) * 8, 5 + (j % 4) * 1.25, Math.sin(a + 1.5) * 8],
            [Math.cos(a + 2.08) * 9, 4 + (j % 4), Math.sin(a + 2.08) * 10],
          ],
          0.18 + offset * 0.06,
        );
      });
      add("saffron", "Curled " + finish + " strands", finish, combine(strands));
    }
    const petals = Array.from({ length: 21 }, (_, j) => {
      const angle = j * 2.399;
      const size = 0.48 + j * 0.034;
      const shape = sphere([5 * size, 1.05 * size, 7.8 * size]);
      const positions = shape.attributes.position;
      for (let i = 0; i < positions.count; i++) {
        const z = positions.getZ(i),
          x = positions.getX(i);
        positions.setY(
          i,
          positions.getY(i) + (0.15 * z * z) / size - 0.07 * x * x + 0.12 * z,
        );
      }
      shape.normalizeNormals();
      return shape.translate(0, 8 - j * 0.21, 2.4 + j * 0.29).rotateY(angle);
    });
    add(
      "rose",
      "Nested curved rose petals",
      "RoseVelvet",
      combine(petals),
      [0, 2, 0],
    );
    for (let j = 0; j < 3; j++) {
      const angles = [j * 0.25 - 0.2, j * 0.67 - 0.51, j * 0.24 - 0.18];
      const placement = [(j - 1) * 6.2, 3 + j * 2.7, (j - 1) * 4.8];
      add(
        "cedarwood",
        "Split cedar chip " + (j + 1),
        "CedarGrain",
        irregular(box([6.2, 4, 21]), 0.16, j),
        placement,
        angles,
      );
      const grain = Array.from({ length: 7 }, (_, i) => {
        const x = (i - 3) * 0.65;
        return tube(
          [
            [x, 2.0, -10],
            [x + 0.34, 2.2, -4],
            [x - 0.25, 2.05, 4],
            [x + 0.46, 2.01, 10],
          ],
          0.095,
        );
      });
      add(
        "cedarwood",
        "Curved cedar growth lines " + (j + 1),
        "CedarEndGrain",
        combine(grain),
        placement,
        angles,
      );
    }
  }
  if (index === 2) {
    const wood = Array.from({ length: 5 }, (_, j) =>
      irregular(
        faceted(new DodecahedronGeometry(1, 1)).scale(2.1, 2.8, 12.6),
        0.25,
        j,
      )
        .rotateY(j * 0.31 - 0.62)
        .translate((j - 2) * 3.1, 2 + j, Math.sin(j * 2) * 3.7),
    );
    add("oud", "Dark split oud wood", "DistortedWood", combine(wood));
    const resin = Array.from({ length: 8 }, (_, j) =>
      irregular(sphere([1.25, 1, 4.7]), 0.22, j)
        .rotateY(j * 0.71)
        .translate(Math.sin(j * 1.81) * 4.7, 3 + j * 0.52, (j - 3) * 1.3),
    );
    add("oud", "Resin inlays", "DarkResin", combine(resin));
    add(
      "amber",
      "Faceted translucent amber accord",
      "AmberAccord",
      irregular(
        faceted(new IcosahedronGeometry(1, 1)).scale(11.3, 12, 8.4),
        0.2,
        8,
      ),
      [0, 12, 0],
      [0.1, 0.28, 0.33],
    );
    const silk = ribbon(36, 12, (_x, w, u) => {
      const angle = u * Math.PI * 2.4;
      const radius = 9.5 + Math.sin(angle * 0.82) * 3;
      return [
        Math.sin(angle) * radius + w * Math.cos(angle) * 0.65,
        3 + u * 16 + w * Math.sin(angle * 0.77) * 0.67,
        Math.cos(angle) * radius - w * Math.sin(angle) * 0.65,
      ];
    });
    // The loft is already in metres.
    silk.computeBoundingBox();
    parts.push({
      name: "Folded ivory silk musk accord",
      parent: "musk",
      material: "SilkAccord",
      mesh: silk,
    });
  }
  return parts;
}

export const giftMaterials = [
  material("BlackPaperOverBoard", "#282122", 0.61),
  material("GoldFoilEdging", "#b89355", 0.31, 0.76),
  material("IvorySatin", "#d1b996", 0.61, 0, {
    KHR_materials_sheen: {
      sheenColorFactor: [0.47, 0.34, 0.19],
      sheenRoughnessFactor: 0.48,
    },
  }),
  material("CardStock", "#ead8b7", 0.73),
  material("HingeBrass", "#88643b", 0.33, 0.84),
  material("SilkPullTab", "#c9a979", 0.41),
  material("TransparentBranding", "#dfb46e", 0.48, 0.44),
  material("CardInk", "#302018", 0.78),
];
for (const [name, index] of [
  ["TransparentBranding", 0],
  ["CardInk", 1],
]) {
  const entry = giftMaterials.find((item) => item.name === name);
  entry.alphaMode = "MASK";
  entry.alphaCutoff = 0.35;
  entry.pbrMetallicRoughness.baseColorTexture = { index };
}
giftMaterials.find((item) => item.name === "SilkPullTab").doubleSided = true;
giftMaterials.find(
  (item) => item.name === "BlackPaperOverBoard",
).normalTexture = { index: 2, scale: 0.26 };

// Dimensions are inferred from the campaign, scaled from the approved 100 ml bottle.
export function giftCase() {
  const parts = [
    { name: "Base" },
    { name: "PresentationHinge", pivot: pivot([-58, 43, 0]) },
    {
      name: "BottleSeat",
      parent: "Base",
      pivot: pivot([0, 22, 58]),
      rotation: quat([-Math.PI / 2, 0, 0]),
    },
  ];
  function add(parent, name, finish, shape, center, rotation) {
    shape.scale(mm, mm, mm);
    if (finish === "BlackPaperOverBoard") brushed(shape);
    shape.computeBoundingBox();
    parts.push({
      parent,
      name,
      material: finish,
      mesh: shape,
      pivot: pivot(center),
      rotation: rotation && quat(rotation),
    });
  }
  function block(parent, name, finish, size, center) {
    add(parent, name, finish, box(size), center);
  }
  function trim(
    parent,
    label,
    centerX,
    y,
    width,
    depth,
    finish,
    thickness,
    height,
  ) {
    for (const sign of [-1, 1]) {
      block(
        parent,
        label + " long " + sign,
        finish,
        [thickness, height, depth],
        [centerX + (sign * (width - thickness)) / 2, y, 0],
      );
      block(
        parent,
        label + " short " + sign,
        finish,
        [width - 2 * thickness, height, thickness],
        [centerX, y, (sign * (depth - thickness)) / 2],
      );
    }
  }
  function stamp(parent, name, finish, width, depth, center) {
    const shape = geometry(
      [
        [-width / 2, 0, -depth / 2],
        [width / 2, 0, -depth / 2],
        [width / 2, 0, depth / 2],
        [-width / 2, 0, depth / 2],
      ],
      [0, 2, 1, 0, 3, 2],
      [0, 0, 1, 0, 1, 1, 0, 1],
    );
    if (finish === "CardInk") shape.rotateZ(Math.PI);
    shape.computeBoundingBox();
    parts.push({
      parent,
      name,
      material: finish,
      mesh: shape,
      pivot: pivot(center),
    });
  }
  block(
    "Base",
    "Rigid case base",
    "BlackPaperOverBoard",
    [116, 6, 146],
    [0, 3, 0],
  );
  trim("Base", "Wrapped walls", 0, 24, 116, 146, "BlackPaperOverBoard", 3, 38);
  trim(
    "Base",
    "Inner gold rule",
    0,
    41,
    110,
    140,
    "GoldFoilEdging",
    0.85,
    0.75,
  );
  block("Base", "Ivory cradle floor", "IvorySatin", [108, 3, 138], [0, 7.5, 0]);
  for (const side of [-1, 1]) {
    block(
      "Base",
      "Ivory shoulder bolster " + side,
      "IvorySatin",
      [13, 29, 79],
      [side * 47.5, 22.5, 18],
    );
    block(
      "Base",
      "Ivory cap cradle " + side,
      "IvorySatin",
      [28.4, 29, 30],
      [side * 40, 22.5, -45],
    );
    block(
      "Base",
      "Ivory shadow rail " + side,
      "IvorySatin",
      [108, 29, 9],
      [0, 22.5, side * 64.5],
    );
  }
  const pull = ribbon(
    28,
    13,
    (length, w, u) => [w, 9 + 23 * Math.sin(u * Math.PI * 0.5), 38 + length],
    16,
  );
  pull.computeBoundingBox();
  parts.push({
    parent: "Base",
    name: "Silk lifting ribbon",
    material: "SilkPullTab",
    mesh: pull,
  });
  const lid = "PresentationHinge";
  block(
    lid,
    "Wrapped lid board",
    "BlackPaperOverBoard",
    [116, 4.5, 146],
    [58, 8.75, 0],
  );
  trim(lid, "Lid wall", 58, 3.25, 116, 146, "BlackPaperOverBoard", 3, 6.5);
  trim(lid, "Gilt lid rule", 58, 0.43, 109, 139, "GoldFoilEdging", 0.75, 0.65);
  block(lid, "Ivory lid lining", "IvorySatin", [108, 1.7, 138], [58, 5.9, 0]);
  block(
    lid,
    "Ivory presentation card",
    "CardStock",
    [70, 1, 103],
    [58, 4.5, 0],
  );
  stamp(
    lid,
    "FoilMaisonTransfer",
    "TransparentBranding",
    58,
    41,
    [58, 11.012, 0],
  );
  stamp(lid, "CardLetterpress", "CardInk", 51, 66, [58, 3.985, 0]);
  for (const sign of [-1, 1]) {
    const hinge = new CylinderGeometry(2.05, 2.05, 20, 20).rotateX(Math.PI / 2);
    add("Base", "Fixed hinge pin " + sign, "HingeBrass", hinge, [
      -58,
      43,
      sign * 43,
    ]);
    block(
      lid,
      "Moving hinge leaf " + sign,
      "HingeBrass",
      [5, 0.65, 16],
      [2.8, 1.5, sign * 43],
    );
    block(
      "Base",
      "Fixed hinge leaf " + sign,
      "HingeBrass",
      [0.7, 5, 16],
      [-57.8, 40, sign * 43],
    );
  }
  return parts;
}
