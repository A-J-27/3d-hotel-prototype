import * as THREE from 'three';
import { OrbitControls } from '../vendor/OrbitControls.js';
import {
  FLOOR_BY_ID,
  FLOORS,
  NAV_FLOORS,
  roomById,
} from './data.js';
import {
  buildHotelWorld,
  resetMaterialGroupOpacity,
  setMaterialGroupOpacity,
} from './hotel.js';
import { createInteriorScene, disposeInterior } from './interior.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const isCompact = () => window.innerWidth <= 860;

const state = {
  view: 'building',
  selectedFloorId: null,
  selectedRoomId: null,
  hoveredFloorId: null,
  hoveredRoomId: null,
  busy: false,
  previousView: null,
};

const dom = {
  canvas: document.getElementById('scene-canvas'),
  labelLayer: document.getElementById('label-layer'),
  floorList: document.getElementById('floor-list'),
  infoPanel: document.getElementById('info-panel'),
  infoContent: document.getElementById('info-content'),
  backBuilding: document.getElementById('back-building'),
  mobileContext: document.getElementById('mobile-context'),
  mobileContextLabel: document.getElementById('mobile-context-label'),
  mobileContextDetail: document.getElementById('mobile-context-detail'),
  viewControls: document.getElementById('view-controls'),
  gestureText: document.getElementById('gesture-text'),
  floorTooltip: document.getElementById('floor-tooltip'),
  loader: document.getElementById('loader'),
  transition: document.getElementById('scene-transition'),
  interiorHud: document.getElementById('interior-hud'),
  interiorBack: document.getElementById('interior-back'),
  interiorClose: document.getElementById('interior-close'),
  interiorCrumb: document.getElementById('interior-crumb'),
  interiorEyebrow: document.getElementById('interior-eyebrow'),
  interiorRoomName: document.getElementById('interior-room-name'),
  interiorRoomDetail: document.getElementById('interior-room-detail'),
  interiorRotateLeft: document.getElementById('room-rotate-left'),
  interiorRotateRight: document.getElementById('room-rotate-right'),
  interiorReset: document.getElementById('room-reset'),
  aboutDialog: document.getElementById('about-dialog'),
  aboutButton: document.getElementById('about-button'),
  aboutClose: document.getElementById('about-close'),
  aboutContinue: document.getElementById('about-continue'),
  brandHome: document.getElementById('brand-home'),
};

let renderer;
let hotelScene;
let hotelCamera;
let hotelControls;
let world;
let interior = null;
let roomControls = null;
let activeTween = null;
let lastFrame = performance.now();
let interiorDisposalTimer = null;
let roomFocusReturnTarget = null;

const floorButtons = new Map();
const labelElements = new Map();
const floorVisual = {};
let environmentVisual = 1;
let exteriorVisual = 1;
let environmentTarget = 1;
let exteriorTarget = 1;
let tooltipHideTimer = null;
const clock = new THREE.Clock();
const tempVector = new THREE.Vector3();
const tempMatrix = new THREE.Matrix4();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const keysDown = new Set();
let pointerDown = null;

const helpers = {
  wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  },
  clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  },
  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  vector(x, y, z) {
    return new THREE.Vector3(x, y, z);
  },
};

function announce(message) {
  let live = document.getElementById('app-live-region');
  if (!live) {
    live = document.createElement('div');
    live.id = 'app-live-region';
    live.className = 'sr-only';
    live.setAttribute('aria-live', 'polite');
    live.setAttribute('aria-atomic', 'true');
    document.body.appendChild(live);
  }
  live.textContent = '';
  window.setTimeout(() => {
    live.textContent = message;
  }, 80);
}

function setViewClass(view) {
  document.body.classList.remove('view-building', 'view-floor', 'view-room-focus', 'view-room');
  document.body.classList.add(`view-${view}`);
}

