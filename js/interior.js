import * as THREE from 'three';
import {
  PALETTE,
  addBox,
  addCone,
  addCylinder,
  addEdges,
  addFloor,
  addPlane,
  addSign,
  addSphere,
  createChair,
  createLamp,
  createPlanter,
  makeMaterial,
  makeCanvasTexture,
} from './three-helpers.js';

const ROOM_W = 7.6;
const ROOM_D = 6.4;
const ROOM_H = 3.2;

function makeInteriorMaterials(accent) {
  return {
    wall: makeMaterial(0xeee7db, { roughness: 0.95 }),
    wallWarm: makeMaterial(0xe4d8c6, { roughness: 0.95 }),
    wallShadow: makeMaterial(0xd8cbb8, { roughness: 0.95 }),
    trim: makeMaterial(0x4f3c2f, { roughness: 0.8 }),
    floor: makeMaterial(0x9b6d48, { roughness: 0.8 }),
    floorDark: makeMaterial(0x805534, { roughness: 0.82 }),
    rug: makeMaterial(0xd7c4a8, { roughness: 1 }),
    rugPattern: makeMaterial(0xb8a083, { roughness: 1 }),
    linen: makeMaterial(0xf7f1e7, { roughness: 1 }),
    sheet: makeMaterial(0xfdfaf4, { roughness: 0.98 }),
    accent: makeMaterial(new THREE.Color(accent).getHex(), { roughness: 0.94 }),
    throw: makeMaterial(0x9a6c54, { roughness: 1 }),
    upholstery: makeMaterial(0xa8b1a5, { roughness: 1 }),
    upholsteryWarm: makeMaterial(0xc1a68a, { roughness: 1 }),
    wood: makeMaterial(0x75513a, { roughness: 0.78 }),
    woodLight: makeMaterial(0xb78b60, { roughness: 0.78 }),
    darkWood: makeMaterial(0x412f26, { roughness: 0.78 }),
    brass: makeMaterial(0xb5975f, { roughness: 0.26, metalness: 0.76 }),
    black: makeMaterial(0x1c211e, { roughness: 0.35, metalness: 0.25 }),
    stone: makeMaterial(0xd9d0c2, { roughness: 0.64 }),
    stoneDark: makeMaterial(0x9d9a90, { roughness: 0.78 }),
    tile: makeMaterial(0xd7d4ca, { roughness: 0.5 }),
    tileDark: makeMaterial(0xa8a89f, { roughness: 0.68 }),
    glass: makeMaterial(0xaec5c0, {
      transparent: true,
      opacity: 0.2,
      roughness: 0.08,
      metalness: 0.1,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    frosted: makeMaterial(0xe2e9e4, {
      transparent: true,
      opacity: 0.36,
      roughness: 0.5,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    water: makeMaterial(0x7ca9a8, {
      transparent: true,
      opacity: 0.66,
      roughness: 0.1,
      metalness: 0.2,
    }),
    shade: makeMaterial(0xe3cda8, { roughness: 0.9, emissive: 0x6b4a23, emissiveIntensity: 0.08 }),
    lamp: makeMaterial(0xffe1ad, {
      emissive: 0xffbd70,
      emissiveIntensity: 1.8,
      roughness: 0.4,
    }),
    mirror: makeMaterial(0xc7ccc5, {
      emissive: 0xfff4e0,
      emissiveIntensity: 0.16,
      roughness: 0.32,
      metalness: 0.2,
    }),
    plant: makeMaterial(0x4d6850, { roughness: 1 }),
    plantLight: makeMaterial(0x6f8769, { roughness: 1 }),
    foliage: makeMaterial(0x4d6850, { roughness: 1 }),
    foliageLight: makeMaterial(0x6f8769, { roughness: 1 }),
    planter: makeMaterial(0x85786a, { roughness: 0.9 }),
    curtain: makeMaterial(0xe9e0d2, { roughness: 1, transparent: true, opacity: 0.92 }),
    city: null,
    picture: makeMaterial(0xc5ac8c, { roughness: 0.9 }),
  };
}

function makeCityTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 0, 640);
  gradient.addColorStop(0, '#e8cea6');
  gradient.addColorStop(0.38, '#c6b6a0');
  gradient.addColorStop(1, '#7d8c82');
  context.fillStyle = gradient;
  context.fillRect(0, 0, 1024, 640);

  const sun = context.createRadialGradient(770, 160, 10, 770, 160, 170);
  sun.addColorStop(0, 'rgba(255,244,213,0.9)');
  sun.addColorStop(1, 'rgba(255,244,213,0)');
  context.fillStyle = sun;
  context.fillRect(0, 0, 1024, 640);

  const bundles = [
    { color: '#9aa196', baseline: 550, widths: [80, 120, 55, 150, 90, 130, 70, 110, 85] },
    { color: '#7b8a80', baseline: 600, widths: [120, 60, 95, 140, 70, 110, 95, 80, 125] },
    { color: '#5f6e64', baseline: 640, widths: [150, 100, 80, 120, 170, 90, 140, 100, 155] },
  ];

  for (const bundle of bundles) {
    let x = -20;
    for (const width of bundle.widths) {
      const height = 80 + ((x * 37) % 180 + 180) % 180;
      context.fillStyle = bundle.color;
      context.fillRect(x, bundle.baseline - height, width, height);
      context.fillStyle = 'rgba(245,235,213,0.4)';
      for (let wx = x + 12; wx < x + width - 10; wx += 24) {
        for (let wy = bundle.baseline - height + 18; wy < bundle.baseline - 18; wy += 30) {
          if ((wx + wy) % 4 !== 0) context.fillRect(wx, wy, 8, 12);
        }
      }
      x += width + 12;
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function addWallSegment(parent, mats, width, height, depth, x, y, z) {
  return addBox(parent, width, height, depth, mats.wall, x, y, z);
}

function buildOuterWalls(root, mats, room) {
  // Back wall with a generous window.
  const windowX0 = 0.75;
  const windowX1 = 3.35;
  const windowY0 = 0.78;
  const windowY1 = 2.7;
  const backZ = -ROOM_D / 2;

  addWallSegment(root, mats, windowX0 + ROOM_W / 2, ROOM_H, 0.2, (-ROOM_W / 2 + windowX0) / 2, ROOM_H / 2, backZ);
  addWallSegment(root, mats, ROOM_W / 2 - windowX1, ROOM_H, 0.2, (windowX1 + ROOM_W / 2) / 2, ROOM_H / 2, backZ);
  addWallSegment(root, mats, windowX1 - windowX0, windowY0, 0.2, (windowX0 + windowX1) / 2, windowY0 / 2, backZ);
  addWallSegment(root, mats, windowX1 - windowX0, ROOM_H - windowY1, 0.2, (windowX0 + windowX1) / 2, windowY1 + (ROOM_H - windowY1) / 2, backZ);

  // Window joinery and glass.
  addBox(root, windowX1 - windowX0, 0.06, 0.26, mats.trim, (windowX0 + windowX1) / 2, windowY0, backZ + 0.03);
  addBox(root, windowX1 - windowX0, 0.06, 0.26, mats.trim, (windowX0 + windowX1) / 2, windowY1, backZ + 0.03);
  addBox(root, 0.07, windowY1 - windowY0, 0.22, mats.trim, windowX0, (windowY0 + windowY1) / 2, backZ + 0.03);
  addBox(root, 0.07, windowY1 - windowY0, 0.22, mats.trim, windowX1, (windowY0 + windowY1) / 2, backZ + 0.03);
  addBox(root, 0.045, windowY1 - windowY0, 0.17, mats.trim, (windowX0 + windowX1) / 2, (windowY0 + windowY1) / 2, backZ + 0.03);
  addPlane(root, windowX1 - windowX0 - 0.08, windowY1 - windowY0 - 0.08, mats.glass, (windowX0 + windowX1) / 2, (windowY0 + windowY1) / 2, backZ + 0.12);

  // Curtain rail and curtains.
  addCylinder(root, 0.022, windowX1 - windowX0 + 0.65, mats.brass, (windowX0 + windowX1) / 2, 2.88, backZ + 0.28, {
    rotation: { z: Math.PI / 2 },
    fine: true,
  });
  for (const x of [windowX0 - 0.14, windowX1 + 0.14]) {
    addBox(root, 0.28, 2.1, 0.06, mats.curtain, x, 1.82, backZ + 0.3);
    for (let i = 0; i < 3; i += 1) {
      addBox(root, 0.04, 2.0, 0.07, mats.wallShadow, x - 0.06 + i * 0.06, 1.82, backZ + 0.33);
    }
  }

  // Left wall with a shallow niche for the desk.
  addWallSegment(root, mats, 0.2, ROOM_H, ROOM_D, -ROOM_W / 2, ROOM_H / 2, 0);
  addBox(root, 0.24, 0.13, ROOM_D, mats.creamTrim || mats.trim, -ROOM_W / 2 + 0.01, 0.1, 0);
  addBox(root, 0.24, 0.13, ROOM_D, mats.trim, -ROOM_W / 2 + 0.01, 1.02, 0);

  // Right wall, solid but with a tall slot of daylight.
  addWallSegment(root, mats, 0.2, ROOM_H, ROOM_D, ROOM_W / 2, ROOM_H / 2, 0);
  addBox(root, 0.24, 0.13, ROOM_D, mats.trim, ROOM_W / 2 - 0.01, 1.02, 0);
  if (room.typeId === 'cornerStudio' || room.typeId === 'cornerSuite') {
    addBox(root, 0.22, 1.62, 2.05, mats.wallWarm, ROOM_W / 2 - 0.01, 1.83, -1.82);
    addBox(root, 0.05, 1.5, 1.92, mats.glass, ROOM_W / 2 - 0.13, 1.83, -1.82);
    addBox(root, 0.26, 0.06, 2.05, mats.trim, ROOM_W / 2 - 0.01, 1.03, -1.82);
    addBox(root, 0.26, 0.06, 2.05, mats.trim, ROOM_W / 2 - 0.01, 2.65, -1.82);
  }

  // Artwork and a slim floor-level shadow gap.
  addBox(root, 0.04, 0.78, 1.08, mats.darkWood, -ROOM_W / 2 + 0.13, 1.88, 1.45);
  addBox(root, 0.025, 0.66, 0.95, mats.picture, -ROOM_W / 2 + 0.16, 1.88, 1.45);
  addBox(root, ROOM_W, 0.06, ROOM_D, mats.wallShadow, 0, 0.03, 0);

  // Entry screen and an open doorway at the front-left (the front wall is cut
  // away for the dollhouse view, so the doorway reads as an opening).
  addBox(root, 0.18, ROOM_H, 1.8, mats.wallWarm, -ROOM_W / 2 + 0.09, ROOM_H / 2, 2.6);
  addBox(root, 0.08, 2.3, 0.12, mats.trim, -3.07, 1.17, ROOM_D / 2 - 0.26);
  addBox(root, 0.08, 2.3, 0.12, mats.trim, -1.83, 1.17, ROOM_D / 2 - 0.26);
  addBox(root, 1.3, 0.09, 0.12, mats.trim, -2.45, 2.32, ROOM_D / 2 - 0.26);
  addBox(root, 0.72, 0.02, 0.5, mats.floorDark, -2.45, 0.1, ROOM_D / 2 - 0.4);
  addSign(root, String(room.number), 0.42, 0.19, -1.86, 1.98, ROOM_D / 2 - 0.19, {
    texture: {
      width: 300,
      height: 130,
      font: '600 70px "Manrope", Arial, sans-serif',
      color: '#f6efe3',
      background: 'rgba(37,49,43,0.94)',
      letterSpacing: 2,
    },
    rotation: { y: 0 },
  });

  // Ceiling beams imply a ceiling without blocking the cutaway view.
  addBox(root, ROOM_W, 0.15, 0.16, mats.trim, 0, ROOM_H - 0.08, -ROOM_D / 2 + 0.08);
  addBox(root, ROOM_W, 0.15, 0.16, mats.trim, 0, ROOM_H - 0.08, ROOM_D / 2 - 0.08);
  addBox(root, 0.16, 0.15, ROOM_D, mats.trim, -ROOM_W / 2 + 0.08, ROOM_H - 0.08, 0);
  addBox(root, 0.16, 0.15, ROOM_D, mats.trim, ROOM_W / 2 - 0.08, ROOM_H - 0.08, 0);

  // Recessed lights in a pair of floating ceiling tracks.
  for (const z of [-1.1, 1.3]) {
    addBox(root, 4.9, 0.045, 0.08, mats.black, -0.55, ROOM_H - 0.12, z);
    for (const x of [-2.4, -1.1, 0.2, 1.5, 2.8]) {
      addBox(root, 0.11, 0.035, 0.11, mats.lamp, -0.55 + x, ROOM_H - 0.16, z);
    }
  }
}

function addWoodFloor(root, mats) {
  addFloor(root, ROOM_W, ROOM_D, mats.floor, 0, 0.08, 0);
  for (let index = 0; index < 16; index += 1) {
    addBox(root, ROOM_W - 0.08, 0.008, 0.015, mats.floorDark, 0, 0.086 + index * 0.0002, -ROOM_D / 2 + 0.22 + index * 0.395);
  }
  for (let index = 0; index < 7; index += 1) {
    addBox(root, 0.02, 0.008, ROOM_D - 0.2, mats.floorDark, -ROOM_W / 2 + 0.5 + index * 1.1, 0.088, 0);
  }
}

function addBedArea(root, mats, room) {
  const twin = room.type.bed === 'Two singles';
  const headZ = -ROOM_D / 2 + 0.75;
  const bedX = -1.22;

  if (twin) {
    addBed(root, mats, bedX - 0.55, headZ, 0.98, 2.06, {
      twin: true,
      upholstered: true,
    });
    addBed(root, mats, bedX + 0.55, headZ, 0.98, 2.06, {
      twin: true,
      upholstered: true,
    });
    addBox(root, 0.52, 0.5, 0.44, mats.stone, bedX - 1.38, 0.42, headZ - 0.25);
    addBox(root, 0.52, 0.5, 0.44, mats.stone, bedX + 1.38, 0.42, headZ - 0.25);
    createLamp(root, mats, bedX - 1.38, 0.7, headZ - 0.25, { height: 0.44 });
    createLamp(root, mats, bedX + 1.38, 0.7, headZ - 0.25, { height: 0.44 });
  } else {
    addBed(root, mats, bedX, headZ, 1.92, 2.16, {});
    addBox(root, 0.54, 0.5, 0.44, mats.stone, bedX - 1.33, 0.42, headZ - 0.2);
    addBox(root, 0.54, 0.5, 0.44, mats.stone, bedX + 1.33, 0.42, headZ - 0.2);
    createLamp(root, mats, bedX - 1.33, 0.7, headZ - 0.2, { height: 0.44 });
    createLamp(root, mats, bedX + 1.33, 0.7, headZ - 0.2, { height: 0.44 });
  }

  addFloor(root, 4.4, 3.9, mats.rug, bedX + 0.08, 0.095, 0.16);
  for (const [x, z, w, d] of [
    [bedX - 1.55, 0.1, 3.8, 0.04],
    [bedX + 1.55, 0.1, 3.8, 0.04],
    [bedX, -0.8, 0.04, 2.2],
    [bedX, 1.0, 0.04, 2.2],
  ]) {
    addBox(root, w, 0.012, d, mats.rugPattern, x, 0.102, z);
  }

  // Bed bench.
  addBox(root, 1.8, 0.28, 0.45, mats.upholsteryWarm, bedX, 0.39, headZ + 2.18);
  for (const x of [bedX - 0.7, bedX + 0.7]) {
    addBox(root, 0.06, 0.28, 0.34, mats.brass, x, 0.18, headZ + 2.18);
  }
}

function addBed(root, mats, x, headZ, width, depth, options = {}) {
  const zCenter = headZ + depth / 2;
  addBox(root, width + 0.1, 0.27, depth, mats.darkWood, x, 0.3, zCenter);
  addBox(root, width, 0.21, depth - 0.04, mats.linen, x, 0.51, zCenter);
  addBox(root, width - 0.04, 0.18, depth * 0.62, mats.sheet, x, 0.61, zCenter + depth * 0.13);
  addBox(root, width - 0.02, 0.09, depth * 0.56, mats.accent, x, 0.72, zCenter + depth * 0.17);
  addBox(root, width, 0.06, 0.48, mats.throw, x, 0.76, zCenter + depth * 0.39);
  addBox(root, width + 0.16, 1.13, 0.14, mats.upholstery, x, 0.75, headZ);
  for (const offset of [-0.15, 0.15]) {
    addBox(root, width * 0.6, 1.02, 0.06, mats.upholsteryWarm, x + offset, 0.74, headZ + 0.06);
  }
  if (!options.twin) {
    for (const offset of [-width * 0.23, width * 0.23]) {
      addBox(root, width * 0.4, 0.18, 0.46, mats.sheet, x + offset, 0.73, headZ + 0.38, {
        rotation: { x: -0.05 },
      });
    }
  } else {
    addBox(root, width * 0.65, 0.18, 0.46, mats.sheet, x, 0.73, headZ + 0.38, {
      rotation: { x: -0.05 },
    });
  }
}

function addDeskAndStorage(root, mats, room) {
  // Desk in the side light.
  addBox(root, 0.55, 0.06, 1.72, mats.woodLight, -3.38, 0.77, 0.85);
  addBox(root, 0.06, 0.7, 0.06, mats.brass, -3.61, 0.4, 0.13);
  addBox(root, 0.06, 0.7, 0.06, mats.brass, -3.61, 0.4, 1.57);
  addBox(root, 0.38, 0.26, 0.5, mats.stone, -3.4, 0.9, 0.95);
  addCylinder(root, 0.05, 0.18, mats.brass, -3.4, 1.11, 0.95, { fine: true });
  addCylinder(root, 0.11, 0.13, mats.shade, -3.4, 1.27, 0.95, { fine: true });
  createChair(root, mats, -2.78, 0.09, 0.93, -Math.PI / 2, mats.upholsteryWarm);

  // A wall-mounted television, angled toward the bed.
  addBox(root, 0.075, 1.04, 1.68, mats.black, -3.65, 1.55, -1.48);
  addBox(root, 0.02, 0.9, 1.52, mats.glass, -3.6, 1.55, -1.48);
  addBox(root, 0.41, 0.46, 0.4, mats.darkWood, -3.46, 0.42, -0.03);
  addBox(root, 0.4, 0.05, 0.38, mats.wood, -3.46, 1.05, -0.03);
  addCylinder(root, 0.055, 0.37, mats.brass, -3.42, 0.26, -0.03, { fine: true });

  // Mini bar and luggage bench near the entry.
  addBox(root, 1.12, 0.88, 0.46, mats.darkWood, -3.1, 0.54, 2.05);
  addBox(root, 1.02, 0.05, 0.5, mats.stone, -3.1, 1.01, 2.05);
  addBox(root, 0.7, 0.1, 0.42, mats.brass, -3.1, 0.28, 2.05);
  addBox(root, 0.28, 0.06, 0.28, mats.lamp, -3.1, 1.07, 2.05);

  // A simple wardrobe, left of the bathroom.
  addBox(root, 0.45, 2.14, 1.25, mats.wood, -3.48, 1.15, -2.25);
  addBox(root, 0.04, 1.96, 0.05, mats.brass, -3.25, 1.18, -2.25);
  addSphere(root, 0.035, mats.brass, -3.24, 1.2, -1.84);
  addSphere(root, 0.035, mats.brass, -3.24, 1.2, -2.66);
}

function addSittingArea(root, mats, room) {
  const suite = room.typeId === 'cornerSuite';
  const studio = room.typeId === 'cornerStudio';

  if (suite) {
    addBox(root, 2.55, 0.72, 0.95, mats.upholsteryWarm, 2.34, 0.47, -1.35);
    addBox(root, 2.35, 0.42, 0.28, mats.upholsteryWarm, 2.34, 0.98, -1.77);
    addBox(root, 2.38, 0.16, 0.25, mats.accent, 2.34, 0.86, -1.78);
    addCylinder(root, 0.48, 0.06, mats.woodLight, 2.25, 0.42, -0.33, { fine: true });
    addCylinder(root, 0.06, 0.4, mats.brass, 2.25, 0.22, -0.33, { fine: true });
    addBox(root, 0.5, 0.05, 0.5, mats.stone, 2.25, 0.46, -0.33);
  } else if (studio) {
    addBox(root, 1.35, 0.62, 0.85, mats.upholstery, 2.48, 0.43, -2.35);
    addBox(root, 1.25, 0.36, 0.22, mats.upholstery, 2.48, 0.86, -2.71);
    addCylinder(root, 0.32, 0.06, mats.woodLight, 2.28, 0.43, -1.48, { fine: true });
    addCylinder(root, 0.05, 0.4, mats.brass, 2.28, 0.23, -1.48, { fine: true });
  } else {
    createChair(root, mats, 2.56, 0.1, -2.18, -Math.PI * 0.28, mats.upholstery);
    addBox(root, 0.36, 0.5, 0.36, mats.stone, 2.16, 0.37, -1.65);
  }
  const planter = createPlanter(mats, 0.42, 0.48);
  planter.position.set(3.2, 0.1, -2.75);
  root.add(planter);
}

function addBathroom(root, mats, room) {
  const suite = room.typeId === 'cornerSuite';
  const x0 = 0.92;
  const x1 = ROOM_W / 2 - 0.18;
  const z0 = 1.0;
  const z1 = ROOM_D / 2 - 0.18;
  const cx = (x0 + x1) / 2;
  const cz = (z0 + z1) / 2;

  addFloor(root, x1 - x0, z1 - z0, mats.tile, cx, 0.09, cz);
  for (let x = x0 + 0.5; x < x1; x += 0.6) {
    addBox(root, 0.008, 0.006, z1 - z0, mats.tileDark, x, 0.095, cz);
  }
  for (let z = z0 + 0.44; z < z1; z += 0.44) {
    addBox(root, x1 - x0, 0.006, 0.008, mats.tileDark, cx, 0.095, z);
  }

  // Frameless glass enclosure, deliberately cut away for the prototype.
  addPlane(root, z1 - z0, 2.32, mats.frosted, x0, 1.25, cz, {
    rotation: { y: Math.PI / 2 },
  });
  addPlane(root, x1 - x0, 2.32, mats.frosted, cx, 1.25, z0, {
    rotation: { y: 0 },
  });
  addBox(root, 0.04, 2.34, 0.04, mats.brass, x0, 1.25, z0);
  addBox(root, 0.04, 2.34, 0.04, mats.brass, x1, 1.25, z0);
  addBox(root, 0.04, 2.34, 0.04, mats.brass, x0, 1.25, z1);
  addBox(root, (x1 - x0), 0.04, 0.04, mats.brass, cx, 2.39, z0);
  addBox(root, 0.04, 0.04, z1 - z0, mats.brass, x0, 2.39, cz);

  // Vanity with a soft-lit mirror. The frame sits behind a glowing pane so the
  // mirror reads as light rather than dark metal from the cutaway view.
  addBox(root, 1.25, 0.55, 0.5, mats.stone, cx - 0.58, 0.43, z1 - 0.35);
  addBox(root, 1.32, 0.05, 0.54, mats.stoneLight || mats.stone, cx - 0.58, 0.73, z1 - 0.35);
  addCylinder(root, 0.18, 0.045, mats.white || mats.stone, cx - 0.58, 0.77, z1 - 0.35, { fine: true });
  addCylinder(root, 0.025, 0.22, mats.brass, cx - 0.92, 0.88, z1 - 0.33, { fine: true });
  addBox(root, 1.24, 1.0, 0.045, mats.brass, cx - 0.58, 1.65, z1 - 0.05);
  addBox(root, 1.13, 0.89, 0.03, mats.mirror, cx - 0.58, 1.65, z1 + 0.005);
  addBox(root, 1.0, 0.035, 0.08, mats.lamp, cx - 0.58, 2.19, z1 + 0.06);

  // Toilet.
  addBox(root, 0.38, 0.38, 0.52, mats.stone, x1 - 0.35, 0.32, cz + 0.55);
  addBox(root, 0.32, 0.52, 0.17, mats.stone, x1 - 0.35, 0.42, cz + 0.83);
  addCylinder(root, 0.22, 0.13, mats.stone, x1 - 0.35, 0.5, cz + 0.55, { fine: true });

  // Shower or freestanding bath.
  if (suite) {
    addBox(root, 1.25, 0.45, 0.72, mats.stone, x1 - 0.85, 0.32, z1 - 0.58);
    addBox(root, 1.05, 0.18, 0.54, mats.water, x1 - 0.85, 0.52, z1 - 0.58);
    addCylinder(root, 0.035, 0.38, mats.brass, x1 - 0.44, 0.66, z1 - 0.58, { fine: true });
    addCylinder(root, 0.14, 0.03, mats.brass, x1 - 0.58, 0.85, z1 - 0.58, {
      rotation: { z: Math.PI / 2 },
      fine: true,
    });
  } else {
    addFloor(root, 1.0, 0.9, mats.tileDark, x1 - 0.74, 0.1, z0 + 0.55);
    addPlane(root, 0.9, 2.0, mats.glass, x1 - 1.25, 1.18, z0 + 0.55, {
      rotation: { y: Math.PI / 2 },
    });
    addCylinder(root, 0.024, 0.95, mats.brass, x1 - 0.25, 1.55, z0 + 0.75, { fine: true });
    addCylinder(root, 0.13, 0.03, mats.brass, x1 - 0.32, 2.03, z0 + 0.72, {
      rotation: { z: Math.PI / 2 },
      fine: true,
    });
  }

  addSign(root, 'BATH', 0.5, 0.12, x0 + 0.02, 1.88, z1 - 0.25, {
    texture: {
      width: 240,
      height: 60,
      font: '700 30px "Manrope", Arial, sans-serif',
      color: '#6a746c',
      background: 'transparent',
      letterSpacing: 5,
    },
    rotation: { y: -Math.PI / 2 },
  });
}

function addInteriorDetails(root, mats, room) {
  // Books, tray, kettle and a little greenery.
  for (let i = 0; i < 3; i += 1) {
    addBox(root, 0.24, 0.04, 0.17, i % 2 === 0 ? mats.accent : mats.upholstery, -3.38, 0.82 + i * 0.045, 1.48);
  }
  addCylinder(root, 0.11, 0.04, mats.brass, 2.02, 0.5, -1.68, { fine: true });
  addSphere(root, 0.09, mats.plant, 2.02, 0.58, -1.68);
  addBox(root, 0.88, 0.035, 0.13, mats.brass, 0.3, 1.12, -2.92);
  addBox(root, 0.6, 0.26, 0.09, mats.accent, 0.3, 1.34, -2.9);
  addBox(root, 0.42, 0.18, 0.08, mats.throw, -0.15, 1.3, -2.9);
  addBox(root, 0.68, 0.01, 0.4, mats.stone, 1.9, 0.47, -2.9);

  // Curtain shadow strip and a framed abstraction opposite the bed.
  addBox(root, 0.035, 0.72, 1.18, mats.brass, 3.72, 1.65, 0.9);
  addBox(root, 0.02, 0.62, 1.06, mats.picture, 3.7, 1.65, 0.9);

  // Tiny sofa-side floor lamp.
  addCylinder(root, 0.12, 0.025, mats.brass, 3.15, 0.1, -1.92, { fine: true });
  addCylinder(root, 0.022, 1.48, mats.brass, 3.15, 0.84, -1.92, { fine: true });
  addCone(root, 0.25, 0.3, mats.shade, 3.15, 1.58, -1.92);
  addSphere(root, 0.06, mats.lamp, 3.15, 1.52, -1.92);
}

function addRoomLights(scene) {
  const hemisphere = new THREE.HemisphereLight(0xfff6e4, 0x50584e, 1.08);
  scene.add(hemisphere);

  const ambient = new THREE.AmbientLight(0xfff4e4, 0.12);
  scene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffe0b0, 1.7);
  sun.position.set(5.8, 7.2, -3.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 7;
  sun.shadow.camera.bottom = -7;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 30;
  sun.shadow.bias = -0.00025;
  sun.target.position.set(0, 0.5, 0);
  scene.add(sun, sun.target);

  const fill = new THREE.DirectionalLight(0xd7e2dd, 0.55);
  fill.position.set(-6, 5, 7);
  scene.add(fill);

  const pointA = new THREE.PointLight(0xffc57d, 12, 9, 2);
  pointA.position.set(-1.9, 2.8, -0.8);
  scene.add(pointA);

  const pointB = new THREE.PointLight(0xffd49c, 10, 8, 2);
  pointB.position.set(1.9, 2.7, 1.1);
  scene.add(pointB);

  const bathroomGlow = new THREE.PointLight(0xffc784, 6, 5, 2);
  bathroomGlow.position.set(2.9, 2.4, 2.5);
  scene.add(bathroomGlow);
}

export function createInteriorScene(room, floor) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xe8dfd1);
  scene.fog = new THREE.Fog(0xe8dfd1, 18, 42);

  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 90);
  const target = new THREE.Vector3(0.1, 1.25, -0.15);

  const mats = makeInteriorMaterials(room.type.accent);
  mats.city = new THREE.MeshBasicMaterial({ map: makeCityTexture(), toneMapped: false });
  mats.white = makeMaterial(0xf8f5ee, { roughness: 0.9 });
  mats.stoneLight = makeMaterial(0xe7dfd2, { roughness: 0.65 });

  const root = new THREE.Group();
  scene.add(root);

  addRoomLights(scene);
  addWoodFloor(root, mats);
  buildOuterWalls(root, mats, room);
  addBedArea(root, mats, room);
  addDeskAndStorage(root, mats, room);
  addSittingArea(root, mats, room);
  addBathroom(root, mats, room);
  addInteriorDetails(root, mats, room);

  // The city sits outside the window and gives the close-up some depth.
  addPlane(root, 7.6, 4.8, mats.city, 0.2, 2.2, -ROOM_D / 2 - 0.7);
  if (room.typeId === 'cornerStudio' || room.typeId === 'cornerSuite') {
    addPlane(root, 5.2, 3.2, mats.city, ROOM_W / 2 + 0.7, 2.1, -1.82, {
      rotation: { y: -Math.PI / 2 },
    });
  }

  // A soft place for the eye beyond the cutaway room.
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(42, 20),
    new THREE.MeshBasicMaterial({ color: 0xe8dfd1 })
  );
  backdrop.position.set(0, 3.0, -13);
  scene.add(backdrop);

  let currentTarget = target.clone();

  function getDefaultView(aspect) {
    if (aspect < 0.85) {
      return {
        position: new THREE.Vector3(0.35, 5.1, 15.4),
        target: new THREE.Vector3(0.2, 1.38, -0.25),
      };
    }
    if (aspect < 1.25) {
      return {
        position: new THREE.Vector3(0.55, 4.6, 12.0),
        target: new THREE.Vector3(0.15, 1.32, -0.2),
      };
    }
    return {
      position: new THREE.Vector3(0.7, 4.35, 10.3),
      target: new THREE.Vector3(0.08, 1.26, -0.18),
    };
  }

  function setCameraForAspect(aspect, instant = false) {
    const view = getDefaultView(aspect);
    camera.aspect = aspect;
    currentTarget.copy(view.target);
    camera.position.copy(view.position);
    camera.lookAt(view.target);
    camera.userData.defaultPosition = view.position.clone();
    camera.userData.defaultTarget = view.target.clone();
    camera.updateProjectionMatrix();
    return view;
  }

  setCameraForAspect(1.6, true);

  return {
    scene,
    camera,
    target,
    getDefaultView,
    setCameraForAspect,
    room,
    floor,
    root,
  };
}

export function disposeInterior(interior) {
  if (!interior) return;
  interior.scene.traverse((object) => {
    if (object.geometry) object.geometry.dispose();
    if (object.material) {
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (material.map) material.map.dispose();
        material.dispose();
      }
    }
  });
}
