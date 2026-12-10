import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CAMERA_PRESETS } from './config.js';
import { createMaterials } from './materials.js';
import { buildAllBuildings } from './buildings.js';
import { createLighting, buildEnvironment, applyTimeOfDay } from './environment.js';
import { initUI } from './ui.js';

const container = document.getElementById('canvas-container');
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 500);
camera.position.set(...CAMERA_PRESETS.overview.pos);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.maxPolarAngle = Math.PI / 2 - 0.04;
controls.minDistance = 12;
controls.maxDistance = 180;
controls.target.set(...CAMERA_PRESETS.overview.target);

// สร้างวัสดุ แสง สภาพแวดล้อม และอาคารทั้ง 5 หลัง
const mats = createMaterials();
const lights = createLighting(scene);
const { lampMat } = buildEnvironment(scene, mats);
const { interactiveMeshes } = buildAllBuildings(scene, mats);
applyTimeOfDay('day', scene, lights, mats, lampMat);

// ระบบเลื่อนกล้องแบบนุ่มนวล
let transition = null;
function moveCamera(posArr, targetArr) {
  transition = {
    pos: new THREE.Vector3(...posArr),
    target: new THREE.Vector3(...targetArr),
  };
}

controls.addEventListener('start', () => {
  transition = null;
});

const { updateCompass } = initUI({
  camera,
  controls,
  scene,
  lights,
  mats,
  interactiveMeshes,
  lampMat,
  moveCamera,
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

function animate() {
  requestAnimationFrame(animate);

  if (transition) {
    camera.position.lerp(transition.pos, 0.07);
    controls.target.lerp(transition.target, 0.07);
    if (camera.position.distanceTo(transition.pos) < 0.25) transition = null;
  }

  controls.update();
  updateCompass();
  renderer.render(scene, camera);
}

animate();