function setupRenderer() {
  renderer = new THREE.WebGLRenderer({
    canvas: dom.canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact() ? 1.6 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = window.innerWidth > 760;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

function setupHotelScene() {
  hotelScene = new THREE.Scene();
  hotelScene.fog = new THREE.Fog(0xf1e9dd, 62, 125);

  const hemisphere = new THREE.HemisphereLight(0xfff7e9, 0x647167, 1.85);
  hotelScene.add(hemisphere);

  const ambient = new THREE.AmbientLight(0xfff2e0, 0.2);
  hotelScene.add(ambient);

  const sun = new THREE.DirectionalLight(0xffe9c8, 2.5);
  sun.position.set(28, 45, 26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -32;
  sun.shadow.camera.right = 32;
  sun.shadow.camera.top = 34;
  sun.shadow.camera.bottom = -30;
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  sun.shadow.bias = -0.00045;
  sun.shadow.normalBias = 0.025;
  hotelScene.add(sun);

  const fill = new THREE.DirectionalLight(0xd5e2dc, 0.72);
  fill.position.set(-24, 18, -22);
  hotelScene.add(fill);

  const warmFill = new THREE.PointLight(0xffbe82, 12, 56, 2);
  warmFill.position.set(-6, 8, 18);
  hotelScene.add(warmFill);

  world = buildHotelWorld();
  hotelScene.add(world.root);

  for (const floor of FLOORS) {
    floorVisual[floor.id] = { layout: 1, shell: 1, layoutTarget: 1, shellTarget: 1 };
  }
}

function getOverviewView() {
  if (isCompact()) {
    return {
      position: new THREE.Vector3(56.5, 27.5, 7.5),
      target: new THREE.Vector3(0, 8.5, 0),
    };
  }
  if (window.innerWidth < 1180) {
    return {
      position: new THREE.Vector3(34, 25.5, 36),
      target: new THREE.Vector3(0, 8.35, 0),
    };
  }
  return {
    position: new THREE.Vector3(31, 25, 34),
    target: new THREE.Vector3(0, 8.4, 0),
  };
}

function getFloorView(floor) {
  if (isCompact()) {
    return {
      position: new THREE.Vector3(27, floor.y + 38, 0.01),
      target: new THREE.Vector3(0, floor.y + 0.2, 0),
    };
  }
  const distanceZ = window.innerWidth < 1180 ? 23.5 : 22.5;
  return {
    position: new THREE.Vector3(0, floor.y + 32, distanceZ),
    target: new THREE.Vector3(0, floor.y + 0.12, 0),
  };
}

function getRoomFocusView(room, floor) {
  const target = new THREE.Vector3(room.center.x, floor.y + 0.58, room.center.z);
  if (isCompact()) {
    return {
      position: target.clone().add(new THREE.Vector3(8.5, 15.8, 10.8)),
      target,
    };
  }
  return {
    position: target.clone().add(new THREE.Vector3(4.4, 8.6, 7.6)),
    target,
  };
}

function setupHotelCamera() {
  hotelCamera = new THREE.PerspectiveCamera(
    35,
    window.innerWidth / window.innerHeight,
    0.1,
    240
  );
  const overview = getOverviewView();
  hotelCamera.position.copy(overview.position);
  hotelCamera.lookAt(overview.target);

  hotelControls = new OrbitControls(hotelCamera, dom.canvas);
  hotelControls.target.copy(overview.target);
  hotelControls.enableDamping = true;
  hotelControls.dampingFactor = 0.075;
  hotelControls.enablePan = false;
  hotelControls.minDistance = 8;
  hotelControls.maxDistance = 95;
  hotelControls.minPolarAngle = 0.16;
  hotelControls.maxPolarAngle = 1.43;
  hotelControls.rotateSpeed = 0.72;
  hotelControls.zoomSpeed = 0.9;
  hotelControls.update();
}

function buildFloorSelector() {
  dom.floorList.innerHTML = '';
  NAV_FLOORS.forEach((floor) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'floor-item';
    button.dataset.floorId = floor.id;
    button.setAttribute('aria-pressed', 'false');
    button.setAttribute('aria-label', `${floor.eyebrow}: ${floor.name}. ${floor.navSub}.`);
    button.innerHTML = `
      <span class="floor-code">${floor.code}</span>
      <span class="floor-copy">
        <strong>${floor.navLabel}</strong>
        <span>${floor.navSub}</span>
      </span>
      <span class="floor-arrow" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5">
          <path d="M4 10h11M10.6 4.8 15.8 10l-5.2 5.2"/>
        </svg>
      </span>
    `;
    button.addEventListener('click', () => selectFloor(floor.id));
    button.addEventListener('mouseenter', () => {
      if (state.view === 'building') {
        showFloorHover(floor.id);
      }
    });
    button.addEventListener('mouseleave', () => {
      if (state.view === 'building') {
        clearFloorHover();
      }
    });
    dom.floorList.appendChild(button);
    floorButtons.set(floor.id, button);
  });
}

function buildLabels() {
  dom.labelLayer.innerHTML = '';
  labelElements.clear();

  for (const label of world.labels) {
    const element = document.createElement('div');
    element.className = `map-label ${label.kind}`;
    element.textContent = label.text;
    element.dataset.labelId = label.id;

    if (label.kind === 'room') {
      element.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (state.view === 'room') return;
        if (state.selectedFloorId !== label.floorId) return;
        focusRoom(label.roomId);
      });
      element.addEventListener('pointerdown', (event) => event.stopPropagation());
    }

    dom.labelLayer.appendChild(element);
    labelElements.set(label.id, { ...label, element });
  }
}

function updateFloorButtons() {
  for (const [floorId, button] of floorButtons) {
    const active = state.selectedFloorId === floorId && state.view !== 'building';
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', active ? 'true' : 'false');
  }
}

function updateMobileContext() {
  if (state.view === 'room') {
    dom.mobileContextLabel.textContent = `Room ${roomById(state.selectedRoomId)?.number || ''}`;
    dom.mobileContextDetail.textContent = roomById(state.selectedRoomId)?.type.name || '';
    return;
  }
  if (state.view === 'building') {
    dom.mobileContextLabel.textContent = 'Alba House';
    dom.mobileContextDetail.textContent = 'Select a floor or tap the hotel';
    return;
  }
  const floor = FLOOR_BY_ID[state.selectedFloorId];
  if (!floor) {
    dom.mobileContextLabel.textContent = 'Alba House';
    dom.mobileContextDetail.textContent = 'Select a floor';
    return;
  }
  if (state.view === 'room-focus') {
    const room = roomById(state.selectedRoomId);
    if (room) {
      dom.mobileContextLabel.textContent = `Room ${room.number}`;
      dom.mobileContextDetail.textContent = `${room.type.name} · Sample`;
      return;
    }
  }
  dom.mobileContextLabel.textContent = floor.eyebrow;
  dom.mobileContextDetail.textContent = `${floor.navSub} · Illustrative`;
}

function updateGestureText() {
  if (state.view === 'building') {
    dom.gestureText.textContent = isCompact()
      ? 'Drag to orbit · pinch to zoom'
      : 'Drag to orbit · scroll to zoom';
  } else if (state.view === 'floor') {
    dom.gestureText.textContent = 'Select a room · drag to orbit';
  } else if (state.view === 'room-focus') {
    dom.gestureText.textContent = 'Step inside or choose another room';
  }
}

function chipMarkup(facilities) {
  return facilities.map((item) => `<span class="chip">${item}</span>`).join('');
}

function iconArrow() {
  return `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
    <path d="M4 10h11M10.6 4.8 15.8 10l-5.2 5.2"/>
  </svg>`;
}

function renderBuildingPanel() {
  dom.infoContent.innerHTML = `
    <div class="panel-inner">
      <div class="panel-topline">
        <div>
          <p class="eyebrow">A fictional study</p>
          <p class="panel-description">Six levels, from parking to the open roof.</p>
        </div>
        <span class="panel-index">06</span>
      </div>
      <div class="building-diagram" aria-hidden="true">
        <i></i><i></i><i></i><i></i><i></i><i></i>
      </div>
      <h2 class="panel-title">A quieter kind of city stay.</h2>
      <p class="panel-description">Wander the whole building, isolate a level, then step inside one of its sample guest rooms. Every layout in this prototype is drawn for exploration, not for booking.</p>
      <div class="panel-intro-list">
        <div class="panel-intro-item"><span>Levels to explore</span><strong>Six</strong></div>
        <div class="panel-intro-item"><span>Guest rooms shown</span><strong>24 sample</strong></div>
        <div class="panel-intro-item"><span>Amenity</span><strong>Rooftop pool</strong></div>
      </div>
      <div class="panel-cta-row">
        <button class="primary-button" type="button" id="panel-start">Explore the building ${iconArrow()}</button>
      </div>
      <p class="panel-note">Illustrative prototype. Room counts, plans, furniture and amenities are sample content, not verified details of a real property.</p>
    </div>
  `;

  document.getElementById('panel-start')?.addEventListener('click', () => {
    const floor = FLOOR_BY_ID.level1;
    selectFloor(floor.id);
  });
}

function renderFloorPanel(floor) {
  const rooms = floor.rooms || [];
  const roomMarkup = rooms.length
    ? `
      <div class="panel-divider"></div>
      <h3 class="panel-section-title">Rooms on this level <span>Select to focus</span></h3>
      <div class="room-grid">
        ${rooms
          .map(
            (room) => `
              <button class="room-button" type="button" data-room-id="${room.id}" aria-label="Room ${room.number}, ${room.type.name}. Sample layout.">
                <strong>${room.number}</strong>
                <span>${room.type.short}</span>
              </button>
            `
          )
          .join('')}
      </div>
      <p class="room-hint">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
          <path d="M7 8V5.8a1.3 1.3 0 0 1 2.6 0V8m0-1.7a1.3 1.3 0 0 1 2.6 0V8m0-1.1a1.3 1.3 0 0 1 2.6 0v3.5c0 2.7-1.7 4.7-4.4 4.7-1.8 0-2.9-.6-3.8-2L4.7 10a1.25 1.25 0 0 1 2-1.4L7 9.5"/>
        </svg>
        <span>Tap a room in the plan or use the list above to see its sample layout.</span>
      </p>
    `
    : '';

  dom.infoContent.innerHTML = `
    <div class="panel-inner">
      <div class="panel-topline">
        <div>
          <p class="eyebrow">${floor.eyebrow}</p>
          <p class="panel-description">${floor.navSub}</p>
        </div>
        <button class="panel-close" type="button" id="panel-close-floor" aria-label="Back to the full building">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>
        </button>
      </div>
      <h2 class="panel-title">${floor.name}</h2>
      <p class="panel-description">${floor.description}</p>
      <div class="chip-row">${chipMarkup(floor.facilities)}</div>
      ${roomMarkup}
      <p class="panel-note">${floor.note}</p>
    </div>
  `;

  document.getElementById('panel-close-floor')?.addEventListener('click', showBuilding);

  for (const button of dom.infoContent.querySelectorAll('[data-room-id]')) {
    button.addEventListener('click', () => focusRoom(button.dataset.roomId));
  }
}

function renderRoomPanel(room, floor) {
  dom.infoContent.innerHTML = `
    <div class="panel-inner">
      <div class="panel-topline">
        <div>
          <p class="eyebrow">Room ${room.number} · ${floor.eyebrow}</p>
          <p class="panel-description">Sample room close-up</p>
        </div>
        <button class="panel-close" type="button" id="panel-close-room" aria-label="Close the room details">
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15"/></svg>
        </button>
      </div>
      <h2 class="panel-title">${room.type.name}</h2>
      <span class="room-type-label">Illustrative room type</span>
      <p class="panel-description">${room.type.description}</p>
      <ul class="feature-list">
        ${room.type.features.map((feature) => `<li>${feature}</li>`).join('')}
      </ul>
      <div class="panel-divider"></div>
      <p class="panel-note">Illustrative room layout. Dimensions, furnishings, accessibility and availability are not verified or offered for booking.</p>
      <div class="panel-cta-row">
        <button class="primary-button" type="button" id="panel-enter-room">Step inside ${iconArrow()}</button>
        <button class="text-button" type="button" id="panel-whole-floor">Whole floor</button>
      </div>
      <button class="back-floor-link" type="button" id="panel-back-floor">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M16 10H4.4M9.1 4.7 3.8 10l5.3 5.3"/></svg>
        Return to ${floor.navLabel} plan
      </button>
    </div>
  `;

  document.getElementById('panel-enter-room')?.addEventListener('click', enterRoom);
  document.getElementById('panel-whole-floor')?.addEventListener('click', showFloorOverview);
  document.getElementById('panel-back-floor')?.addEventListener('click', showFloorOverview);
  document.getElementById('panel-close-room')?.addEventListener('click', showFloorOverview);
}

function updateInfoPanel() {
  if (state.view === 'building') {
    renderBuildingPanel();
  } else if (state.view === 'floor') {
    const floor = FLOOR_BY_ID[state.selectedFloorId];
    if (floor) renderFloorPanel(floor);
  } else if (state.view === 'room-focus') {
    const room = roomById(state.selectedRoomId);
    const floor = room ? FLOOR_BY_ID[room.floorId] : null;
    if (room && floor) renderRoomPanel(room, floor);
  }
  dom.infoPanel.scrollTop = 0;
}

function updateUI() {
  setViewClass(state.view);
  updateFloorButtons();
  updateInfoPanel();
  updateMobileContext();
  updateGestureText();

  if (state.view === 'room') {
    dom.interiorHud.hidden = false;
  }
}

function setViewTargets() {
  const inBuilding = state.view === 'building';

  environmentTarget = inBuilding ? 1 : 0;
  exteriorTarget = inBuilding ? 1 : 0;

  for (const floor of FLOORS) {
    const target = floorVisual[floor.id];
    if (inBuilding) {
      target.layoutTarget = 1;
      target.shellTarget = 1;
      world.floorGroups[floor.id].visible = true;
    } else if (floor.id === state.selectedFloorId) {
      target.layoutTarget = 1;
      target.shellTarget = 0;
      world.floorGroups[floor.id].visible = true;
    } else {
      target.layoutTarget = 0;
      target.shellTarget = 0;
    }
  }

  if (inBuilding) {
    world.environment.visible = true;
  }
}

function applyVisuals(delta) {
  const speed = 7.5;
  const lerp = 1 - Math.exp(-Math.min(delta, 0.06) * speed);

  for (const floor of FLOORS) {
    const data = floorVisual[floor.id];
    const group = world.floorGroups[floor.id];
    let changed = false;

    if (Math.abs(data.layout - data.layoutTarget) > 0.003) {
      data.layout += (data.layoutTarget - data.layout) * lerp;
      changed = true;
    } else if (data.layout !== data.layoutTarget) {
      data.layout = data.layoutTarget;
      changed = true;
    }
    if (Math.abs(data.shell - data.shellTarget) > 0.003) {
      data.shell += (data.shellTarget - data.shell) * lerp;
      changed = true;
    } else if (data.shell !== data.shellTarget) {
      data.shell = data.shellTarget;
      changed = true;
    }

    if (changed) {
      setMaterialGroupOpacity(group.userData.layoutMaterials, data.layout);
      setMaterialGroupOpacity(group.userData.shellMaterials, data.shell);
    }

    if (data.layout < 0.006 && data.shell < 0.006) {
      if (group.visible) group.visible = false;
    } else if (!group.visible) {
      group.visible = true;
    }
  }

  if (Math.abs(environmentVisual - environmentTarget) > 0.003) {
    environmentVisual += (environmentTarget - environmentVisual) * lerp;
    setMaterialGroupOpacity(world.environmentMaterials, environmentVisual);
  } else if (environmentVisual !== environmentTarget) {
    environmentVisual = environmentTarget;
    setMaterialGroupOpacity(world.environmentMaterials, environmentVisual);
  }
  world.environment.visible = environmentVisual > 0.008;

  if (Math.abs(exteriorVisual - exteriorTarget) > 0.003) {
    exteriorVisual += (exteriorTarget - exteriorVisual) * lerp;
    setMaterialGroupOpacity(world.exteriorMaterials, exteriorVisual);
  } else if (exteriorVisual !== exteriorTarget) {
    exteriorVisual = exteriorTarget;
    setMaterialGroupOpacity(world.exteriorMaterials, exteriorVisual);
  }
  world.exteriorCore.visible = exteriorVisual > 0.008;

  if (state.view === 'building') {
    world.selectedFrame.visible = false;
    world.roomFrame.visible = false;
  }
}

function updateLabels() {
  if (state.view === 'room') {
    for (const label of labelElements.values()) {
      label.element.classList.remove('is-visible');
    }
    return;
  }

  for (const label of labelElements.values()) {
    let visible = false;
    if (state.view !== 'building' && label.floorId === state.selectedFloorId) {
      if (label.kind === 'room') visible = true;
      else visible = state.view === 'floor';
    }

    if (!visible) {
      label.element.classList.remove('is-visible');
      continue;
    }

    tempVector.copy(label.position);
    tempVector.project(hotelCamera);

    if (tempVector.z < -1 || tempVector.z > 1 || Math.abs(tempVector.x) > 1.08 || Math.abs(tempVector.y) > 1.08) {
      label.element.classList.remove('is-visible');
      continue;
    }

    const left = (tempVector.x * 0.5 + 0.5) * window.innerWidth;
    const top = (-tempVector.y * 0.5 + 0.5) * window.innerHeight;
    label.element.style.transform = `translate3d(${left.toFixed(2)}px, ${top.toFixed(2)}px, 0) translate(-50%, -50%)`;
    label.element.classList.add('is-visible');
    label.element.classList.toggle(
      'is-selected',
      label.kind === 'room' && label.roomId === state.selectedRoomId
    );
  }
}

function updateRoomFramePulse(time) {
  if (!world.roomFrame.visible) return;
  const material = world.roomFrame.children[0]?.material;
  if (material) {
    material.opacity = 0.64 + Math.sin(time * 3.1) * 0.2;
  }
}

function tweenCamera(camera, controls, endPosition, endTarget, duration = 900, onComplete = null) {
  const actualDuration = reduceMotion.matches ? 0 : duration;
  const startPosition = camera.position.clone();
  const startTarget = controls.target.clone();

  activeTween = {
    camera,
    controls,
    startPosition,
    endPosition: endPosition.clone(),
    startTarget,
    endTarget: endTarget.clone(),
    startTime: performance.now(),
    duration: actualDuration,
    onComplete,
  };

  controls.enabled = false;
}

function updateTween(now) {
  if (!activeTween) return;
  const tween = activeTween;
  const raw = tween.duration === 0 ? 1 : helpers.clamp((now - tween.startTime) / tween.duration, 0, 1);
  const progress = helpers.easeInOutCubic(raw);

  tween.camera.position.lerpVectors(tween.startPosition, tween.endPosition, progress);
  tween.controls.target.lerpVectors(tween.startTarget, tween.endTarget, progress);
  tween.camera.lookAt(tween.controls.target);

  if (raw >= 1) {
    tween.controls.enabled = true;
    tween.controls.update();
    activeTween = null;
    tween.onComplete?.();
  }
}

function showFloorHover(floorId) {
  if (state.view !== 'building') return;
  const floor = FLOOR_BY_ID[floorId];
  if (!floor) return;
  state.hoveredFloorId = floorId;
  world.hoverFrame.position.y = floor.y;
  world.hoverFrame.visible = true;
  document.body.classList.add('is-pointing');
}

function clearFloorHover() {
  state.hoveredFloorId = null;
  world.hoverFrame.visible = false;
  document.body.classList.remove('is-pointing');
  hideTooltip();
}

function showRoomHover(room) {
  if (!room) {
    state.hoveredRoomId = null;
    world.roomHover.visible = false;
    document.body.classList.remove('is-pointing');
    hideTooltip();
    return;
  }
  state.hoveredRoomId = room.id;
  const floor = FLOOR_BY_ID[room.floorId];
  world.roomHover.position.set(room.center.x, floor.y + 0.135, room.center.z);
  world.roomHover.visible = true;
  document.body.classList.add('is-pointing');
}

function showTooltip(clientX, clientY, title, subtitle) {
  if (isCompact()) return;
  const tooltip = dom.floorTooltip;
  tooltip.innerHTML = `<strong>${title}</strong><span>${subtitle}</span>`;
  const gap = 14;
  const maxLeft = window.innerWidth - 170;
  const flip = clientX > maxLeft;
  tooltip.style.left = `${clientX}px`;
  tooltip.style.top = `${clientY}px`;
  tooltip.style.transform = flip ? 'translate(calc(-100% - 14px), -50%)' : 'translate(14px, -50%)';
  tooltip.classList.add('is-visible');
  if (tooltipHideTimer) {
    window.clearTimeout(tooltipHideTimer);
    tooltipHideTimer = null;
  }
}

function hideTooltip() {
  if (tooltipHideTimer) window.clearTimeout(tooltipHideTimer);
  tooltipHideTimer = window.setTimeout(() => {
    dom.floorTooltip.classList.remove('is-visible');
  }, 60);
}

function getPointerNdc(event) {
  const rect = dom.canvas.getBoundingClientRect();
  pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  return pointer;
}

function intersectObjects(objects, event) {
  const rect = dom.canvas.getBoundingClientRect();
  if (
    event.clientX < rect.left ||
    event.clientX > rect.right ||
    event.clientY < rect.top ||
    event.clientY > rect.bottom
  ) {
    return [];
  }
  world.root.updateMatrixWorld(true);
  getPointerNdc(event);
  raycaster.setFromCamera(pointer, hotelCamera);
  return raycaster.intersectObjects(objects, false);
}

function onPointerDown(event) {
  if (event.button !== undefined && event.button !== 0) return;
  pointerDown = {
    x: event.clientX,
    y: event.clientY,
    time: performance.now(),
    target: event.target,
  };
}

function onPointerUp(event) {
  if (!pointerDown) return;
  const distance = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  const elapsed = performance.now() - pointerDown.time;
  const validTap = distance < 8 && elapsed < 700;
  pointerDown = null;
  if (!validTap || state.view === 'room') return;
  handlePointerSelection(event);
}

function onPointerMove(event) {
  if (state.view === 'room') {
    dom.floorTooltip.classList.remove('is-visible');
    return;
  }

  if (state.view === 'building') {
    const hits = intersectObjects(world.floorHitboxes, event);
    if (hits.length) {
      const floorId = hits[0].object.userData.floorId;
      if (state.hoveredFloorId !== floorId) showFloorHover(floorId);
      const floor = FLOOR_BY_ID[floorId];
      showTooltip(
        event.clientX,
        event.clientY,
        `${floor.code} · ${floor.name}`,
        `${floor.navSub} · select level`
      );
    } else {
      clearFloorHover();
    }
    return;
  }

  const hits = intersectObjects(world.roomHitboxes, event);
  const roomHit = hits.find(
    (hit) => hit.object.userData.floorId === state.selectedFloorId
  );
  if (roomHit) {
    const room = roomById(roomHit.object.userData.roomId);
    if (room) {
      if (state.hoveredRoomId !== room.id) showRoomHover(room);
      showTooltip(
        event.clientX,
        event.clientY,
        `Room ${room.number}`,
        `${room.type.name} · sample layout`
      );
    }
  } else {
    showRoomHover(null);
  }
}

function handlePointerSelection(event) {
  if (state.view === 'building') {
    const hits = intersectObjects(world.floorHitboxes, event);
    if (hits.length) selectFloor(hits[0].object.userData.floorId);
    return;
  }

  const hits = intersectObjects(world.roomHitboxes, event);
  const roomHit = hits.find(
    (hit) => hit.object.userData.floorId === state.selectedFloorId
  );
  if (roomHit) {
    focusRoom(roomHit.object.userData.roomId);
  }
}

function selectFloor(floorId, options = {}) {
  if (state.view === 'room') return;
  const floor = FLOOR_BY_ID[floorId];
  if (!floor) return;

  if (interior) {
    disposeInterior(interior);
    interior = null;
  }
  if (roomControls) {
    roomControls.dispose();
    roomControls = null;
  }

  state.selectedFloorId = floorId;
  state.selectedRoomId = null;
  state.hoveredFloorId = null;
  state.hoveredRoomId = null;
  state.view = 'floor';
  setViewTargets();

  world.selectedFrame.position.y = floor.y;
  world.selectedFrame.visible = true;
  world.roomFrame.visible = false;
  world.roomHover.visible = false;
  world.hoverFrame.visible = false;

  const view = getFloorView(floor);
  tweenCamera(hotelCamera, hotelControls, view.position, view.target, 1050);

  updateUI();
  updateMobileContext();
  hideTooltip();
  setTimeout(() => {
    floorButtons.get(floorId)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion.matches ? 'auto' : 'smooth' });
  }, 30);

  announce(`${floor.eyebrow}. ${floor.name}. Selected.`);
}

