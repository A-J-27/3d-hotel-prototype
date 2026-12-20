export const FLOOR_HEIGHT = 3.2;
export const BUILDING = {
  width: 22,
  depth: 13,
  height: FLOOR_HEIGHT * 6,
  halfWidth: 11,
  halfDepth: 6.5,
};

export const ROOM_LAYOUT = {
  startX: -7.8,
  endX: 10.8,
  corridorHalf: 1.35,
  exteriorZ: 6.35,
  segments: [
    [-7.8, -3.15],
    [-3.15, 1.5],
    [1.5, 6.15],
    [6.15, 10.8],
  ],
};

export const ROOM_TYPES = {
  deluxeKing: {
    id: 'deluxeKing',
    name: 'Deluxe King',
    short: 'Deluxe',
    bed: 'King',
    accent: '#b96b4b',
    description:
      'A calm king room with an upholstered reading chair, a generous desk and a deep soaking bath.',
    features: ['King bed', 'Reading chair', 'Deep bath'],
    bath: 'Deep bath',
  },
  gardenTwin: {
    id: 'gardenTwin',
    name: 'Garden Twin',
    short: 'Twin',
    bed: 'Two singles',
    accent: '#72887b',
    description:
      'Two comfortable single beds, a window bench and a bright bathroom with a walk-in rain shower.',
    features: ['Two single beds', 'Window bench', 'Rain shower'],
    bath: 'Rain shower',
  },
  courtyardKing: {
    id: 'courtyardKing',
    name: 'Courtyard King',
    short: 'Courtyard',
    bed: 'King',
    accent: '#b39155',
    description:
      'A quieter king room with a soft lounge corner, bespoke joinery and a bathroom finished in warm stone.',
    features: ['King bed', 'Lounge corner', 'Stone bath'],
    bath: 'Stone bath',
  },
  cornerStudio: {
    id: 'cornerStudio',
    name: 'Corner Studio',
    short: 'Studio',
    bed: 'King',
    accent: '#7b8b97',
    description:
      'A light-filled corner room with an L-shaped window seat, a small sitting area and a separate bathing nook.',
    features: ['King bed', 'Corner windows', 'Sitting area'],
    bath: 'Bathing nook',
  },
  cornerSuite: {
    id: 'cornerSuite',
    name: 'Corner Suite',
    short: 'Suite',
    bed: 'King',
    accent: '#9d6f65',
    description:
      'The most spacious room shown, with a sofa, a reading table, a freestanding tub and a wide corner outlook.',
    features: ['King bed', 'Sofa', 'Freestanding tub'],
    bath: 'Freestanding tub',
  },
};

const TYPE_BY_INDEX = [
  'deluxeKing',
  'gardenTwin',
  'deluxeKing',
  'cornerStudio',
  'courtyardKing',
  'gardenTwin',
  'courtyardKing',
  'cornerSuite',
];

const LEVEL_DETAILS = {
  1: {
    description:
      'The first guest level holds eight illustrative rooms around a single quiet corridor, with lift and stair access at the west end.',
    facilities: ['8 sample rooms', 'Guest corridor', 'Lift lobby', 'Linen store'],
  },
  2: {
    description:
      'A second floor of sample guest rooms, shown with the same compact corridor and central service core.',
    facilities: ['8 sample rooms', 'Guest corridor', 'Lift lobby', 'Housekeeping'],
  },
  3: {
    description:
      'The top guest level gathers eight sample rooms, including the corner suite used for the close-up room study.',
    facilities: ['8 sample rooms', 'Guest corridor', 'Lift lobby', 'Corner suite'],
  },
};

