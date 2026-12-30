import { Color } from "three";

const color = (value) => new Color(value).toArray();
const volume = (
  transmission,
  ior,
  thickness,
  attenuationColor,
  attenuationDistance,
) => ({
  KHR_materials_transmission: { transmissionFactor: transmission },
  KHR_materials_ior: { ior },
  KHR_materials_volume: {
    thicknessFactor: thickness,
    attenuationColor: color(attenuationColor),
    attenuationDistance,
  },
});

function make(name, base, roughness, metalness = 0, extensions, extra = {}) {
  return {
    name,
    pbrMetallicRoughness: {
      baseColorFactor: [...color(base), 1],
      roughnessFactor: roughness,
      metallicFactor: metalness,
    },
    ...(extensions ? { extensions } : {}),
    ...extra,
  };
}

export const materials = [
  make(
    "SmokeGlass",
    "#d4b3a0",
    0.11,
    0,
    volume(0.94, 1.52, 0.0046, "#70544a", 0.024),
  ),
  make(
    "OpticalGlass",
    "#f9eee0",
    0.072,
    0,
    volume(0.95, 1.52, 0.007, "#f5dec3", 0.073),
  ),
  make("CavityGlass", "#fff3dc", 0.18, 0, undefined, {
    alphaMode: "BLEND",
    pbrMetallicRoughness: {
      baseColorFactor: [1, 0.89, 0.74, 0.06],
      roughnessFactor: 0.18,
      metallicFactor: 0,
    },
  }),
  make("AmberLiquid", "#511e08", 0.26, 0, {
    KHR_materials_ior: { ior: 1.36 },
    KHR_materials_clearcoat: {
      clearcoatFactor: 0.8,
      clearcoatRoughnessFactor: 0.07,
    },
  }),
  make("BlackBrass", "#55514d", 0.33, 0.76, {
    KHR_materials_anisotropy: {
      anisotropyStrength: 0.58,
      anisotropyRotation: Math.PI / 2,
    },
    KHR_materials_clearcoat: {
      clearcoatFactor: 0.22,
      clearcoatRoughnessFactor: 0.18,
    },
  }),
  make("GoldBrass", "#c99a59", 0.23, 0.93),
  make("PumpMetal", "#b8a396", 0.29, 0.88),
  make("Liner", "#272322", 0.57, 0.14),
  make("Engraving", "#8c7862", 0.48, 0.78),
  make("HeelGold", "#a48158", 0.3, 0.81),
  make("Tube", "#bfa68c", 0.42, 0),
  make("FoilTransfer", "#edca8f", 0.49, 0.55, undefined, {
    alphaMode: "MASK",
    alphaCutoff: 0.34,
  }),
];
materials.at(-1).pbrMetallicRoughness.baseColorTexture = { index: 0 };
