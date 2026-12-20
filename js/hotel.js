import * as THREE from 'three';
import {
  BUILDING,
  FLOORS,
  ROOM_LAYOUT,
} from './data.js';
import {
  PALETTE,
  addBox,
  addCircle,
  addCone,
  addCylinder,
  addEdges,
  addFloor,
  addOutlineRect,
  addPlane,
  addSign,
  addSphere,
  addTorus,
  createCar,
  createChair,
  createLamp,
  createPlanter,
  createSunLounger,
  createTree,
  createUmbrella,
  makeBasicMaterial,
  makeMaterial,
} from './three-helpers.js';

const FLOOR_TOP = 0.09;
const WALL_BASE = 0.1;
const SHELL_HEIGHT = 3.1;

function createFloorPalette() {
  return {
    cream: makeMaterial(PALETTE.cream, { roughness: 0.92 }),
    creamLight: makeMaterial(PALETTE.creamLight, { roughness: 0.9 }),
    stone: makeMaterial(PALETTE.stone, { roughness: 0.88 }),
    stoneLight: makeMaterial(PALETTE.stoneLight, { roughness: 0.86 }),
    stoneDark: makeMaterial(0xb5a995, { roughness: 0.9 }),
    concrete: makeMaterial(PALETTE.concrete, { roughness: 0.94 }),
    concreteDark: makeMaterial(PALETTE.concreteDark, { roughness: 0.95 }),
    ink: makeMaterial(PALETTE.ink, { roughness: 0.8 }),
    inkSoft: makeMaterial(PALETTE.inkSoft, { roughness: 0.85 }),
    terracotta: makeMaterial(PALETTE.terracotta, { roughness: 0.84 }),
    terracottaDeep: makeMaterial(PALETTE.terracottaDeep, { roughness: 0.84 }),
    sage: makeMaterial(PALETTE.sage, { roughness: 0.9 }),
    sageLight: makeMaterial(PALETTE.sageLight, { roughness: 0.92 }),
    brass: makeMaterial(PALETTE.brass, { roughness: 0.32, metalness: 0.68 }),
    walnut: makeMaterial(PALETTE.walnut, { roughness: 0.76 }),
    wood: makeMaterial(PALETTE.wood, { roughness: 0.82 }),
    woodLight: makeMaterial(PALETTE.woodLight, { roughness: 0.78 }),
    linen: makeMaterial(PALETTE.linen, { roughness: 0.98 }),
    white: makeMaterial(PALETTE.white, { roughness: 0.93 }),
    upholstery: makeMaterial(0x8d9c8d, { roughness: 0.98 }),
    upholsteryWarm: makeMaterial(0xb99b82, { roughness: 0.98 }),
    shade: makeMaterial(0xe9d9bf, { roughness: 0.9, emissive: 0x5b3f20, emissiveIntensity: 0.1 }),
    glass: makeMaterial(PALETTE.glass, {
      roughness: 0.12,
      metalness: 0.12,
      transparent: true,
      opacity: 0.26,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    glassSoft: makeMaterial(0xc5d7d2, {
      roughness: 0.18,
      transparent: true,
      opacity: 0.18,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    frosted: makeMaterial(0xe7eeea, {
      roughness: 0.42,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    water: makeMaterial(PALETTE.water, {
      roughness: 0.15,
      metalness: 0.22,
      transparent: true,
      opacity: 0.86,
    }),
    carPaint: makeMaterial(0xcfc9bd, { roughness: 0.42, metalness: 0.28 }),
    headlight: makeMaterial(0xfff1c9, { emissive: 0xffd895, emissiveIntensity: 1.4, roughness: 0.2 }),
    tyre: makeMaterial(0x242824, { roughness: 0.94 }),
    planter: makeMaterial(0x7f7a6e, { roughness: 0.9 }),
    foliage: makeMaterial(0x4e6a50, { roughness: 0.96 }),
    foliageLight: makeMaterial(0x6e876a, { roughness: 0.96 }),
    canvas: makeMaterial(0xe5d8c2, { roughness: 0.95 }),
    trunk: makeMaterial(0x785943, { roughness: 0.95 }),
    runner: makeMaterial(0x9b6e57, { roughness: 0.98 }),
    tile: makeMaterial(0xd9d1c3, { roughness: 0.76 }),
    tileDark: makeMaterial(0xa9a89d, { roughness: 0.8 }),
    marble: makeMaterial(0xe9e1d3, { roughness: 0.5 }),
    terrazzo: makeMaterial(0xd3cabd, { roughness: 0.74 }),
    darkWood: makeMaterial(0x4d3a2f, { roughness: 0.8 }),
    metalDark: makeMaterial(0x3b453f, { roughness: 0.38, metalness: 0.58 }),
    lamp: makeMaterial(0xffd7a2, { emissive: 0xffc883, emissiveIntensity: 1.6, roughness: 0.3 }),
    tv: makeMaterial(0x151a18, { roughness: 0.2, metalness: 0.4 }),
    rug: makeMaterial(0xd2bfa6, { roughness: 1 }),
  };
}

function collectMaterials(group) {
  const set = new Set();
  group.traverse((object) => {
    if (!object.material) return;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    for (const material of materials) {
      if (!material.userData.__albaBase) {
        material.userData.__albaBase = {
          transparent: material.transparent,
          opacity: material.opacity,
          depthWrite: material.depthWrite,
          visible: material.visible,
        };
      }
      set.add(material);
    }
  });
  return [...set];
}

function addSlab(group, materials, options = {}) {
  addBox(group, 22.35, 0.2, 13.35, materials.stoneDark, 0, 0, 0);
  addBox(group, 22.5, 0.075, 13.5, materials.terracotta, 0, 0.075, 0);
  const inset = 0.22;
  addFloor(group, 22.05, 13.05, materials.creamLight, 0, FLOOR_TOP, 0);
  // A fine inset border makes the floor read as a drawing on screen.
  addBox(group, 21.95, 0.014, 0.035, materials.stone, 0, FLOOR_TOP + 0.008, -6.25);
  addBox(group, 21.95, 0.014, 0.035, materials.stone, 0, FLOOR_TOP + 0.008, 6.25);
  addBox(group, 0.035, 0.014, 12.55, materials.stone, -10.75, FLOOR_TOP + 0.008, 0);
  addBox(group, 0.035, 0.014, 12.55, materials.stone, 10.75, FLOOR_TOP + 0.008, 0);
  return inset;
}

function addWindowBay(parent, mats, x0, x1, z, facing = 1, options = {}) {
  const width = x1 - x0;
  const sill = options.sill ?? 0.5;
  const top = options.top ?? 2.95;
  const glassBottom = options.glassBottom ?? 0.72;
  const glassTop = options.glassTop ?? 2.58;
  const rotationY = facing > 0 ? 0 : Math.PI;

  addBox(parent, width, sill, 0.19, mats.stone, (x0 + x1) / 2, WALL_BASE + sill / 2, z);
  addBox(
    parent,
    width,
    top - glassTop,
    0.19,
    mats.cream,
    (x0 + x1) / 2,
    glassTop + (top - glassTop) / 2,
    z
  );
  addBox(
    parent,
    width,
    0.05,
    0.24,
    mats.inkSoft,
    (x0 + x1) / 2,
    WALL_BASE + glassBottom,
    z
  );
  addBox(
    parent,
    width,
    0.08,
    0.23,
    mats.inkSoft,
    (x0 + x1) / 2,
    WALL_BASE + glassTop,
    z
  );
  addPlane(
    parent,
    width - 0.26,
    glassTop - glassBottom - 0.08,
    mats.glass,
    (x0 + x1) / 2,
    WALL_BASE + (glassBottom + glassTop) / 2,
    z + facing * 0.005,
    { rotation: { y: rotationY } }
  );
  addBox(
    parent,
    0.055,
    glassTop - glassBottom,
    0.16,
    mats.inkSoft,
    (x0 + x1) / 2,
    WALL_BASE + (glassTop + glassBottom) / 2,
    z
  );
}

function addBalcony(parent, mats, x0, x1, side) {
  const width = x1 - x0;
  const z = side * 6.5;
  const depth = 0.85;
  const centerZ = z + side * depth * 0.5;
  addBox(parent, width - 0.28, 0.11, depth, mats.stoneLight, (x0 + x1) / 2, WALL_BASE + 0.1, centerZ);
  addPlane(
    parent,
    width - 0.55,
    0.78,
    mats.glassSoft,
    (x0 + x1) / 2,
    WALL_BASE + 0.54,
    z + side * (depth - 0.03),
    { rotation: { y: side > 0 ? 0 : Math.PI }, castShadow: false }
  );
  addBox(
    parent,
    width - 0.28,
    0.045,
    0.055,
    mats.brass,
    (x0 + x1) / 2,
    WALL_BASE + 0.95,
    z + side * (depth - 0.03)
  );
  for (const dx of [-1, 1]) {
    addBox(
      parent,
      0.055,
      0.78,
      0.055,
      mats.brass,
      (x0 + x1) / 2 + dx * (width - 0.55) / 2,
      WALL_BASE + 0.54,
      z + side * (depth - 0.03)
    );
  }
}

function buildGuestShell(floor, shell, mats) {
  const segments = ROOM_LAYOUT.segments;

  for (const side of [1, -1]) {
    const z = side * 6.5;
    for (const [x0, x1] of segments) {
      addWindowBay(shell, mats, x0 + 0.13, x1 - 0.13, z, side, {
        sill: 0.48,
        glassBottom: 0.7,
        glassTop: 2.5,
        top: 2.98,
      });
      addBox(shell, 0.24, 2.9, 0.28, mats.cream, x0, WALL_BASE + 1.45, z);
      if (side > 0) {
        addBalcony(shell, mats, x0 + 0.2, x1 - 0.2, side);
      } else {
        addBox(shell, x1 - x0 - 0.3, 0.055, 0.10, mats.brass, (x0 + x1) / 2, WALL_BASE + 0.98, z - 0.22);
      }
    }
    addBox(shell, 0.24, 2.9, 0.28, mats.cream, ROOM_LAYOUT.endX, WALL_BASE + 1.45, z);
  }

  for (const x of [-11, 11]) {
    addBox(shell, 0.2, 2.9, 13, mats.cream, x, WALL_BASE + 1.45, 0);
    for (const z of [-3.7, 0.2, 4.1]) {
      addPlane(
        shell,
        1.0,
        1.6,
        mats.glass,
        x + (x > 0 ? 0.105 : -0.105),
        WALL_BASE + 1.55,
        z,
        { rotation: { y: x > 0 ? Math.PI / 2 : -Math.PI / 2 } }
      );
      addBox(shell, 0.08, 1.68, 1.08, mats.inkSoft, x, WALL_BASE + 1.55, z);
      addPlane(
        shell,
        0.92,
        1.52,
        mats.glass,
        x + (x > 0 ? 0.13 : -0.13),
        WALL_BASE + 1.55,
        z,
        { rotation: { y: x > 0 ? Math.PI / 2 : -Math.PI / 2 } }
      );
    }
  }

  // Horizontal cornice and a shadow line between levels.
  addBox(shell, 22.55, 0.15, 13.55, mats.cream, 0, WALL_BASE + SHELL_HEIGHT - 0.07, 0);
  addBox(shell, 22.36, 0.09, 13.36, mats.terracottaDeep, 0, WALL_BASE + 0.04, 0);

  // A small floor plaque makes the stacked model legible from the front.
  addSign(shell, floor.code, 0.52, 0.31, 10.22, WALL_BASE + 2.78, 6.63, {
    texture: {
      width: 256,
      height: 144,
      font: '600 72px "Cormorant Garamond", Georgia, serif',
      color: '#f9f3e8',
      background: 'rgba(37,49,43,0.92)',
      letterSpacing: 2,
    },
  });
}

function buildGroundShell(floor, shell, mats) {
  // A glazed arrival frontage with a planted canopy.
  addBox(shell, 22, 0.32, 13, mats.stone, 0, WALL_BASE + 0.16, 0);

  const frontZ = 6.5;
  const doorWidth = 2.8;
  addBox(shell, 22, 0.4, 0.3, mats.stoneDark, 0, WALL_BASE + 0.2, frontZ);
  addBox(shell, 22, 0.38, 0.3, mats.ink, 0, WALL_BASE + 2.91, frontZ);

  const piers = [-11, -7.9, -4.2, 1.5, 4.9, 8.0, 11];
  for (const x of piers) {
    addBox(shell, 0.28, 2.75, 0.32, mats.cream, x, WALL_BASE + 1.4, frontZ);
  }

  for (let index = 0; index < piers.length - 1; index += 1) {
    const x0 = piers[index] + 0.16;
    const x1 = piers[index + 1] - 0.16;
    const isDoor = x0 < 1.5 && x1 > 1.5;
    addPlane(shell, x1 - x0, 2.42, mats.glass, (x0 + x1) / 2, WALL_BASE + 1.53, frontZ + 0.17, {
      rotation: { y: 0 },
    });
    addBox(shell, x1 - x0, 0.05, 0.12, mats.inkSoft, (x0 + x1) / 2, WALL_BASE + 1.53, frontZ + 0.17);
    if (!isDoor) {
      addBox(shell, x1 - x0, 0.05, 0.11, mats.inkSoft, (x0 + x1) / 2, WALL_BASE + 0.68, frontZ + 0.17);
    }
  }

  // Entrance doors and handles.
  addBox(shell, doorWidth, 2.32, 0.08, mats.glass, 1.95, WALL_BASE + 1.48, frontZ + 0.2);
  addBox(shell, 0.08, 2.38, 0.14, mats.inkSoft, 1.95, WALL_BASE + 1.5, frontZ + 0.2);
  addBox(shell, 0.07, 2.2, 0.12, mats.inkSoft, 1.95 - doorWidth / 2, WALL_BASE + 1.48, frontZ + 0.2);
  addBox(shell, 0.07, 2.2, 0.12, mats.inkSoft, 1.95 + doorWidth / 2, WALL_BASE + 1.48, frontZ + 0.2);
  for (const x of [1.45, 2.45]) {
    addBox(shell, 0.035, 0.4, 0.035, mats.brass, x, WALL_BASE + 1.25, frontZ + 0.28);
  }

  // Entry canopy.
  addBox(shell, 7.0, 0.18, 2.5, mats.stoneLight, 1.8, WALL_BASE + 2.94, 7.6);
  addBox(shell, 6.5, 0.055, 2.1, mats.brass, 1.8, WALL_BASE + 3.04, 7.6);
  for (const x of [-1.2, 4.8]) {
    addCylinder(shell, 0.07, 2.84, mats.inkSoft, x, WALL_BASE + 1.42, 8.62, { fine: true });
  }

  addSign(shell, 'ALBA', 3.6, 0.92, -3.0, WALL_BASE + 3.13, frontZ + 0.12, {
    texture: {
      width: 800,
      height: 220,
      font: '500 128px "Cormorant Garamond", Georgia, serif',
      color: '#2b342e',
      background: 'transparent',
      letterSpacing: 14,
    },
  });
  addSign(shell, 'HOUSE', 0.95, 0.24, -3.0, WALL_BASE + 2.72, frontZ + 0.11, {
    texture: {
      width: 320,
      height: 90,
      font: '600 40px "Manrope", Arial, sans-serif',
      color: '#8f4c33',
      background: 'transparent',
      letterSpacing: 7,
    },
  });

  // Side and rear stone volumes.
  for (const x of [-11, 11]) {
    addBox(shell, 0.3, 2.88, 13, mats.stone, x, WALL_BASE + 1.44, 0);
    for (const z of [-3.5, 0.3, 4.1]) {
      addBox(shell, 0.06, 1.5, 1.05, mats.inkSoft, x + (x > 0 ? 0.17 : -0.17), WALL_BASE + 1.6, z);
      addPlane(
        shell,
        0.9,
        1.34,
        mats.glass,
        x + (x > 0 ? 0.195 : -0.195),
        WALL_BASE + 1.6,
        z,
        { rotation: { y: x > 0 ? Math.PI / 2 : -Math.PI / 2 } }
      );
    }
  }
  addBox(shell, 22, 2.86, 0.28, mats.stone, 0, WALL_BASE + 1.43, -6.5);
  addBox(shell, 22.3, 0.14, 13.3, mats.cream, 0, WALL_BASE + SHELL_HEIGHT - 0.07, 0);

  // A few deep-set service windows at the back.
  for (const x of [-5.2, 0.2, 5.5]) {
    addPlane(shell, 1.35, 1.2, mats.glass, x, WALL_BASE + 1.9, -6.65, {
      rotation: { y: Math.PI },
    });
    addBox(shell, 1.45, 1.3, 0.08, mats.inkSoft, x, WALL_BASE + 1.9, -6.62);
    addPlane(shell, 1.3, 1.16, mats.glass, x, WALL_BASE + 1.9, -6.67, {
      rotation: { y: Math.PI },
    });
  }
}

function buildBasementShell(floor, shell, mats) {
  addBox(shell, 22, 2.86, 13, mats.concreteDark, 0, WALL_BASE + 1.43, 0);
  addBox(shell, 22.2, 0.12, 13.2, mats.stoneDark, 0, WALL_BASE + 2.9, 0);

  for (const x of [-9.4, -5.8, -2.2, 1.4, 5.0, 8.6]) {
    addBox(shell, 0.08, 0.42, 8.4, mats.concrete, x, WALL_BASE + 2.05, 2.05);
  }

  // Ventilation screens and a low planted face make the parking base readable.
  for (const x of [-6.8, -3.7, 3.1, 6.3, 9.2]) {
    for (let row = 0; row < 4; row += 1) {
      addBox(shell, 1.25, 0.055, 0.07, mats.inkSoft, x, WALL_BASE + 1.18 + row * 0.22, 6.58);
    }
  }
  addBox(shell, 22.2, 0.25, 0.22, mats.terracottaDeep, 0, WALL_BASE + 0.1, 6.55);
  addSign(shell, 'P', 0.5, 0.62, -0.1, WALL_BASE + 2.56, 6.62, {
    texture: {
      width: 200,
      height: 250,
      font: '600 150px "Cormorant Garamond", Georgia, serif',
      color: '#eee4d4',
      background: 'transparent',
    },
  });
}

function buildRooftopShell(floor, shell, mats) {
  const railY = WALL_BASE + 0.96;
  for (const [x0, x1, z, side] of [
    [-11, 11, 6.5, 1],
    [-11, 11, -6.5, -1],
  ]) {
    addPlane(shell, x1 - x0, 1.0, mats.glassSoft, 0, railY, z, {
      rotation: { y: side > 0 ? 0 : Math.PI },
    });
    addBox(shell, x1 - x0, 0.045, 0.06, mats.brass, 0, railY + 0.53, z);
    for (let x = x0; x <= x1; x += 2.75) {
      addBox(shell, 0.055, 1.0, 0.055, mats.brass, x, railY, z);
    }
  }
  for (const x of [-11, 11]) {
    addPlane(shell, 13, 1.0, mats.glassSoft, x, railY, 0, {
      rotation: { y: x > 0 ? Math.PI / 2 : -Math.PI / 2 },
    });
    addBox(shell, 0.045, 0.045, 13, mats.brass, x, railY + 0.53, 0);
    for (let z = -6.5; z <= 6.5; z += 2.6) {
      addBox(shell, 0.055, 1.0, 0.055, mats.brass, x, railY, z);
    }
  }

  for (const [x, z, w, d] of [
    [-9.8, 5.4, 2.0, 1.8],
    [9.6, 5.3, 2.0, 2.2],
    [-9.7, -4.8, 2.0, 2.0],
    [9.4, -4.9, 2.4, 2.2],
  ]) {
    addBox(shell, w, 0.42, d, mats.planter, x, WALL_BASE + 0.26, z);
    const plant = createPlanter(mats, 0.55, 0.48);
    plant.position.set(x, WALL_BASE + 0.43, z);
    shell.add(plant);
  }

  addSign(shell, 'ALBA', 2.9, 0.6, 8.8, WALL_BASE + 0.68, 6.56, {
    texture: {
      width: 820,
      height: 160,
      font: '500 100px "Cormorant Garamond", Georgia, serif',
      color: '#f6eedf',
      background: 'transparent',
      letterSpacing: 14,
    },
  });
}

function placePlanter(parent, mats, width, height, x, y, z) {
  const planter = createPlanter(mats, width, height);
  planter.position.set(x, y, z);
  parent.add(planter);
  return planter;
}

function addLowRoomShell(parent, mats) {
  const width = 4.44;
  const z = 2.48;

  addBox(parent, width, 0.42, 0.14, mats.stoneLight, 0, WALL_BASE + 0.21, z);
  addBox(parent, width, 0.08, 0.07, mats.brass, 0, WALL_BASE + 0.95, z);
  addPlane(parent, width - 0.08, 0.48, mats.frosted, 0, WALL_BASE + 0.67, z + 0.02, {
    rotation: { y: 0 },
  });
  for (const x of [-width / 2 + 0.15, 0, width / 2 - 0.15]) {
    addBox(parent, 0.045, 0.92, 0.045, mats.brass, x, WALL_BASE + 0.46, z);
  }
}

function addCorridorShell(parent, mats, room) {
  const x0 = -2.325;
  const x1 = 2.325;
  const z = -2.5;
  const doorWidth = 0.96;
  const doorStart = -1.96;
  const doorEnd = doorStart + doorWidth;

  addBox(parent, doorStart - x0, 1.0, 0.11, mats.creamLight, (x0 + doorStart) / 2, WALL_BASE + 0.5, z);
  addBox(parent, x1 - doorEnd, 1.0, 0.11, mats.creamLight, (doorEnd + x1) / 2, WALL_BASE + 0.5, z);
  addBox(parent, doorWidth + 0.16, 0.1, 0.14, mats.creamLight, (doorStart + doorEnd) / 2, WALL_BASE + 1.01, z);
  addBox(parent, 0.06, 0.84, 0.14, mats.walnut, doorStart - 0.04, WALL_BASE + 0.5, z);
  addBox(parent, 0.06, 0.84, 0.14, mats.walnut, doorEnd + 0.04, WALL_BASE + 0.5, z);

  // Door leaf, hinged open into the room.
  const doorPivot = new THREE.Group();
  doorPivot.position.set(doorStart, WALL_BASE + 0.48, z + 0.03);
  doorPivot.rotation.y = -0.66;
  addBox(doorPivot, doorWidth, 0.92, 0.055, mats.darkWood, doorWidth / 2, 0, 0);
  addSphere(doorPivot, 0.032, mats.brass, doorWidth - 0.12, 0.02, 0.06);
  parent.add(doorPivot);

  addBox(parent, 0.6, 0.055, 0.12, mats.terracotta, (doorStart + doorEnd) / 2, WALL_BASE + 0.03, z + 0.22);

  // Room number plaque on the corridor side.
  addSign(
    parent,
    String(room.number),
    0.42,
    0.2,
    (doorStart + doorEnd) / 2,
    WALL_BASE + 0.86,
    z - 0.07,
    {
      texture: {
        width: 300,
        height: 140,
        font: '600 72px "Manrope", Arial, sans-serif',
        color: '#f8f3ea',
        background: 'rgba(37,49,43,0.95)',
        letterSpacing: 2,
      },
      rotation: { y: Math.PI },
    }
  );
}

function addBed(parent, mats, x, zHead, width, depth, accentMaterial, options = {}) {
  const zCenter = zHead - depth / 2;
  addBox(parent, width, 0.24, depth, mats.darkWood, x, 0.3, zCenter);
  addBox(parent, width * 0.98, 0.19, depth * 0.96, mats.linen, x, 0.48, zCenter);
  addBox(parent, width * 0.95, 0.16, depth * 0.58, mats.white, x, 0.57, zCenter - depth * 0.11);
  addBox(parent, width * 0.92, 0.055, depth * 0.55, accentMaterial, x, 0.67, zCenter - depth * 0.18);
  addBox(parent, width * 0.97, 0.06, 0.48, accentMaterial, x, 0.68, zCenter + depth * 0.3);
  addBox(parent, width + 0.16, 0.78, 0.11, mats.upholstery, x, 0.67, zHead + 0.04);
  const pillowCount = options.twin ? 1 : 2;
  for (let i = 0; i < pillowCount; i += 1) {
    const offset = pillowCount === 1 ? 0 : (i === 0 ? -width * 0.22 : width * 0.22);
    addBox(parent, width * (pillowCount === 1 ? 0.58 : 0.42), 0.16, 0.42, mats.white, x + offset, 0.68, zHead - 0.38, {
      rotation: { x: -0.08 },
    });
  }
}

function addBathroom(parent, mats) {
  const x = -1.18;
  const z = -1.42;
  addFloor(parent, 2.1, 1.86, mats.tile, x, WALL_BASE + 0.012, z);
  addBox(parent, 2.12, 0.08, 0.06, mats.tileDark, x, WALL_BASE + 0.035, z + 0.92);
  addPlane(parent, 2.08, 0.94, mats.frosted, x, WALL_BASE + 0.51, z + 0.93, {
    rotation: { y: 0 },
  });
  addPlane(parent, 1.84, 0.94, mats.frosted, x + 1.03, WALL_BASE + 0.51, z, {
    rotation: { y: Math.PI / 2 },
  });
  addBox(parent, 0.04, 0.06, 1.82, mats.brass, x + 1.03, WALL_BASE + 0.97, z);

  // Vanity.
  addBox(parent, 0.72, 0.5, 0.34, mats.stoneLight, x - 0.69, WALL_BASE + 0.35, z - 0.5);
  addBox(parent, 0.68, 0.045, 0.32, mats.white, x - 0.69, WALL_BASE + 0.61, z - 0.5);
  addCylinder(parent, 0.14, 0.03, mats.brass, x - 0.69, WALL_BASE + 0.65, z - 0.5, { fine: true });
  addBox(parent, 0.58, 0.9, 0.035, mats.glass, x - 0.69, WALL_BASE + 1.24, z - 0.72);

  // Toilet.
  addBox(parent, 0.38, 0.34, 0.54, mats.white, x + 0.14, WALL_BASE + 0.28, z - 0.58);
  addBox(parent, 0.32, 0.48, 0.16, mats.white, x + 0.14, WALL_BASE + 0.38, z - 0.9);
  addCylinder(parent, 0.21, 0.12, mats.white, x + 0.14, WALL_BASE + 0.45, z - 0.57, { fine: true });

  // Shower.
  addFloor(parent, 0.78, 0.7, mats.tileDark, x + 0.47, WALL_BASE + 0.022, z + 0.52);
  addPlane(parent, 0.75, 0.96, mats.glassSoft, x + 0.07, WALL_BASE + 0.51, z + 0.52, {
    rotation: { y: Math.PI / 2 },
  });
  addCylinder(parent, 0.025, 0.85, mats.brass, x + 0.72, WALL_BASE + 0.62, z + 0.68, { fine: true });
  addCylinder(parent, 0.12, 0.035, mats.brass, x + 0.72, WALL_BASE + 1.04, z + 0.64, {
    rotation: { z: Math.PI / 2 },
    fine: true,
  });
  addSphere(parent, 0.026, mats.brass, x + 0.58, WALL_BASE + 1.04, z + 0.58);
}

function addGuestRoomFurniture(parent, mats, room) {
  const type = room.type;
  const accentMaterial = new THREE.MeshStandardMaterial({ color: type.accent, roughness: 0.92 });
  const twin = type.bed === 'Two singles';

  addFloor(parent, 4.44, 4.8, mats.wood, 0, WALL_BASE + 0.012, 0);
  addBox(parent, 4.46, 0.035, 0.06, mats.darkWood, 0, WALL_BASE + 0.035, -2.36);
  addBox(parent, 4.45, 0.035, 0.06, mats.darkWood, 0, WALL_BASE + 0.035, 2.36);

  // Bed(s), with the headboard against the window wall.
  if (twin) {
    addBed(parent, mats, -0.52, 2.24, 1.0, 2.04, accentMaterial, { twin: true });
    addBed(parent, mats, 0.58, 2.24, 1.0, 2.04, accentMaterial, { twin: true });
    addBox(parent, 0.48, 0.46, 0.52, mats.stoneLight, -1.24, 0.39, 1.06);
    addBox(parent, 0.48, 0.46, 0.52, mats.stoneLight, 1.3, 0.39, 1.06);
    createLamp(parent, mats, -1.24, 0.62, 1.06, { height: 0.34 });
    createLamp(parent, mats, 1.3, 0.62, 1.06, { height: 0.34 });
  } else {
    addBed(parent, mats, 0.36, 2.24, 1.86, 2.16, accentMaterial);
    addBox(parent, 0.44, 0.44, 0.5, mats.stoneLight, -0.87, 0.38, 1.0);
    addBox(parent, 0.44, 0.44, 0.5, mats.stoneLight, 1.6, 0.38, 1.0);
    createLamp(parent, mats, -0.87, 0.6, 1.0);
    createLamp(parent, mats, 1.6, 0.6, 1.0);
  }

  // Rug, desk, television and reading chair.
  addFloor(parent, 3.35, 3.75, mats.rug, 0.1, WALL_BASE + 0.022, 0.25);
  addBox(parent, 0.52, 0.045, 1.32, mats.woodLight, 1.94, 0.69, -0.63);
  addBox(parent, 0.08, 0.6, 0.08, mats.brass, 1.76, 0.38, -1.17);
  addBox(parent, 0.08, 0.6, 0.08, mats.brass, 2.12, 0.38, 0.0);
  createChair(parent, mats, 1.45, 0.08, -0.22, Math.PI * 0.76);
  addBox(parent, 0.06, 0.82, 1.24, mats.tv, -2.26, 1.11, 0.54);
  addBox(parent, 0.04, 0.52, 0.9, mats.glassSoft, -2.27, 1.12, 0.54);
  addBox(parent, 0.5, 1.35, 1.36, mats.wood, -2.02, 0.76, 1.33);
  addBox(parent, 0.5, 0.03, 1.36, mats.brass, -2.02, 1.45, 1.33);
  createChair(parent, mats, -1.46, 0.08, 0.42, Math.PI * 0.25, accentMaterial);
  placePlanter(parent, mats, 0.38, 0.38, -1.92, 0.08, 2.05);

  // Curtains and window dressing.
  addBox(parent, 4.2, 0.035, 0.07, mats.brass, 0, 1.19, 2.38);
  addBox(parent, 0.22, 1.03, 0.055, mats.linen, -2.05, 0.75, 2.32);
  addBox(parent, 0.22, 1.03, 0.055, mats.linen, 2.05, 0.75, 2.32);
  addBox(parent, 1.45, 0.08, 0.5, mats.upholsteryWarm, 0.3, 0.15, 2.22);

  addBathroom(parent, mats);
}

function addRoomWalls(parent, mats, room) {
  addCorridorShell(parent, mats, room);
  addLowRoomShell(parent, mats);
  for (const x of [-2.31, 2.31]) {
    addBox(parent, 0.09, 0.98, 4.98, mats.creamLight, x, WALL_BASE + 0.49, 0);
    addBox(parent, 0.11, 0.045, 4.96, mats.walnut, x, WALL_BASE + 0.99, 0);
  }
  addBox(parent, 4.66, 0.06, 0.07, mats.walnut, 0, WALL_BASE + 0.99, -2.5);
}

function buildGuestRoom(group, mats, room, floor) {
  const roomGroup = new THREE.Group();
  roomGroup.position.set(room.center.x, 0, room.center.z);
  roomGroup.rotation.y = room.side === 'back' ? Math.PI : 0;
  group.add(roomGroup);

  addGuestRoomFurniture(roomGroup, mats, room);
  addRoomWalls(roomGroup, mats, room);
  return roomGroup;
}

function buildCore(parent, mats, options = {}) {
  const xCenter = -9.3;
  const zCenter = 0;
  addFloor(parent, 3.0, 2.7, mats.tile, xCenter, WALL_BASE + 0.014, zCenter);
  addBox(parent, 0.1, 1.1, 2.7, mats.creamLight, -10.8, WALL_BASE + 0.55, zCenter);
  addBox(parent, 3.0, 1.1, 0.1, mats.creamLight, xCenter, WALL_BASE + 0.55, -1.35);
  addBox(parent, 3.0, 1.1, 0.1, mats.creamLight, xCenter, WALL_BASE + 0.55, 1.35);
  addBox(parent, 0.1, 1.1, 2.7, mats.creamLight, -7.8, WALL_BASE + 0.55, zCenter);

  // Two lift doors facing the corridor.
  for (const z of [-0.58, 0.58]) {
    addBox(parent, 0.12, 1.78, 0.76, mats.metalDark, -7.73, WALL_BASE + 0.9, z);
    addBox(parent, 0.05, 1.7, 0.03, mats.brass, -7.66, WALL_BASE + 0.9, z);
    addBox(parent, 0.02, 0.06, 0.24, mats.lamp, -7.64, WALL_BASE + 1.54, z);
  }

  // Stair flight inside the same compact service core.
  const stair = new THREE.Group();
  stair.position.set(-9.85, WALL_BASE + 0.07, 0.05);
  for (let i = 0; i < 9; i += 1) {
    addBox(stair, 1.4, 0.07, 0.22, mats.concrete, 0, i * 0.095, -1.05 + i * 0.22);
  }
  addBox(stair, 0.05, 0.9, 2.1, mats.inkSoft, -0.72, 0.46, 0.05);
  addBox(stair, 0.05, 0.9, 2.1, mats.inkSoft, 0.72, 0.46, 0.05);
  parent.add(stair);

  if (options.ground) {
    addSign(parent, 'LIFTS', 0.7, 0.16, -7.52, WALL_BASE + 1.78, 0.04, {
      texture: {
        width: 280,
        height: 80,
        font: '700 38px "Manrope", Arial, sans-serif',
        color: '#b96645',
        background: 'transparent',
        letterSpacing: 5,
      },
      rotation: { y: Math.PI / 2 },
    });
  }
}

function buildGuestLayout(group, floor, mats, labels, roomHitboxes) {
  // Corridor carpet.
  addFloor(group, 18.6, 2.62, mats.creamLight, 1.5, WALL_BASE + 0.012, 0);
  addFloor(group, 18.3, 0.95, mats.runner, 1.5, WALL_BASE + 0.022, 0);
  addBox(group, 18.3, 0.012, 0.025, mats.stoneLight, 1.5, WALL_BASE + 0.036, -0.5);
  addBox(group, 18.3, 0.012, 0.025, mats.stoneLight, 1.5, WALL_BASE + 0.036, 0.5);

  for (const room of floor.rooms) {
    const roomGroup = buildGuestRoom(group, mats, room, floor);
    roomGroup.userData.roomId = room.id;

    const hitbox = addBox(
      group,
      room.bounds.x1 - room.bounds.x0 - 0.1,
      1.45,
      room.bounds.z1 - room.bounds.z0 - 0.1,
      null,
      room.center.x,
      0.82,
      room.center.z,
      {}
    );
    hitbox.material = makeBasicMaterial(0xffffff, {
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    hitbox.userData = { roomId: room.id, floorId: floor.id, isRoomHitbox: true };
    hitbox.castShadow = false;
    hitbox.receiveShadow = false;
    roomHitboxes.push(hitbox);

    labels.push({
      id: `label-${room.id}`,
      kind: 'room',
      text: String(room.number),
      floorId: floor.id,
      roomId: room.id,
      position: new THREE.Vector3(room.center.x, floor.y + 1.62, room.center.z),
    });
  }

  buildCore(group, mats);

  // A slim console table and planter make the corridor feel used.
  addBox(group, 1.1, 0.055, 0.3, mats.walnut, 8.8, 0.73, 0.98);
  addBox(group, 0.06, 0.62, 0.06, mats.brass, 8.37, 0.4, 0.98);
  addBox(group, 0.06, 0.62, 0.06, mats.brass, 9.23, 0.4, 0.98);
  placePlanter(group, mats, 0.3, 0.3, 8.8, 0.76, 0.95);

  labels.push(
    { id: `label-corridor-${floor.id}`, kind: 'facility', text: 'Guest corridor', floorId: floor.id, position: new THREE.Vector3(2.7, floor.y + 1.45, 0) },
    { id: `label-lifts-${floor.id}`, kind: 'facility', text: 'Lifts', floorId: floor.id, position: new THREE.Vector3(-8.45, floor.y + 1.55, 0.02) },
    { id: `label-stairs-${floor.id}`, kind: 'facility', text: 'Stairs', floorId: floor.id, position: new THREE.Vector3(-9.85, floor.y + 1.55, -0.42) }
  );
}

function buildGroundLayout(group, floor, mats, labels) {
  addFloor(group, 12.4, 12.6, mats.marble, -1.65, WALL_BASE + 0.012, 0);
  addFloor(group, 6.1, 12.6, mats.terrazzo, 7.75, WALL_BASE + 0.012, 0);
  addFloor(group, 12.2, 4.8, mats.wood, -1.65, WALL_BASE + 0.018, 3.8);

  // Restrooms at the west edge.
  addFloor(group, 2.9, 4.55, mats.tile, -9.3, WALL_BASE + 0.02, -4.08);
  addBox(group, 0.11, 1.1, 4.6, mats.creamLight, -7.86, WALL_BASE + 0.55, -4.08);
  addBox(group, 2.9, 1.1, 0.11, mats.creamLight, -9.3, WALL_BASE + 0.55, -1.75);
  for (const z of [-5.58, -4.42, -3.26]) {
    addBox(group, 1.1, 0.88, 0.07, mats.wood, -9.65, WALL_BASE + 0.44, z);
    addBox(group, 0.05, 0.62, 0.07, mats.brass, -9.13, WALL_BASE + 0.64, z);
  }
  for (const x of [-10.55, -10.03, -9.51]) {
    addBox(group, 0.36, 0.46, 0.28, mats.white, x, WALL_BASE + 0.28, -2.24);
  }
  addBox(group, 1.9, 0.05, 0.36, mats.stoneLight, -9.3, WALL_BASE + 0.51, -2.24);

  buildCore(group, mats, { ground: true });

  // Reception.
  addBox(group, 3.7, 0.74, 0.6, mats.stoneLight, -2.15, WALL_BASE + 0.37, -4.42);
  addBox(group, 4.0, 0.09, 0.83, mats.darkWood, -2.15, WALL_BASE + 0.79, -4.42);
  addBox(group, 0.65, 0.61, 0.48, mats.stoneDark, -3.45, WALL_BASE + 0.32, -3.9);
  addBox(group, 0.42, 0.035, 0.56, mats.brass, -3.45, WALL_BASE + 0.65, -3.9);
  addBox(group, 4.5, 1.65, 0.35, mats.darkWood, -2.1, WALL_BASE + 1.1, -6.17);
  for (let ix = 0; ix < 6; ix += 1) {
    for (let iy = 0; iy < 4; iy += 1) {
      addBox(group, 0.48, 0.32, 0.18, mats.wood, -3.8 + ix * 0.67, 0.77 + iy * 0.38, -6.02);
    }
  }
  createLamp(group, mats, -3.85, 1.0, -4.4, { height: 0.5 });
  createLamp(group, mats, -0.55, 1.0, -4.4, { height: 0.5 });

  // Lobby lounge.
  addFloor(group, 4.9, 3.2, mats.rug, -4.4, WALL_BASE + 0.024, 2.0);
  addBox(group, 2.5, 0.74, 0.92, mats.upholstery, -4.55, WALL_BASE + 0.44, 0.88);
  addBox(group, 2.3, 0.42, 0.24, mats.upholstery, -4.55, WALL_BASE + 0.88, 0.55);
  addBox(group, 0.26, 0.42, 1.35, mats.upholstery, -5.7, WALL_BASE + 0.37, 1.86);
  addBox(group, 0.26, 0.42, 1.35, mats.upholstery, -3.4, WALL_BASE + 0.37, 1.86);
  addBox(group, 1.15, 0.32, 0.8, mats.walnut, -4.55, WALL_BASE + 0.23, 2.45);
  addBox(group, 1.0, 0.04, 0.68, mats.brass, -4.55, WALL_BASE + 0.41, 2.45);
  createChair(group, mats, -6.36, 0.08, 3.15, Math.PI * 0.38, mats.upholsteryWarm);
  createChair(group, mats, -2.9, 0.08, 3.15, Math.PI * -0.38, mats.upholsteryWarm);
  placePlanter(group, mats, 0.55, 0.55, -6.75, 0.08, 5.1);
  placePlanter(group, mats, 0.48, 0.5, 3.95, 0.08, 1.6);

  // Entrance table and a pendant over the lobby.
  addBox(group, 1.45, 0.06, 0.42, mats.stoneLight, 2.4, WALL_BASE + 0.72, 3.75);
  for (const x of [1.78, 3.02]) {
    addBox(group, 0.06, 0.66, 0.06, mats.brass, x, WALL_BASE + 0.36, 3.75);
  }
  placePlanter(group, mats, 0.3, 0.28, 2.4, 0.78, 3.75);
  addCylinder(group, 0.02, 1.2, mats.brass, 1.0, 2.6, 1.5, { fine: true });
  addCone(group, 0.38, 0.32, mats.shade, 1.0, 2.02, 1.5);
  addCylinder(group, 0.02, 1.15, mats.brass, -3.5, 2.62, 1.45, { fine: true });
  addCone(group, 0.34, 0.3, mats.shade, -3.5, 2.06, 1.45);

  // Café and bar.
  addBox(group, 0.11, 1.0, 3.8, mats.wood, 4.58, WALL_BASE + 0.5, -3.6);
  addBox(group, 3.4, 0.75, 0.65, mats.stoneLight, 8.75, WALL_BASE + 0.38, -4.55);
  addBox(group, 3.55, 0.07, 0.84, mats.darkWood, 8.75, WALL_BASE + 0.78, -4.55);
  addBox(group, 2.5, 1.1, 0.38, mats.wood, 8.7, WALL_BASE + 1.48, -6.13);
  for (let i = 0; i < 5; i += 1) {
    addCylinder(group, 0.08, 0.09, mats.white, 7.9 + i * 0.4, WALL_BASE + 2.08, -6.04, { fine: true });
  }
  for (const [x, z] of [
    [7.0, 1.35],
    [8.85, 0.35],
    [7.2, -1.65],
    [9.35, -1.0],
    [6.75, 3.2],
  ]) {
    addCylinder(group, 0.5, 0.06, mats.woodLight, x, WALL_BASE + 0.62, z, { fine: true });
    addCylinder(group, 0.055, 0.57, mats.brass, x, WALL_BASE + 0.3, z, { fine: true });
    createChair(group, mats, x - 0.72, 0.08, z, Math.PI / 2);
    createChair(group, mats, x + 0.72, 0.08, z, -Math.PI / 2);
  }
  addCylinder(group, 0.018, 1.2, mats.brass, 7.1, 2.47, 1.35, { fine: true });
  addCone(group, 0.22, 0.24, mats.shade, 7.1, 1.82, 1.35);
  addCylinder(group, 0.018, 1.24, mats.brass, 8.8, 2.48, 0.35, { fine: true });
  addCone(group, 0.22, 0.24, mats.shade, 8.8, 1.83, 0.35);
  addBox(group, 0.9, 0.06, 0.55, mats.woodLight, 10.0, WALL_BASE + 0.72, 2.05);
  addBox(group, 0.07, 0.67, 0.07, mats.brass, 9.62, WALL_BASE + 0.34, 2.05);
  addBox(group, 0.07, 0.67, 0.07, mats.brass, 10.38, WALL_BASE + 0.34, 2.05);

  // Low window sill around the open ground plan.
  for (const side of [1, -1]) {
    addBox(group, 21.9, 0.36, 0.12, mats.stoneLight, 0, WALL_BASE + 0.18, side * 6.36);
    addBox(group, 21.9, 0.055, 0.06, mats.brass, 0, WALL_BASE + 0.43, side * 6.36);
  }

  labels.push(
    { id: 'label-lobby', kind: 'facility', text: 'Lobby lounge', floorId: floor.id, position: new THREE.Vector3(-4.4, floor.y + 1.2, 2.0) },
    { id: 'label-reception', kind: 'facility', text: 'Reception', floorId: floor.id, position: new THREE.Vector3(-2.1, floor.y + 1.2, -4.35) },
    { id: 'label-cafe', kind: 'facility', text: 'Café & bar', floorId: floor.id, position: new THREE.Vector3(8.0, floor.y + 1.2, -2.1) },
    { id: 'label-restrooms', kind: 'facility', text: 'Restrooms', floorId: floor.id, position: new THREE.Vector3(-9.3, floor.y + 1.2, -4.0) },
    { id: 'label-lifts-ground', kind: 'facility', text: 'Lifts', floorId: floor.id, position: new THREE.Vector3(-8.45, floor.y + 1.4, 0.0) },
    { id: 'label-stairs-ground', kind: 'facility', text: 'Stairs', floorId: floor.id, position: new THREE.Vector3(-9.85, floor.y + 1.4, -0.5) },
    { id: 'label-entry', kind: 'facility', text: 'Entrance', floorId: floor.id, position: new THREE.Vector3(1.95, floor.y + 1.15, 6.05) }
  );
}

function buildBasementLayout(group, floor, mats, labels) {
  addFloor(group, 21.9, 12.9, mats.concreteDark, 0, WALL_BASE + 0.012, 0);

  // Painted parking lines.
  for (const z of [-4.85, 4.85]) {
    for (const x of [-7.0, -2.4, 2.2, 6.8]) {
      addBox(group, 0.06, 0.014, 4.4, mats.creamLight, x, WALL_BASE + 0.02, z);
    }
    addBox(group, 13.9, 0.014, 0.06, mats.creamLight, 0, WALL_BASE + 0.02, z);
  }
  for (const x of [-8.85, 8.55]) {
    addBox(group, 0.06, 0.014, 9.8, mats.creamLight, x, WALL_BASE + 0.02, 0);
  }

  const carColors = [0xc5b8a2, 0x7d8c85, 0xd8d4c8, 0xa06d57, 0x8b9397, 0xbab3a6];
  const positions = [
    [-6.95, 4.0, 0, carColors[0]],
    [-2.05, 4.0, 0, carColors[1]],
    [2.85, 4.0, 0, carColors[2]],
    [-6.95, -4.0, Math.PI, carColors[3]],
    [-2.05, -4.0, Math.PI, carColors[4]],
    [2.85, -4.0, Math.PI, carColors[5]],
    [7.55, 3.75, Math.PI / 2, carColors[1]],
    [7.55, -3.75, -Math.PI / 2, carColors[2]],
  ];
  for (const [x, z, rotation, color] of positions) {
    const car = createCar(mats, color);
    car.position.set(x, WALL_BASE + 0.035, z);
    car.rotation.y = rotation;
    car.scale.setScalar(0.88);
    group.add(car);
  }

  for (const x of [-4.2, 0.6, 5.4]) {
    for (const z of [-2.9, 2.9]) {
      addBox(group, 0.35, 2.1, 0.35, mats.concrete, x, WALL_BASE + 1.05, z);
      addBox(group, 0.38, 0.08, 0.38, mats.terracotta, x, WALL_BASE + 0.06, z);
    }
  }

  // Lift/stair core and a marked ramp mouth.
  buildCore(group, mats);
  addBox(group, 5.0, 0.02, 2.1, mats.inkSoft, 5.7, WALL_BASE + 0.03, -5.15);
  for (let i = 0; i < 6; i += 1) {
    addBox(group, 0.42, 0.012, 0.08, mats.creamLight, 4.35 + i * 0.52, WALL_BASE + 0.04, -5.15);
  }
  for (const z of [-4.2, 4.2]) {
    addBox(group, 1.2, 0.9, 0.45, mats.stoneLight, 10.2, WALL_BASE + 0.47, z);
    addBox(group, 0.55, 0.58, 0.04, mats.tv, 10.2, WALL_BASE + 0.55, z + (z > 0 ? -0.24 : 0.24));
    addBox(group, 0.04, 0.1, 0.04, mats.lamp, 10.44, WALL_BASE + 0.88, z);
  }
  addBox(group, 0.35, 1.1, 1.1, mats.concrete, 9.4, WALL_BASE + 0.55, 0);

  labels.push(
    { id: 'label-parking', kind: 'facility', text: 'Parking bays', floorId: floor.id, position: new THREE.Vector3(0.0, floor.y + 1.16, 0.0) },
    { id: 'label-ramp', kind: 'facility', text: 'Ramp up', floorId: floor.id, position: new THREE.Vector3(5.7, floor.y + 1.12, -5.15) },
    { id: 'label-ev', kind: 'facility', text: 'EV charging', floorId: floor.id, position: new THREE.Vector3(10.15, floor.y + 1.15, 2.7) },
    { id: 'label-lifts-b', kind: 'facility', text: 'Lift lobby', floorId: floor.id, position: new THREE.Vector3(-8.45, floor.y + 1.4, 0.0) },
    { id: 'label-stairs-b', kind: 'facility', text: 'Stairs', floorId: floor.id, position: new THREE.Vector3(-9.85, floor.y + 1.4, -0.5) }
  );
}

function buildRooftopLayout(group, floor, mats, labels) {
  addFloor(group, 22.05, 13.05, mats.creamLight, 0, WALL_BASE + 0.02, 0);
  addFloor(group, 14.2, 9.9, mats.woodLight, 1.2, WALL_BASE + 0.026, -0.4);
  addFloor(group, 5.8, 8.4, mats.stone, -7.2, WALL_BASE + 0.026, -1.55);

  // Pool with stone coping and a small entry step.
  addBox(group, 5.9, 0.13, 6.3, mats.stoneLight, 5.15, WALL_BASE + 0.08, -0.15);
  addBox(group, 5.22, 0.09, 5.62, mats.water, 5.15, WALL_BASE + 0.15, -0.15);
  addBox(group, 1.45, 0.06, 1.45, mats.stoneLight, 3.32, WALL_BASE + 0.23, 1.45);
  addPlane(group, 5.0, 5.4, mats.glassSoft, 5.15, WALL_BASE + 0.205, -0.15, {
    rotation: { x: -Math.PI / 2 },
  });
  for (const z of [-2.95, 2.65]) {
    addBox(group, 5.8, 0.05, 0.12, mats.brass, 5.15, WALL_BASE + 0.22, z);
  }
  for (const x of [2.3, 8.0]) {
    addBox(group, 0.12, 0.05, 6.2, mats.brass, x, WALL_BASE + 0.22, -0.15);
  }

  // Sun loungers and umbrellas.
  const loungerXs = [-1.2, 0.55, 2.3, 4.05];
  for (const x of loungerXs) {
    createSunLounger(group, mats, x, WALL_BASE + 0.04, 4.45, 0);
  }
  createUmbrella(group, mats, 0.85, WALL_BASE + 0.05, 5.35);
  createUmbrella(group, mats, 3.7, WALL_BASE + 0.05, 5.35);

  // Terrace bar under a slatted pergola.
  addBox(group, 4.55, 0.9, 0.65, mats.stoneDark, -7.25, WALL_BASE + 0.46, -3.75);
  addBox(group, 4.75, 0.07, 0.85, mats.darkWood, -7.25, WALL_BASE + 0.94, -3.75);
  addBox(group, 3.45, 1.1, 0.35, mats.wood, -7.25, WALL_BASE + 1.46, -6.1);
  for (let i = 0; i < 5; i += 1) {
    addCylinder(group, 0.06, 0.08, mats.white, -8.45 + i * 0.6, WALL_BASE + 2.0, -6.02, { fine: true });
  }
  for (const x of [-9.1, -5.4]) {
    addCylinder(group, 0.08, 2.5, mats.inkSoft, x, WALL_BASE + 1.27, -5.75, { fine: true });
  }
  for (let i = 0; i < 7; i += 1) {
    addBox(group, 0.08, 0.07, 3.7, mats.woodLight, -9.1 + i * 0.62, WALL_BASE + 2.53, -5.75);
  }
  for (const x of [-8.25, -7.25, -6.25]) {
    addCylinder(group, 0.28, 0.62, mats.woodLight, x, WALL_BASE + 0.34, -2.75, { fine: true });
    addCylinder(group, 0.12, 0.08, mats.upholsteryWarm, x, WALL_BASE + 0.69, -2.75, { fine: true });
  }
  createLamp(group, mats, -8.95, 1.02, -3.75, { height: 0.3 });
  createLamp(group, mats, -5.55, 1.02, -3.75, { height: 0.3 });

  // More planting and a small outdoor shower.
  placePlanter(group, mats, 0.65, 0.62, -9.55, 0.1, 1.0);
  placePlanter(group, mats, 0.55, 0.55, -9.55, 0.1, 2.8);
  placePlanter(group, mats, 0.5, 0.5, 9.75, 0.1, 4.8);
  for (const x of [8.8, 9.6]) {
    addBox(group, 0.08, 2.2, 0.08, mats.brass, x, 1.2, 4.2);
  }
  addPlane(group, 1.2, 2.1, mats.glassSoft, 9.2, 1.15, 4.2, { rotation: { y: Math.PI / 2 } });
  addCylinder(group, 0.025, 1.7, mats.brass, 9.0, 1.9, 4.38, { fine: true });
  addCylinder(group, 0.01, 0.2, mats.brass, 9.0, 2.7, 4.38, { fine: true });

  buildCore(group, mats);

  labels.push(
    { id: 'label-pool', kind: 'facility', text: 'Plunge pool', floorId: floor.id, position: new THREE.Vector3(5.15, floor.y + 1.15, 0.0) },
    { id: 'label-bar', kind: 'facility', text: 'Terrace bar', floorId: floor.id, position: new THREE.Vector3(-7.25, floor.y + 1.15, -3.75) },
    { id: 'label-loungers', kind: 'facility', text: 'Sun deck', floorId: floor.id, position: new THREE.Vector3(1.4, floor.y + 1.15, 4.45) },
    { id: 'label-shower', kind: 'facility', text: 'Shower', floorId: floor.id, position: new THREE.Vector3(9.2, floor.y + 1.15, 4.2) },
    { id: 'label-lifts-r', kind: 'facility', text: 'Lifts', floorId: floor.id, position: new THREE.Vector3(-8.45, floor.y + 1.4, 0.0) },
    { id: 'label-stairs-r', kind: 'facility', text: 'Stairs', floorId: floor.id, position: new THREE.Vector3(-9.85, floor.y + 1.4, -0.5) }
  );
}

function createFloor(floor) {
  const group = new THREE.Group();
  group.name = `floor-${floor.id}`;
  group.position.y = floor.y;

  const shellMats = createFloorPalette();
  const layoutMats = createFloorPalette();
  const shell = new THREE.Group();
  shell.name = `${floor.id}-shell`;
  const layout = new THREE.Group();
  layout.name = `${floor.id}-layout`;
  group.add(shell, layout);

  addSlab(group, layoutMats);

  const labels = [];
  const roomHitboxes = [];

  if (floor.kind === 'guest') {
    buildGuestShell(floor, shell, shellMats);
    buildGuestLayout(layout, floor, layoutMats, labels, roomHitboxes);
  } else if (floor.kind === 'ground') {
    buildGroundShell(floor, shell, shellMats);
    buildGroundLayout(layout, floor, layoutMats, labels);
  } else if (floor.kind === 'basement') {
    buildBasementShell(floor, shell, shellMats);
    buildBasementLayout(layout, floor, layoutMats, labels);
  } else if (floor.kind === 'rooftop') {
    buildRooftopShell(floor, shell, shellMats);
    buildRooftopLayout(layout, floor, layoutMats, labels);
  }

  group.userData = {
    floorId: floor.id,
    floor,
    shell,
    layout,
    shellMaterials: collectMaterials(shell),
    layoutMaterials: collectMaterials(layout),
    allMaterials: [...new Set([...collectMaterials(shell), ...collectMaterials(layout)])],
    labels,
  };

  // Base shadow-catching plane in the floor's own group.
  const shadowPlane = addFloor(group, 21.6, 12.6, new THREE.ShadowMaterial({ color: 0x596052, opacity: 0.2 }), 0, FLOOR_TOP + 0.001, 0);
  shadowPlane.receiveShadow = true;

  return { group, labels, roomHitboxes };
}

function buildExteriorCore(mats) {
  const group = new THREE.Group();
  addBox(group, 3.28, BUILDING.height + 0.35, 3.0, mats.ink, -9.35, BUILDING.height / 2, 0);
  addBox(group, 3.45, 0.18, 3.15, mats.brass, -9.35, BUILDING.height + 0.24, 0);
  addBox(group, 0.06, BUILDING.height - 0.3, 0.55, mats.glassSoft, -7.72, BUILDING.height / 2, 1.02);
  addBox(group, 0.06, BUILDING.height - 0.3, 0.55, mats.glassSoft, -7.72, BUILDING.height / 2, -1.02);
  addSign(group, 'ALBA', 1.55, 0.45, -7.68, 18.0, 0, {
    texture: {
      width: 600,
      height: 170,
      font: '500 110px "Cormorant Garamond", Georgia, serif',
      color: '#d9c49a',
      background: 'transparent',
      letterSpacing: 10,
    },
    rotation: { y: Math.PI / 2 },
  });
  addSign(group, 'B1  ·  G  ·  01  ·  02  ·  03', 0.42, 5.0, -7.67, 10.0, 0, {
    texture: {
      width: 170,
      height: 900,
      font: '600 32px "Manrope", Arial, sans-serif',
      color: 'rgba(217,196,154,0.75)',
      background: 'transparent',
      letterSpacing: 2,
    },
    rotation: { y: Math.PI / 2, z: -Math.PI / 2 },
  });
  return group;
}

function buildEnvironment(mats) {
  const group = new THREE.Group();

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(36, 80),
    makeMaterial(0xded7c8, { roughness: 1 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.22;
  ground.receiveShadow = true;
  group.add(ground);

  const lawn = new THREE.Mesh(
    new THREE.CircleGeometry(24, 72),
    makeMaterial(0xc8d0bd, { roughness: 1 })
  );
  lawn.rotation.x = -Math.PI / 2;
  lawn.position.y = -0.195;
  lawn.receiveShadow = true;
  group.add(lawn);

  addCircle(group, 16.8, mats.creamLight, 0, -0.188, 0);

  // Entry path and plaza.
  addPlane(group, 4.7, 20, mats.stoneLight, 1.4, -0.184, 16.2, {
    rotation: { x: -Math.PI / 2 },
  });
  addPlane(group, 12.5, 8.7, mats.stone, 1.0, -0.18, 11.1, {
    rotation: { x: -Math.PI / 2 },
  });
  for (let i = 0; i < 8; i += 1) {
    addBox(group, 0.04, 0.012, 5.0, mats.stoneDark, -4.3 + i * 1.4, -0.174, 11.1);
  }

  // A low garden ring and trees.
  for (const [x, z, scale] of [
    [-16.5, 8.5, 1.0],
    [16.4, 8.0, 1.1],
    [-18.6, -4.2, 1.25],
    [18.2, -6.2, 0.95],
    [-12.8, -14.2, 1.0],
    [9.6, -15.8, 1.2],
    [19.0, 13.5, 0.8],
  ]) {
    const tree = createTree(mats, scale);
    tree.position.set(x, -0.2, z);
    group.add(tree);
  }

  for (const [x, z, w, d] of [
    [-13.6, 3.8, 1.8, 4.7],
    [13.7, 2.2, 1.8, 5.8],
    [-12.2, -8.7, 4.7, 1.3],
    [12.4, -9.2, 4.4, 1.3],
  ]) {
    addBox(group, w, 0.55, d, mats.foliage, x, 0.05, z);
    addBox(group, w + 0.08, 0.12, d + 0.08, mats.creamLight, x, -0.15, z);
  }

  // Benches.
  for (const [x, z, rotation] of [
    [-8.2, 13.4, 0],
    [10.9, 12.2, 0.2],
  ]) {
    const bench = new THREE.Group();
    addBox(bench, 2.2, 0.1, 0.48, mats.woodLight, 0, 0.45, 0);
    addBox(bench, 2.2, 0.35, 0.09, mats.woodLight, 0, 0.7, -0.2);
    for (const xOff of [-0.8, 0.8]) {
      addBox(bench, 0.08, 0.42, 0.38, mats.inkSoft, xOff, 0.2, 0);
    }
    bench.position.set(x, -0.18, z);
    bench.rotation.y = rotation;
    group.add(bench);
  }

  // Distant, intentionally abstract city volumes.
  const cityMaterial = makeMaterial(0xd3cbbd, { roughness: 1 });
  const cityMaterial2 = makeMaterial(0xc2c8bd, { roughness: 1 });
  for (const [x, z, w, h, d, material] of [
    [-35, -33, 13, 20, 10, cityMaterial],
    [-19, -38, 10, 29, 12, cityMaterial2],
    [-3, -43, 15, 16, 11, cityMaterial],
    [14, -38, 11, 24, 10, cityMaterial2],
    [31, -34, 16, 19, 12, cityMaterial],
    [45, -25, 10, 27, 13, cityMaterial2],
  ]) {
    addBox(group, w, h, d, material, x, h / 2 - 0.4, z, { castShadow: false, receiveShadow: false });
  }

  // A simple compass line motif on the plaza.
  addCircle(group, 6.4, mats.stone, 1.2, -0.172, 13.2);
  addCircle(group, 5.9, mats.creamLight, 1.2, -0.17, 13.2);
  addTorus(group, 5.9, 0.04, mats.stone, 1.2, -0.16, 13.2, {
    rotation: { x: -Math.PI / 2 },
    castShadow: false,
  });

  return group;
}

export function buildHotelWorld() {
  const root = new THREE.Group();
  root.name = 'alba-hotel';
  const environmentMats = createFloorPalette();
  const environment = buildEnvironment(environmentMats);
  environment.name = 'landscape';
  root.add(environment);

  const floorGroups = {};
  const floorHitboxes = [];
  const roomHitboxes = [];
  const labels = [];
  const interactiveRooms = {};

  for (const floor of FLOORS) {
    const result = createFloor(floor);
    root.add(result.group);
    floorGroups[floor.id] = result.group;
    labels.push(...result.labels);
    roomHitboxes.push(...result.roomHitboxes);
    for (const room of floor.rooms || []) {
      interactiveRooms[room.id] = result.group;
    }

    const hitbox = addBox(
      root,
      22.35,
      3.15,
      13.35,
      makeBasicMaterial(0xffffff, { transparent: true, opacity: 0, depthWrite: false }),
      0,
      floor.y + 1.58,
      0
    );
    hitbox.userData = { floorId: floor.id, isFloorHitbox: true };
    hitbox.castShadow = false;
    hitbox.receiveShadow = false;
    floorHitboxes.push(hitbox);
  }

  const exteriorCore = buildExteriorCore(environmentMats);
  exteriorCore.name = 'exterior-core';
  root.add(exteriorCore);
  environment.userData = { exteriorCore };

  const hoverFrame = createFloorFrame(0xd1a15f, 0.8);
  hoverFrame.visible = false;
  root.add(hoverFrame);

  const selectedFrame = createFloorFrame(PALETTE.terracotta, 0.55);
  selectedFrame.visible = false;
  root.add(selectedFrame);

  const roomFrame = new THREE.Group();
  const roomFrameOutline = addOutlineRect(
    roomFrame,
    4.65,
    5.0,
    1.1,
    new THREE.LineBasicMaterial({ color: PALETTE.terracotta, transparent: true, opacity: 0.95 }),
    0,
    0.58,
    0
  );
  roomFrameOutline.renderOrder = 5;
  const roomFrameFloor = addPlane(
    roomFrame,
    4.54,
    4.89,
    new THREE.MeshBasicMaterial({ color: PALETTE.terracotta, transparent: true, opacity: 0.12, depthWrite: false }),
    0,
    0.12,
    0,
    { rotation: { x: -Math.PI / 2 } }
  );
  roomFrameFloor.renderOrder = 3;
  roomFrame.visible = false;
  root.add(roomFrame);

  const roomHover = addPlane(
    root,
    4.5,
    4.85,
    new THREE.MeshBasicMaterial({ color: PALETTE.terracotta, transparent: true, opacity: 0.1, depthWrite: false }),
    0,
    0,
    0,
    { rotation: { x: -Math.PI / 2 } }
  );
  roomHover.visible = false;
  roomHover.renderOrder = 3;

  return {
    root,
    environment,
    environmentMaterials: collectMaterials(environment),
    exteriorCore,
    exteriorMaterials: collectMaterials(exteriorCore),
    floorGroups,
    floorHitboxes,
    roomHitboxes,
    labels,
    hoverFrame,
    selectedFrame,
    roomFrame,
    roomHover,
  };
}

function createFloorFrame(color, opacity) {
  const group = new THREE.Group();
  const material = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthTest: true,
  });
  addOutlineRect(group, 22.6, 13.6, 3.16, material, 0, 1.58, 0);
  const topLine = new THREE.Mesh(
    new THREE.PlaneGeometry(22.65, 13.65),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })
  );
  topLine.rotation.x = -Math.PI / 2;
  topLine.position.y = 0.12;
  group.add(topLine);
  return group;
}

export function setGroupOpacity(group, factor) {
  const materials = group.userData?.allMaterials || [];
  for (const material of materials) {
    const base = material.userData.__albaBase || {
      transparent: material.transparent,
      opacity: material.opacity,
      depthWrite: material.depthWrite,
    };
    material.transparent = true;
    material.opacity = base.opacity * factor;
    material.depthWrite = factor > 0.35 ? base.depthWrite : false;
    material.needsUpdate = true;
  }
}

export function resetGroupOpacity(group) {
  const materials = group.userData?.allMaterials || [];
  for (const material of materials) {
    const base = material.userData.__albaBase;
    if (!base) continue;
    material.transparent = base.transparent;
    material.opacity = base.opacity;
    material.depthWrite = base.depthWrite;
    material.needsUpdate = true;
  }
}

export function setMaterialGroupOpacity(materials, factor) {
  for (const material of materials) {
    const base = material.userData.__albaBase || {
      transparent: material.transparent,
      opacity: material.opacity,
      depthWrite: material.depthWrite,
    };
    const shouldBeTransparent = factor < 0.999 ? true : base.transparent;
    const nextDepthWrite = factor > 0.35 ? base.depthWrite : false;
    let needsUpdate = false;
    if (material.transparent !== shouldBeTransparent) {
      material.transparent = shouldBeTransparent;
      needsUpdate = true;
    }
    if (material.depthWrite !== nextDepthWrite) {
      material.depthWrite = nextDepthWrite;
      needsUpdate = true;
    }
    material.opacity = base.opacity * factor;
    if (needsUpdate) material.needsUpdate = true;
  }
}

export function resetMaterialGroupOpacity(materials) {
  for (const material of materials) {
    const base = material.userData.__albaBase;
    if (!base) continue;
    const needsUpdate =
      material.transparent !== base.transparent ||
      material.opacity !== base.opacity ||
      material.depthWrite !== base.depthWrite;
    material.transparent = base.transparent;
    material.opacity = base.opacity;
    material.depthWrite = base.depthWrite;
    if (needsUpdate) material.needsUpdate = true;
  }
}