function showBuilding() {
  if (state.view === 'room') {
    leaveRoom({ destination: 'building' });
    return;
  }
  state.selectedFloorId = null;
  state.selectedRoomId = null;
  state.hoveredFloorId = null;
  state.hoveredRoomId = null;
  state.view = 'building';
  setViewTargets();

  world.selectedFrame.visible = false;
  world.roomFrame.visible = false;
  world.roomHover.visible = false;
  world.hoverFrame.visible = false;

  const view = getOverviewView();
  tweenCamera(hotelCamera, hotelControls, view.position, view.target, 1050);
  updateUI();
  hideTooltip();
  announce('Full building view.');
}

function focusRoom(roomId) {
  if (state.view === 'room') return;
  const room = roomById(roomId);
  if (!room) return;
  const floor = FLOOR_BY_ID[room.floorId];
  if (!floor) return;

  state.selectedFloorId = room.floorId;
  state.selectedRoomId = roomId;
  state.view = 'room-focus';
  state.hoveredRoomId = null;
  setViewTargets();

  world.selectedFrame.position.y = floor.y;
  world.selectedFrame.visible = true;
  world.roomFrame.position.set(room.center.x, floor.y, room.center.z);
  world.roomFrame.visible = true;
  world.roomHover.visible = false;
  world.hoverFrame.visible = false;

  const view = getRoomFocusView(room, floor);
  tweenCamera(hotelCamera, hotelControls, view.position, view.target, 900);

  updateUI();
  hideTooltip();
  announce(`Room ${room.number}, ${room.type.name}. Sample room layout.`);
}