function makeRooms(level) {
  const rooms = [];
  const rowNames = ['front', 'back'];
  const prefixes = [1, 5];

  rowNames.forEach((side, rowIndex) => {
    ROOM_LAYOUT.segments.forEach(([x0, x1], index) => {
      const number = level * 100 + prefixes[rowIndex] + index;
      const typeId = TYPE_BY_INDEX[rowIndex * 4 + index];
      const type = ROOM_TYPES[typeId];
      const centerX = (x0 + x1) / 2;
      const front = side === 'front';
      const centerZ = front
        ? (ROOM_LAYOUT.corridorHalf + ROOM_LAYOUT.exteriorZ) / 2
        : (-ROOM_LAYOUT.corridorHalf - ROOM_LAYOUT.exteriorZ) / 2;

      rooms.push({
        id: `room-${number}`,
        number,
        floorId: `level${level}`,
        floorNumber: level,
        side,
        sideSign: front ? 1 : -1,
        bounds: { x0, x1, z0: front ? ROOM_LAYOUT.corridorHalf : -ROOM_LAYOUT.exteriorZ, z1: front ? ROOM_LAYOUT.exteriorZ : -ROOM_LAYOUT.corridorHalf },
        center: { x: centerX, z: centerZ },
        index: rowIndex * 4 + index,
        typeId,
        type,
        sampleNote: 'Illustrative room type · layout not to scale',
      });
    });
  });

  return rooms;
}

export const FLOORS = [
  {
    id: 'basement',
    code: 'B1',
    navLabel: 'Basement',
    navSub: 'Parking',
    name: 'Basement parking',
    eyebrow: 'Level B1',
    y: 0,
    kind: 'basement',
    description:
      'An illustrated parking level with marked bays, a gentle entry ramp, columns and direct lift access to the lobby.',
    facilities: ['Sample parking bays', 'Entry ramp', 'EV points', 'Lift access'],
    note: 'Parking layout is illustrative and not a real plan.',
  },
  {
    id: 'ground',
    code: 'G',
    navLabel: 'Ground',
    navSub: 'Arrival & dining',
    name: 'Arrival & dining',
    eyebrow: 'Ground floor',
    y: FLOOR_HEIGHT,
    kind: 'ground',
    description:
      'A warm arrival floor organised around the lobby: reception, a lounge, a small all-day café, restrooms, lifts and stairs.',
    facilities: ['Reception', 'Lobby lounge', 'Café', 'Restrooms', 'Lifts & stairs'],
    note: 'Facilities and layouts are sample content.',
  },
  {
    id: 'level1',
    code: '01',
    navLabel: 'Level 01',
    navSub: 'Guest rooms',
    name: 'Guest rooms',
    eyebrow: 'Level 01',
    y: FLOOR_HEIGHT * 2,
    kind: 'guest',
    levelNumber: 1,
    rooms: makeRooms(1),
    ...LEVEL_DETAILS[1],
    note: 'Sample rooms · layouts not to scale.',
  },
  {
    id: 'level2',
    code: '02',
    navLabel: 'Level 02',
    navSub: 'Guest rooms',
    name: 'Guest rooms',
    eyebrow: 'Level 02',
    y: FLOOR_HEIGHT * 3,
    kind: 'guest',
    levelNumber: 2,
    rooms: makeRooms(2),
    ...LEVEL_DETAILS[2],
    note: 'Sample rooms · layouts not to scale.',
  },
  {
    id: 'level3',
    code: '03',
    navLabel: 'Level 03',
    navSub: 'Guest rooms',
    name: 'Guest rooms',
    eyebrow: 'Level 03',
    y: FLOOR_HEIGHT * 4,
    kind: 'guest',
    levelNumber: 3,
    rooms: makeRooms(3),
    ...LEVEL_DETAILS[3],
    note: 'Sample rooms · layouts not to scale.',
  },
  {
    id: 'rooftop',
    code: 'R',
    navLabel: 'Rooftop',
    navSub: 'Pool terrace',
    name: 'Pool terrace',
    eyebrow: 'Rooftop',
    y: FLOOR_HEIGHT * 5,
    kind: 'rooftop',
    description:
      'An open-air amenity deck with a plunge pool, loungers, a small terrace bar, planting and long views over the fictional city.',
    facilities: ['Plunge pool', 'Terrace bar', 'Sun deck', 'Outdoor shower'],
    note: 'Rooftop amenities are illustrative sample content.',
  },
];

export const FLOOR_BY_ID = Object.fromEntries(FLOORS.map((floor) => [floor.id, floor]));

export const NAV_FLOORS = [...FLOORS].reverse();

export const ROOM_INDEX = Object.fromEntries(
  FLOORS.filter((floor) => floor.kind === 'guest').flatMap((floor) =>
    floor.rooms.map((room) => [room.id, { ...room, floor }])
  )
);

export function roomById(id) {
  return ROOM_INDEX[id] || null;
}
