import * as THREE from 'three';
import { COLORS } from './config.js';

export function createSignTexture(text, {
  bg = '#e6e8eb',
  color = '#9b1c31',
  font = 'bold 72px "Segoe UI", "Noto Sans Thai", sans-serif',
  width = 512,
  height = 128,
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width / 2, height / 2);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createMaterials() {
  const glass = new THREE.MeshStandardMaterial({
    color: COLORS.glass,
    roughness: 0.18,
    metalness: 0.65,
    emissive: new THREE.Color(0xffe2a8),
    emissiveIntensity: 0.0,
  });

  return {
    concrete: new THREE.MeshStandardMaterial({ color: COLORS.concrete, roughness: 0.82 }),
    concreteDark: new THREE.MeshStandardMaterial({ color: COLORS.concreteDark, roughness: 0.85 }),
    maroon: new THREE.MeshStandardMaterial({ color: COLORS.maroon, roughness: 0.55 }),
    darkSteel: new THREE.MeshStandardMaterial({ color: COLORS.darkSteel, roughness: 0.45, metalness: 0.5 }),
    metalRoof: new THREE.MeshStandardMaterial({ color: COLORS.metalRoof, roughness: 0.35, metalness: 0.6 }),
    terracotta: new THREE.MeshStandardMaterial({ color: COLORS.terracotta, roughness: 0.85 }),
    asphalt: new THREE.MeshStandardMaterial({ color: COLORS.asphalt, roughness: 0.92 }),
    grass: new THREE.MeshStandardMaterial({ color: COLORS.grass, roughness: 0.95 }),
    walkway: new THREE.MeshStandardMaterial({ color: COLORS.walkway, roughness: 0.85 }),
    glass,
    archWhite: new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.75 }),
    wireframe: new THREE.MeshBasicMaterial({ color: 0x52c4ff, wireframe: true }),
  };
}

export function setRenderMode(scene, mode, mats) {
  scene.traverse((obj) => {
    if (!obj.isMesh || obj.userData.ignoreMode) return;
    if (!obj.userData.origMat) obj.userData.origMat = obj.material;

    if (mode === 'realistic') {
      obj.material = obj.userData.origMat;
    } else if (mode === 'architectural') {
      obj.material = mats.archWhite;
    } else if (mode === 'wireframe') {
      obj.material = mats.wireframe;
    }
  });
}