function showFloorOverview() {
  if (state.view === 'room') {
    leaveRoom({ destination: 'floor' });
    return;
  }
  const floor = FLOOR_BY_ID[state.selectedFloorId];
  if (!floor) {
    showBuilding();
    return;
  }
  state.selectedRoomId = null;
  state.view = 'floor';
  setViewTargets();
  world.roomFrame.visible = false;
  world.roomHover.visible = false;
  const view = getFloorView(floor);
  tweenCamera(hotelCamera, hotelControls, view.position, view.target, 750);
  updateUI();
  announce(`${floor.eyebrow} plan.`);
}

function setupRoomControls(defaultTarget) {
  roomControls = new OrbitControls(interior.camera, dom.canvas);
  roomControls.target.copy(defaultTarget);
  roomControls.enableDamping = true;
  roomControls.dampingFactor = 0.08;
  roomControls.enablePan = false;
  roomControls.rotateSpeed = 0.65;
  roomControls.zoomSpeed = 0.85;
  roomControls.minDistance = 5.8;
  roomControls.maxDistance = 21;
  roomControls.minPolarAngle = 0.48;
  roomControls.maxPolarAngle = 1.36;
  roomControls.minAzimuthAngle = -1.08;
  roomControls.maxAzimuthAngle = 1.08;
  roomControls.update();
}

