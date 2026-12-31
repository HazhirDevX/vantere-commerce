import { Buffer } from "node:buffer";

export function encodeGlb(json, buffers) {
  const data = Buffer.from(JSON.stringify(json), "utf8");
  const aligned = (data.length + 3) & ~3;
  const body = Buffer.concat(buffers);
  const out = Buffer.alloc(28 + aligned + body.length, 0);
  out.writeUInt32LE(0x46546c67);
  out.writeUInt32LE(2, 4);
  out.writeUInt32LE(out.length, 8);
  out.writeUInt32LE(aligned, 12);
  out.writeUInt32LE(0x4e4f534a, 16);
  out.fill(0x20, 20, 20 + aligned);
  data.copy(out, 20);
  out.writeUInt32LE(body.length, 20 + aligned);
  out.writeUInt32LE(0x004e4942, 24 + aligned);
  body.copy(out, 28 + aligned);
  return out;
}

export function buildGlb({
  parts,
  materials,
  images,
  title,
  rootName,
  extras,
  generator,
}) {
  const buffers = [];
  let offset = 0;
  const doc = {
    asset: {
      version: "2.0",
      generator: generator,
      copyright: "VANTÈRE · Hazhir Aso",
    },
    scene: 0,
    scenes: [{ name: title, nodes: [0] }],
    nodes: [
      {
        name: rootName,
        children: [],
        extras,
      },
    ],
    accessors: [],
    bufferViews: [],
    meshes: [],
    materials,
    textures: images.map((_, source) => ({ source })),
    images: [],
    extensionsUsed: [
      ...new Set(materials.flatMap((m) => Object.keys(m.extensions ?? {}))),
    ],
  };

  function view(bytes, target) {
    const i = doc.bufferViews.length;
    doc.bufferViews.push({
      buffer: 0,
      byteOffset: offset,
      byteLength: bytes.length,
      ...(target ? { target } : {}),
    });
    const padded = Buffer.alloc((bytes.length + 3) & ~3);
    bytes.copy(padded);
    buffers.push(padded);
    offset += padded.length;
    return i;
  }

  function accessor(array, itemSize, target, min, max) {
    const index = doc.accessors.length;
    doc.accessors.push({
      bufferView: view(
        Buffer.from(array.buffer, array.byteOffset, array.byteLength),
        target,
      ),
      componentType: array instanceof Float32Array ? 5126 : 5123,
      count: array.length / itemSize,
      type: ["", "SCALAR", "VEC2", "VEC3", "VEC4"][itemSize],
      ...(min && max ? { min, max } : {}),
    });
    return index;
  }
  let triangles = 0;
  for (const part of parts) {
    const mesh = part.mesh;
    let gltfMesh;
    if (mesh) {
      const attrs = {
        POSITION: accessor(
          mesh.attributes.position.array,
          3,
          34962,
          mesh.boundingBox.min.toArray(),
          mesh.boundingBox.max.toArray(),
        ),
        NORMAL: accessor(mesh.attributes.normal.array, 3, 34962),
      };
      if (mesh.attributes.uv)
        attrs.TEXCOORD_0 = accessor(mesh.attributes.uv.array, 2, 34962);
      if (mesh.attributes.tangent)
        attrs.TANGENT = accessor(mesh.attributes.tangent.array, 4, 34962);
      const indices = accessor(Uint16Array.from(mesh.index.array), 1, 34963);
      const material = materials.findIndex((x) => x.name === part.material);
      if (material < 0) throw new Error("Unknown material: " + part.material);
      gltfMesh = doc.meshes.length;
      doc.meshes.push({
        name: part.name,
        primitives: [{ attributes: attrs, indices, material }],
      });
      triangles += mesh.index.count / 3;
      mesh.dispose();
    }
    const node = doc.nodes.length;
    doc.nodes.push({
      name: part.name,
      mesh: gltfMesh,
      translation: part.pivot,
      rotation: part.rotation,
      children: [],
    });
    const parent = part.parent
      ? doc.nodes.findIndex((n) => n.name === part.parent)
      : 0;
    if (parent < 0) throw new Error("Parent node missing for " + part.name);
    doc.nodes[parent].children.push(node);
  }
  for (const node of doc.nodes) if (!node.children.length) delete node.children;
  for (const { name, bytes } of images)
    doc.images.push({ name, mimeType: "image/png", bufferView: view(bytes) });
  if (!images.length) {
    delete doc.images;
    delete doc.textures;
  }
  doc.buffers = [{ byteLength: offset }];
  const file = encodeGlb(doc, buffers);
  return { file, triangles, doc };
}
