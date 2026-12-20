import * as THREE from 'three';

export const PALETTE = {
  ink: 0x25312b,
  inkSoft: 0x536057,
  cream: 0xf4ede2,
  creamLight: 0xfbf7f0,
  creamDeep: 0xe4d7c4,
  stone: 0xd8cbb8,
  stoneLight: 0xe9dfd0,
  terracotta: 0xb96645,
  terracottaDeep: 0x8f4c33,
  sage: 0x687d6f,
  sageLight: 0xaab8a8,
  brass: 0xb0945d,
  walnut: 0x6c4a34,
  wood: 0xa4764f,
  woodLight: 0xc59a6f,
  linen: 0xf0e8db,
  white: 0xf8f5ee,
  water: 0x5a9fa6,
  glass: 0x9bb6b1,
  concrete: 0x9b9990,
  concreteDark: 0x626760,
};

const unitBox = new THREE.BoxGeometry(1, 1, 1);
const unitCylinder = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
const unitCylinderFine = new THREE.CylinderGeometry(0.5, 0.5, 1, 32);
const unitSphere = new THREE.SphereGeometry(0.5, 18, 12);
const unitCone = new THREE.ConeGeometry(0.5, 1, 24);
const unitPlane = new THREE.PlaneGeometry(1, 1);
const unitCircle = new THREE.CircleGeometry(1, 48);
const unitTorus = new THREE.TorusGeometry(0.5, 0.06, 8, 32);

export function makeMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: options.roughness ?? 0.78,
    metalness: options.metalness ?? 0,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    emissive: options.emissive ?? 0x000000,
    emissiveIntensity: options.emissiveIntensity ?? 0,
    side: options.side ?? THREE.FrontSide,
    depthWrite: options.depthWrite ?? true,
    flatShading: options.flatShading ?? false,
  });
}

export function makeBasicMaterial(color, options = {}) {
  return new THREE.MeshBasicMaterial({
    color,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1,
    side: options.side ?? THREE.FrontSide,
    depthWrite: options.depthWrite ?? true,
    toneMapped: options.toneMapped ?? true,
  });
}

export function addBox(parent, width, height, depth, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitBox, material);
  mesh.scale.set(width, height, depth);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  if (options.name) mesh.name = options.name;
  parent.add(mesh);
  return mesh;
}

export function addCylinder(parent, radius, height, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(options.fine ? unitCylinderFine : unitCylinder, material);
  mesh.scale.set(radius * 2, height, radius * 2);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  parent.add(mesh);
  return mesh;
}

export function addSphere(parent, radius, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitSphere, material);
  mesh.scale.setScalar(radius * 2);
  if (options.scale) mesh.scale.multiply(new THREE.Vector3(options.scale.x, options.scale.y, options.scale.z));
  mesh.position.set(x, y, z);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  parent.add(mesh);
  return mesh;
}

export function addCone(parent, radius, height, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitCone, material);
  mesh.scale.set(radius * 2, height, radius * 2);
  mesh.position.set(x, y, z);
  mesh.castShadow = options.castShadow ?? true;
  mesh.receiveShadow = options.receiveShadow ?? true;
  parent.add(mesh);
  return mesh;
}

export function addPlane(parent, width, height, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitPlane, material);
  mesh.scale.set(width, height, 1);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  else if (options.floor) mesh.rotation.x = -Math.PI / 2;
  mesh.receiveShadow = options.receiveShadow ?? false;
  mesh.castShadow = options.castShadow ?? false;
  parent.add(mesh);
  return mesh;
}

export function addFloor(parent, width, depth, material, x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(unitPlane, material);
  mesh.scale.set(width, depth, 1);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

export function addCircle(parent, radius, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitCircle, material);
  mesh.scale.setScalar(radius);
  mesh.rotation.x = -Math.PI / 2;
  if (options.rotation) mesh.rotation.z = options.rotation.z || 0;
  mesh.position.set(x, y, z);
  mesh.receiveShadow = options.receiveShadow ?? true;
  parent.add(mesh);
  return mesh;
}