async function enterRoom() {
  if (state.busy || state.view === 'room') return;
  const room = roomById(state.selectedRoomId);
  if (!room) return;
  const floor = FLOOR_BY_ID[room.floorId];
  state.busy = true;
  roomFocusReturnTarget = room.id;

  dom.transition.classList.add('is-active');
  await helpers.wait(reduceMotion.matches ? 40 : 360);

  if (interior) {
    disposeInterior(interior);
    interior = null;
  }
  if (roomControls) {
    roomControls.dispose();
    roomControls = null;
  }

  activeTween = null;
  const focusView = getRoomFocusView(room, floor);
  hotelCamera.position.copy(focusView.position);
  hotelControls.target.copy(focusView.target);
  hotelCamera.lookAt(focusView.target);
  hotelControls.enabled = true;

  const aspect = window.innerWidth / window.innerHeight;
  interior = createInteriorScene(room, floor);
  const defaultView = interior.setCameraForAspect(aspect, true);
  setupRoomControls(defaultView.target);

  // Start the interior camera a little further out, then glide in behind the curtain.
  const offset = defaultView.position.clone().sub(defaultView.target);
  interior.camera.position.copy(defaultView.target).add(offset.multiplyScalar(1.13));
  interior.camera.lookAt(defaultView.target);
  roomControls.target.copy(defaultView.target);

  updateInteriorHud(room, floor);
  state.view = 'room';
  setViewTargets();
  updateUI();

  // Render once while the transition panel still covers the scene.
  renderer.render(interior.scene, interior.camera);
  await helpers.wait(40);
  dom.transition.classList.remove('is-active');

  tweenCamera(interior.camera, roomControls, defaultView.position, defaultView.target, 1050);
  dom.interiorBack.focus({ preventScroll: true });
  state.busy = false;
  announce(`Inside room ${room.number}, ${room.type.name}. Use rotate controls or drag to look around.`);
}

