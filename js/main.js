import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FOCUS_PRESETS } from './config.js';
import { createMaterials } from './materials.js';
import { buildAllBuildings } from './buildings.js';
import { createLightingAndSky, buildCourtyardAndRoads, buildTreesAndLamps } from './environment.js';
import { initUI } from './ui.js';
import { initGlbLoader } from './glbLoader.js';

// 1. Renderer, Scene & RoomEnvironment IBL
const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0xdbeafe, 0.0022);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.45;

// 2. Dual Cameras (Perspective + Isometric Ortho) & PiP Minimap Camera
const initAspect = window.innerWidth / window.innerHeight;
const perspCamera = new THREE.PerspectiveCamera(45, initAspect, 0.5, 450);
perspCamera.position.set(...FOCUS_PRESETS.all.pos);

const orthoFrustum = 74;
const orthoCamera = new THREE.OrthographicCamera(
  (-orthoFrustum * initAspect) / 2, (orthoFrustum * initAspect) / 2,
  orthoFrustum / 2, -orthoFrustum / 2,
  0.5, 450
);

const pipFrustum = 112;
const pipCamera = new THREE.OrthographicCamera(
  -pipFrustum * 0.68, pipFrustum * 0.68,
  pipFrustum * 0.5, -pipFrustum * 0.5,
  1, 250
);
pipCamera.position.set(-2, 120, 2);
pipCamera.lookAt(-2, 0, 2);

const controls = new OrbitControls(perspCamera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.03;
controls.minDistance = 8;
controls.maxDistance = 190;
controls.target.set(...FOCUS_PRESETS.all.target);

// 3. Shared Application Context
const MATS = createMaterials();
const lights = createLightingAndSky(scene);
const pickableObjects = [];
const assetGroups = {};
const origMatMap = new WeakMap();

const ctx = {
  scene,
  renderer,
  controls,
  perspCamera,
  orthoCamera,
  activeCamera: perspCamera,
  lights,
  MATS,
  pickableObjects,
  assetGroups,
  origMatMap,
  selectedId: null,
  currentRenderMode: 'realistic',
  registerAsset(id, group) {
    group.userData.assetId = id;
    group.traverse((c) => {
      if (c.isMesh) {
        c.castShadow = true;
        c.receiveShadow = true;
        c.userData.assetId = id;
        origMatMap.set(c, c.material);
        pickableObjects.push(c);
      }
    });
    assetGroups[id] = group;
    scene.add(group);
  }
};

// 4. Build Buildings, Courtyard, Nature, UI & GLB Loader
const { chillerRotorPivot, commsBeacon, trackingDishPivot } = buildAllBuildings(ctx);
const { waterSurface, barrierGatePivot } = buildCourtyardAndRoads(ctx);
buildTreesAndLamps(ctx);

const ui = initUI(ctx);
initGlbLoader(ctx, ui);

// 5. Responsive Resize
window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const asp = w / h;

  perspCamera.aspect = asp;
  perspCamera.updateProjectionMatrix();

  orthoCamera.left = (-orthoFrustum * asp) / 2;
  orthoCamera.right = (orthoFrustum * asp) / 2;
  orthoCamera.top = orthoFrustum / 2;
  orthoCamera.bottom = -orthoFrustum / 2;
  orthoCamera.updateProjectionMatrix();

  renderer.setSize(w, h);
});

// 6. Main Animation Loop (with PiP setScissor & FPS Counter)
const clock = new THREE.Clock();
const pipFrameEl = document.getElementById('pip-frame');
let frameCount = 0;
let lastFpsTime = performance.now();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  // Articulated joints & animations
  if (chillerRotorPivot) {
    const radPerSec = (ui.getSimRpm() / 60) * 0.45;
    chillerRotorPivot.rotation.y += radPerSec * dt;
  }
  if (trackingDishPivot) {
    trackingDishPivot.rotation.y = Math.sin(elapsed * 0.45) * 0.85;
  }
  if (barrierGatePivot) {
    const targetZ = ui.isGateOpen() ? Math.PI * 0.44 : 0;
    barrierGatePivot.rotation.z = THREE.MathUtils.lerp(barrierGatePivot.rotation.z, targetZ, 0.09);
  }
  if (waterSurface) {
    waterSurface.position.y = 0.35 + Math.sin(elapsed * 2.2) * 0.025;
  }
  if (commsBeacon) {
    MATS.beaconRed.emissiveIntensity = Math.sin(elapsed * 4.5) > 0 ? 2.4 : 0.25;
  }

  // Smooth Lerp Camera Focus
  const camLerpGoal = ui.getCamLerpGoal();
  if (camLerpGoal) {
    ctx.activeCamera.position.lerp(camLerpGoal.pos, 0.075);
    controls.target.lerp(camLerpGoal.target, 0.075);
    if (
      ctx.activeCamera.position.distanceTo(camLerpGoal.pos) < 0.3 &&
      controls.target.distanceTo(camLerpGoal.target) < 0.2
    ) {
      ui.clearCamLerpGoal();
    }
  }

  controls.update();

  // Main Viewport Render
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setScissorTest(false);
  renderer.setViewport(0, 0, w, h);
  renderer.render(scene, ctx.activeCamera);

  // PiP Top-Down Minimap Render (setScissor)
  if (ui.isShowPiP()) {
    const rect = pipFrameEl.getBoundingClientRect();
    if (rect.width > 10 && rect.height > 10) {
      const px = Math.round(rect.left);
      const py = Math.round(h - rect.bottom);
      const pw = Math.round(rect.width);
      const ph = Math.round(rect.height);

      const pipAsp = pw / ph;
      pipCamera.left = (-pipFrustum * pipAsp) / 2;
      pipCamera.right = (pipFrustum * pipAsp) / 2;
      pipCamera.top = pipFrustum / 2;
      pipCamera.bottom = -pipFrustum / 2;
      pipCamera.updateProjectionMatrix();

      renderer.setScissorTest(true);
      renderer.setViewport(px, py, pw, ph);
      renderer.setScissor(px, py, pw, ph);
      renderer.render(scene, pipCamera);
      renderer.setScissorTest(false);
    }
  }

  // Update 3D-Projected Labels
  ui.updateProjectedLabels();

  // Update FPS & Draw Calls HUD
  frameCount++;
  const now = performance.now();
  if (now - lastFpsTime >= 500) {
    document.getElementById('footer-fps').textContent = Math.round((frameCount * 1000) / (now - lastFpsTime));
    document.getElementById('footer-calls').textContent = renderer.info.render.calls;
    frameCount = 0;
    lastFpsTime = now;
  }
}

function startApp() {
  requestAnimationFrame(animate);
  setTimeout(() => {
    const loader = document.getElementById('loading-screen');
    if (loader) loader.classList.add('hidden-loader');
  }, 300);
}

if (document.readyState === 'complete') {
  startApp();
} else {
  window.addEventListener('load', startApp);
}