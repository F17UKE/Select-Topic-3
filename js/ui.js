import * as THREE from 'three';
import { BUILDINGS_DATA, CAMERA_PRESETS } from './config.js';
import { setRenderMode } from './materials.js';
import { applyTimeOfDay } from './environment.js';

export function initUI({
  camera,
  controls,
  scene,
  lights,
  mats,
  interactiveMeshes,
  lampMat,
  moveCamera,
}) {
  const infoCard = document.getElementById('info-card');
  const infoTag = document.getElementById('info-tag');
  const infoTitleTh = document.getElementById('info-title-th');
  const infoTitleEn = document.getElementById('info-title-en');
  const infoFloors = document.getElementById('info-floors');
  const infoDepartments = document.getElementById('info-departments');
  const tooltip = document.getElementById('tooltip');
  const compassRing = document.getElementById('compass-ring');

  function selectBuilding(id) {
    const data = BUILDINGS_DATA[id];
    if (!data) return;

    document.querySelectorAll('#building-buttons .btn-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.building === id);
    });

    infoTag.textContent = `อาคาร ${data.id}`;
    infoTitleTh.textContent = data.nameTh;
    infoTitleEn.textContent = data.nameEn;
    infoFloors.textContent = data.floors;
    infoDepartments.innerHTML = data.departments.map((d) => `<li>${d}</li>`).join('');
    infoCard.classList.remove('hidden');

    moveCamera(data.cameraPos, data.targetPos);
  }

  // ปุ่มเลือกอาคาร
  document.querySelectorAll('#building-buttons .btn-item').forEach((btn) => {
    btn.addEventListener('click', () => selectBuilding(btn.dataset.building));
  });

  // ปิดแผงข้อมูล
  document.getElementById('close-info').addEventListener('click', () => {
    infoCard.classList.add('hidden');
    document.querySelectorAll('#building-buttons .btn-item').forEach((b) => b.classList.remove('active'));
  });

  // ปุ่มมุมกล้อง
  document.querySelectorAll('#camera-buttons .btn-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#camera-buttons .btn-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const preset = CAMERA_PRESETS[btn.dataset.preset];
      if (preset) moveCamera(preset.pos, preset.target);
    });
  });

  // ปุ่มช่วงเวลา
  document.querySelectorAll('#time-buttons .btn-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#time-buttons .btn-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyTimeOfDay(btn.dataset.time, scene, lights, mats, lampMat);
    });
  });

  // ปุ่มโหมดการแสดงผล
  document.querySelectorAll('#mode-buttons .btn-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#mode-buttons .btn-chip').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      setRenderMode(scene, btn.dataset.mode, mats);
    });
  });

  // ระบบ Raycaster สำหรับคลิกและชี้เมาส์ที่อาคาร 3D
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downPos = { x: 0, y: 0 };

  window.addEventListener('pointerdown', (e) => {
    downPos = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointerup', (e) => {
    if (e.target.tagName !== 'CANVAS') return;
    if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 5) return;

    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) selectBuilding(hits[0].object.userData.buildingId);
  });

  window.addEventListener('pointermove', (e) => {
    if (e.target.tagName !== 'CANVAS') {
      tooltip.classList.add('hidden');
      return;
    }
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const id = hits[0].object.userData.buildingId;
      tooltip.textContent = `อาคาร ${id} — คลิกเพื่อดูรายละเอียด`;
      tooltip.style.left = `${e.clientX + 14}px`;
      tooltip.style.top = `${e.clientY + 14}px`;
      tooltip.classList.remove('hidden');
      document.body.style.cursor = 'pointer';
    } else {
      tooltip.classList.add('hidden');
      document.body.style.cursor = 'default';
    }
  });

  return {
    updateCompass() {
      const azimuth = Math.atan2(
        camera.position.x - controls.target.x,
        camera.position.z - controls.target.z
      );
      compassRing.style.transform = `rotate(${THREE.MathUtils.radToDeg(azimuth)}deg)`;
    },
  };
}