async function leaveRoom({ destination = 'floor' } = {}) {
  if (state.busy || state.view !== 'room') return;
  state.busy = true;
  dom.transition.classList.add('is-active');
  await helpers.wait(reduceMotion.matches ? 40 : 360);

  dom.interiorHud.hidden = true;
  state.view = destination === 'building' ? 'building' : 'room-focus';

  if (destination === 'building') {
    state.selectedFloorId = null;
    state.selectedRoomId = null;
    world.selectedFrame.visible = false;
    world.roomFrame.visible = false;
    setViewTargets();
    const view = getOverviewView();
    hotelCamera.position.copy(view.position);
    hotelControls.target.copy(view.target);
    hotelCamera.lookAt(view.target);
  } else {
    setViewTargets();
    const room = roomById(state.selectedRoomId);
    const floor = room ? FLOOR_BY_ID[room.floorId] : null;
    if (room && floor) {
      world.selectedFrame.visible = true;
      world.selectedFrame.position.y = floor.y;
      world.roomFrame.position.set(room.center.x, floor.y, room.center.z);
      world.roomFrame.visible = true;
    }
  }

  updateUI();
  renderer.render(hotelScene, hotelCamera);
  if (interior) {
    interiorDisposalTimer = window.setTimeout(() => {
      disposeInterior(interior);
      interior = null;
      interiorDisposalTimer = null;
    }, 80);
  }
  if (roomControls) {
    roomControls.dispose();
    roomControls = null;
  }

  await helpers.wait(40);
  dom.transition.classList.remove('is-active');
  activeTween = null;
  hotelControls.enabled = true;
  hotelControls.update();
  state.busy = false;

  const targetButton =
    destination === 'building'
      ? null
      : dom.infoContent.querySelector(`[data-room-id="${state.selectedRoomId}"]`);
  targetButton?.focus({ preventScroll: true });

  announce(
    destination === 'building'
      ? 'Back to the full building.'
      : `Back to the room ${roomById(state.selectedRoomId)?.number || ''} on the floor plan.`
  );
}