export function addTorus(parent, radius, tube, material, x = 0, y = 0, z = 0, options = {}) {
  const mesh = new THREE.Mesh(unitTorus, material);
  mesh.scale.set(radius * 2, radius * 2, Math.max(0.3, tube / 0.06));
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.castShadow = options.castShadow ?? true;
  parent.add(mesh);
  return mesh;
}

export function addEdges(mesh, color = 0x2b342e, opacity = 0.12) {
  const edges = new THREE.LineSegments(
    new THREE.EdgesGeometry(mesh.geometry),
    new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false })
  );
  edges.renderOrder = 2;
  mesh.add(edges);
  return edges;
}

export function addOutlineRect(parent, width, depth, height, material, x = 0, y = 0, z = 0) {
  const geometry = new THREE.BufferGeometry();
  const w = width / 2;
  const d = depth / 2;
  const h = height / 2;
  const vertices = new Float32Array([
    -w, -h, -d, w, -h, -d, w, -h, -d, w, -h, d,
    w, -h, d, -w, -h, d, -w, -h, d, -w, -h, -d,
    -w, h, -d, w, h, -d, w, h, -d, w, h, d,
    w, h, d, -w, h, d, -w, h, d, -w, h, -d,
    -w, -h, -d, -w, h, -d, w, -h, -d, w, h, -d,
    w, -h, d, w, h, d, -w, -h, d, -w, h, d,
  ]);
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  const lines = new THREE.LineSegments(geometry, material);
  lines.position.set(x, y, z);
  parent.add(lines);
  return lines;
}