function updateInteriorHud(room, floor) {
  dom.interiorEyebrow.textContent = `Room ${room.number} · ${floor.eyebrow}`;
  dom.interiorCrumb.innerHTML = `<span>Alba House</span><i>/</i><span>${floor.eyebrow}</span><i>/</i><strong>Room ${room.number}</strong>`;
  dom.interiorRoomName.textContent = room.type.name;
  dom.interiorRoomDetail.textContent = `${room.type.features.join(' · ')} · Bathroom shown`;
}

function zoomCamera(factor) {
  const controls = state.view === 'room' ? roomControls : hotelControls;
  const camera = state.view === 'room' ? interior?.camera : hotelCamera;
  if (!controls || !camera) return;

  const target = controls.target.clone();
  const offset = camera.position.clone().sub(target);
  const min = state.view === 'room' ? 5.8 : 8;
  const max = state.view === 'room' ? 21 : 95;
  const nextDistance = helpers.clamp(offset.length() * factor, min, max);
  offset.setLength(nextDistance);
  tweenCamera(camera, controls, target.clone().add(offset), target, 280);
}

function rotateRoom(direction) {
  if (!interior || !roomControls) return;
  const target = roomControls.target.clone();
  const offset = interior.camera.position.clone().sub(target);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  spherical.theta = helpers.clamp(spherical.theta + direction * 0.48, -1.08, 1.08);
  const end = new THREE.Vector3().setFromSpherical(spherical).add(target);
  tweenCamera(interior.camera, roomControls, end, target, 600);
}

function resetRoomView() {
  if (!interior || !roomControls) return;
  const aspect = window.innerWidth / window.innerHeight;
  const view = interior.getDefaultView(aspect);
  tweenCamera(interior.camera, roomControls, view.position.clone(), view.target.clone(), 720);
}

function resetActiveView() {
  if (state.view === 'room') {
    resetRoomView();
    return;
  }
  if (state.view === 'building') {
    const view = getOverviewView();
    tweenCamera(hotelCamera, hotelControls, view.position, view.target, 700);
    return;
  }
  if (state.view === 'room-focus') {
    const room = roomById(state.selectedRoomId);
    const floor = room ? FLOOR_BY_ID[room.floorId] : null;
    if (room && floor) {
      const view = getRoomFocusView(room, floor);
      tweenCamera(hotelCamera, hotelControls, view.position, view.target, 650);
    }
    return;
  }
  const floor = FLOOR_BY_ID[state.selectedFloorId];
  if (floor) {
    const view = getFloorView(floor);
    tweenCamera(hotelCamera, hotelControls, view.position, view.target, 650);
  }
}

function setupUIEvents() {
  dom.backBuilding.addEventListener('click', showBuilding);
  dom.brandHome.addEventListener('click', () => {
    if (state.view === 'building') {
      const view = getOverviewView();
      tweenCamera(hotelCamera, hotelControls, view.position, view.target, 700);
    } else {
      showBuilding();
    }
  });

  for (const button of document.querySelectorAll('[data-control]')) {
    button.addEventListener('click', () => {
      const action = button.dataset.control;
      if (action === 'zoom-in') zoomCamera(0.8);
      if (action === 'zoom-out') zoomCamera(1.25);
      if (action === 'reset') resetActiveView();
    });
  }

  dom.interiorBack.addEventListener('click', () => leaveRoom({ destination: 'floor' }));
  dom.interiorClose.addEventListener('click', () => leaveRoom({ destination: 'floor' }));
  dom.interiorRotateLeft.addEventListener('click', () => rotateRoom(-1));
  dom.interiorRotateRight.addEventListener('click', () => rotateRoom(1));
  dom.interiorReset.addEventListener('click', resetRoomView);

  dom.aboutButton.addEventListener('click', openAbout);
  dom.aboutClose.addEventListener('click', closeAbout);
  dom.aboutContinue.addEventListener('click', closeAbout);
  dom.aboutDialog.addEventListener('click', (event) => {
    if (event.target === dom.aboutDialog) closeAbout();
  });
  dom.aboutDialog.addEventListener('close', () => {
    dom.aboutButton.focus({ preventScroll: true });
  });

  dom.canvas.addEventListener('pointerdown', onPointerDown);
  dom.canvas.addEventListener('pointerup', onPointerUp);
  dom.canvas.addEventListener('pointermove', onPointerMove);
  dom.canvas.addEventListener('pointerleave', () => {
    if (state.view === 'building') clearFloorHover();
    else showRoomHover(null);
    hideTooltip();
  });

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', (event) => keysDown.delete(event.key));
  window.addEventListener('resize', onResize);
  window.addEventListener('blur', () => keysDown.clear());

  dom.canvas.addEventListener('keydown', (event) => {
    if (state.view === 'room') {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        rotateRoom(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        rotateRoom(1);
      }
    }
  });
}

function openAbout() {
  if (typeof dom.aboutDialog.showModal === 'function') {
    dom.aboutDialog.showModal();
    window.setTimeout(() => dom.aboutClose.focus(), 20);
  } else {
    dom.aboutDialog.setAttribute('open', '');
  }
}

function closeAbout() {
  if (dom.aboutDialog.open) dom.aboutDialog.close();
  else dom.aboutDialog.removeAttribute('open');
}

function onKeyDown(event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (dom.aboutDialog.open) return;
  if (event.target instanceof HTMLElement && /input|textarea|select/i.test(event.target.tagName)) return;

  const key = event.key;

  if (key === 'Escape') {
    event.preventDefault();
    if (state.view === 'room') {
      leaveRoom({ destination: 'floor' });
    } else if (state.view === 'room-focus') {
      showFloorOverview();
    } else if (state.view === 'floor') {
      showBuilding();
    }
    return;
  }

  if (key === 'b' || key === 'B') {
    event.preventDefault();
    showBuilding();
    return;
  }

  if (state.view === 'room') {
    if (key === 'ArrowLeft') {
      event.preventDefault();
      rotateRoom(-1);
    } else if (key === 'ArrowRight') {
      event.preventDefault();
      rotateRoom(1);
    } else if (key === '+' || key === '=') {
      event.preventDefault();
      zoomCamera(0.84);
    } else if (key === '-' || key === '_') {
      event.preventDefault();
      zoomCamera(1.18);
    }
    return;
  }

  const keyFloorMap = {
    1: 'basement',
    2: 'ground',
    3: 'level1',
    4: 'level2',
    5: 'level3',
    6: 'rooftop',
  };
  if (keyFloorMap[key]) {
    event.preventDefault();
    selectFloor(keyFloorMap[key]);
    return;
  }

  if (key === '+' || key === '=') {
    event.preventDefault();
    zoomCamera(0.82);
  } else if (key === '-' || key === '_') {
    event.preventDefault();
    zoomCamera(1.2);
  }
}

function onResize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const aspect = width / height;

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width <= 860 ? 1.6 : 2));
  renderer.setSize(width, height, false);

  hotelCamera.aspect = aspect;
  hotelCamera.updateProjectionMatrix();

  if (interior) {
    interior.camera.aspect = aspect;
    interior.camera.updateProjectionMatrix();
  }

  if (state.view === 'room' && interior && roomControls) {
    const view = interior.getDefaultView(aspect);
    if (width <= 860) {
      interior.camera.position.copy(view.position);
      roomControls.target.copy(view.target);
      roomControls.update();
    }
  }
}

function animate(now) {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.08);
  const time = clock.elapsedTime;

  updateTween(now);
  applyVisuals(delta);
  updateRoomFramePulse(time);

  if (state.view === 'room' && interior) {
    roomControls?.update();
    renderer.render(interior.scene, interior.camera);
  } else {
    hotelControls.update();
    updateLabels();
    renderer.render(hotelScene, hotelCamera);
  }
}

async function boot() {
  try {
    const start = performance.now();
    setupRenderer();
    await document.fonts.ready;
    setupHotelScene();
    setupHotelCamera();
    buildFloorSelector();
    buildLabels();
    setupUIEvents();
    updateUI();
    applyVisuals(1);
    renderer.render(hotelScene, hotelCamera);

    const elapsed = performance.now() - start;
    if (elapsed < 900) await helpers.wait(900 - elapsed);

    document.body.classList.remove('is-loading');
    document.body.classList.add('is-ready');
    animate(performance.now());

    // A restrained establishing move gives the first frame a sense of arrival.
    if (!reduceMotion.matches) {
      const overview = getOverviewView();
      const startPosition = overview.position.clone().multiplyScalar(1.08);
      startPosition.y += 2.5;
      hotelCamera.position.copy(startPosition);
      hotelCamera.lookAt(overview.target);
      hotelControls.target.copy(overview.target);
      window.setTimeout(() => {
        tweenCamera(hotelCamera, hotelControls, overview.position, overview.target, 1500);
      }, 80);
    }
  } catch (error) {
    console.error(error);
    dom.loader.innerHTML = `
      <div class="loader-inner">
        <p class="eyebrow">Alba House</p>
        <h1>The building could not load.</h1>
        <p class="loader-note">Please check that JavaScript and WebGL are enabled, then refresh the page.</p>
      </div>
    `;
  }
}

boot();

// Exposed for local visual testing; harmless in production.
window.__alba = {
  state,
  get world() { return world; },
  get interior() { return interior; },
  get hotelScene() { return hotelScene; },
  get hotelCamera() { return hotelCamera; },
  floorVisual,
  showBuilding,
  selectFloor,
  focusRoom,
  enterRoom,
  showFloorOverview,
  settle() {
    if (activeTween) {
      updateTween(performance.now() + 100000);
    }
    for (let i = 0; i < 160; i += 1) applyVisuals(0.05);
    if (interior && state.view === 'room') {
      renderer.render(interior.scene, interior.camera);
    } else {
      updateLabels();
      renderer.render(hotelScene, hotelCamera);
    }
    return { state: { ...state }, visual: { environmentVisual, exteriorVisual, exteriorVisible: world.exteriorCore.visible } };
  },
};