export function makeCanvasTexture(text, options = {}) {
  const {
    width = 512,
    height = 256,
    font = '600 96px "Cormorant Garamond", Georgia, serif',
    color = '#f7f1e7',
    background = 'transparent',
    padding = 48,
    letterSpacing = 0,
    align = 'center',
    baseline = 'middle',
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');

  if (background !== 'transparent') {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }

  context.fillStyle = color;
  context.font = font;
  context.textAlign = align;
  context.textBaseline = baseline;

  const x = align === 'center' ? width / 2 : align === 'right' ? width - padding : padding;
  const y = height / 2;

  if (letterSpacing) {
    const chars = [...text];
    const widths = chars.map((char) => context.measureText(char).width + letterSpacing);
    const total = widths.reduce((sum, value) => sum + value, 0) - letterSpacing;
    let cursor = x - total / 2;
    chars.forEach((char, index) => {
      context.fillText(char, cursor, y);
      cursor += widths[index];
    });
  } else {
    context.fillText(text, x, y);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function addSign(parent, text, width, height, x, y, z, options = {}) {
  const texture = makeCanvasTexture(text, options.texture || {});
  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const mesh = new THREE.Mesh(unitPlane, material);
  mesh.scale.set(width, height, 1);
  mesh.position.set(x, y, z);
  if (options.rotation) mesh.rotation.set(options.rotation.x || 0, options.rotation.y || 0, options.rotation.z || 0);
  mesh.renderOrder = 4;
  parent.add(mesh);
  return mesh;
}

export function createTree(materials, scale = 1) {
  const group = new THREE.Group();
  addCylinder(group, 0.12 * scale, 1.8 * scale, materials.trunk, 0, 0.9 * scale, 0, { fine: true });
  const foliage = materials.foliage;
  addSphere(group, 0.8 * scale, foliage, 0, 2.15 * scale, 0, { scale: { x: 1.1, y: 1.25, z: 1 }, castShadow: true });
  addSphere(group, 0.58 * scale, foliage, 0.5 * scale, 1.85 * scale, -0.12 * scale, { scale: { x: 1, y: 1.15, z: 1 }, castShadow: true });
  addSphere(group, 0.48 * scale, foliage, -0.46 * scale, 1.9 * scale, 0.2 * scale, { castShadow: true });
  return group;
}

export function createPlanter(materials, width = 0.65, height = 0.7) {
  const group = new THREE.Group();
  addBox(group, width, height, width, materials.planter, 0, height / 2, 0);
  addSphere(group, width * 0.62, materials.foliage, 0, height + width * 0.32, 0, {
    scale: { x: 1, y: 1.2, z: 1 },
  });
  addSphere(group, width * 0.4, materials.foliageLight, width * 0.28, height + width * 0.33, 0.08, {
    scale: { x: 1, y: 1.1, z: 1 },
  });
  return group;
}

export function createLamp(parent, materials, x, y, z, options = {}) {
  const height = options.height ?? 0.46;
  addCylinder(parent, 0.02, height, materials.brass, x, y + height / 2, z, { fine: true });
  addCylinder(parent, 0.12, 0.05, materials.brass, x, y + 0.03, z, { fine: true });
  addCylinder(parent, 0.14, 0.17, materials.shade, x, y + height + 0.055, z, { fine: true });
  if (options.glow !== false) {
    const bulb = new THREE.Mesh(
      unitSphere,
      new THREE.MeshBasicMaterial({ color: 0xffd7a2, transparent: true, opacity: 0.7 })
    );
    bulb.scale.setScalar(0.13);
    bulb.position.set(x, y + height + 0.02, z);
    parent.add(bulb);
  }
}

export function createChair(parent, materials, x, y, z, rotationY = 0, colorMaterial = null) {
  const chair = new THREE.Group();
  const seat = colorMaterial || materials.upholstery;
  addBox(chair, 0.56, 0.1, 0.56, seat, 0, 0.48, 0);
  addBox(chair, 0.56, 0.65, 0.09, seat, 0, 0.8, -0.25);
  for (const sx of [-0.21, 0.21]) {
    for (const sz of [-0.21, 0.21]) {
      addBox(chair, 0.045, 0.45, 0.045, materials.walnut, sx, 0.225, sz);
    }
  }
  chair.position.set(x, y, z);
  chair.rotation.y = rotationY;
  parent.add(chair);
  return chair;
}

export function createCar(materials, color = 0xd8d4c8) {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.35 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x6d858c,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.75,
  });
  addBox(car, 1.75, 0.46, 3.8, bodyMat, 0, 0.54, 0);
  addBox(car, 1.52, 0.42, 1.8, glassMat, 0, 0.92, -0.18);
  addBox(car, 1.5, 0.1, 1.72, bodyMat, 0, 1.14, -0.15);
  const wheelMat = materials.tyre;
  for (const x of [-0.89, 0.89]) {
    for (const z of [-1.18, 1.18]) {
      addCylinder(car, 0.28, 0.16, wheelMat, x, 0.26, z, {
        rotation: { z: Math.PI / 2 },
        fine: true,
      });
    }
  }
  addBox(car, 0.35, 0.1, 0.06, materials.headlight, -0.52, 0.59, 1.91);
  addBox(car, 0.35, 0.1, 0.06, materials.headlight, 0.52, 0.59, 1.91);
  return car;
}

export function createSunLounger(parent, materials, x, y, z, rotationY = 0) {
  const group = new THREE.Group();
  const frameMat = materials.woodLight;
  const cushionMat = materials.linen;
  addBox(group, 0.72, 0.08, 1.7, frameMat, 0, 0.34, 0);
  addBox(group, 0.65, 0.11, 1.0, cushionMat, 0, 0.43, 0.28);
  const back = addBox(group, 0.65, 0.09, 0.82, cushionMat, 0, 0.67, -0.5, {
    rotation: { x: -0.72 },
  });
  back.position.z = -0.52;
  for (const lx of [-0.29, 0.29]) {
    for (const lz of [-0.67, 0.67]) {
      addBox(group, 0.045, 0.34, 0.045, frameMat, lx, 0.17, lz);
    }
  }
  group.position.set(x, y, z);
  group.rotation.y = rotationY;
  parent.add(group);
  return group;
}

export function createUmbrella(parent, materials, x, y, z) {
  const group = new THREE.Group();
  addCylinder(group, 0.035, 2.25, materials.brass, 0, 1.1, 0, { fine: true });
  addCone(group, 1.32, 0.34, materials.canvas, 0, 2.25, 0);
  addCylinder(group, 0.3, 0.08, materials.stone, 0, 0.04, 0);
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}

export const shared = {
  unitBox,
  unitCylinder,
  unitPlane,
  unitCircle,
};

export function disposeObject(object) {
  object.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      if (Array.isArray(child.material)) child.material.forEach((m) => m.dispose());
      else if (child.material.map) {
        child.material.map.dispose();
        child.material.dispose();
      } else child.material.dispose();
    }
  });
}
