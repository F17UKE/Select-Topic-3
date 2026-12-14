import * as THREE from 'three';
import { ASSETS_DATA, FOCUS_PRESETS, createTelemetryPins } from './config.js';
import { applyTimeOfDay } from './environment.js';

export function initUI(ctx) {
  const {
    scene,
    renderer,
    controls,
    perspCamera,
    orthoCamera,
    lights,
    MATS,
    pickableObjects,
    assetGroups,
    origMatMap
  } = ctx;

  // --- 1. 3D-Projected Telemetry Labels ---
  const labelsLayer = document.getElementById('labels-layer');
  const telemetryPins = createTelemetryPins();
  const projVec = new THREE.Vector3();
  let showLabels = true;

  telemetryPins.forEach((pin) => {
    const el = document.createElement('div');
    el.className = `telemetry-tag glass-panel px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold border ${pin.color}`;
    el.textContent = pin.text;
    el.addEventListener('click', () => {
      selectAsset(pin.id);
      focusCamera(pin.id);
    });
    labelsLayer.appendChild(el);
    pin.el = el;
  });

  function updateProjectedLabels() {
    if (!showLabels) {
      labelsLayer.style.display = 'none';
      return;
    }
    labelsLayer.style.display = 'block';
    const w = window.innerWidth;
    const h = window.innerHeight;

    telemetryPins.forEach((pin) => {
      projVec.copy(pin.pos).project(ctx.activeCamera);
      const isVisible = projVec.z >= -1 && projVec.z <= 1;
      if (!isVisible) {
        pin.el.style.opacity = '0';
        pin.el.style.pointerEvents = 'none';
        return;
      }
      const sx = (projVec.x * 0.5 + 0.5) * w;
      const sy = (-projVec.y * 0.5 + 0.5) * h;
      pin.el.style.opacity = '1';
      pin.el.style.pointerEvents = 'auto';
      pin.el.style.left = `${sx}px`;
      pin.el.style.top = `${sy}px`;
    });
  }

  // --- 2. State-Driven Telemetry Slider ---
  let simTemp = 48.0;
  let simRpm = 1450;
  let simStatus = 'NOMINAL';

  const sliderEl = document.getElementById('telemetry-slider');
  const tempEl = document.getElementById('telemetry-temp');
  const rpmEl = document.getElementById('telemetry-rpm');
  const badgeEl = document.getElementById('telemetry-status-badge');
  const chillerPin = telemetryPins.find((p) => p.dynamic);

  function updateTelemetry(val) {
    const pct = Number(val) / 100;
    simTemp = 26 + pct * 74;
    simRpm = Math.round(700 + pct * 2500);

    tempEl.textContent = `${simTemp.toFixed(1)}°C`;
    rpmEl.textContent = `${simRpm.toLocaleString()} RPM`;

    let hex = 0x10b981;
    if (simTemp >= 80) {
      simStatus = 'CRITICAL';
      hex = 0xef4444;
      badgeEl.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-red-500/20 text-red-300 border border-red-500/50';
    } else if (simTemp >= 60) {
      simStatus = 'WARNING';
      hex = 0xf59e0b;
      badgeEl.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/50';
    } else {
      simStatus = 'NOMINAL';
      hex = 0x10b981;
      badgeEl.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40';
    }
    badgeEl.textContent = simStatus;

    MATS.statusRing.color.setHex(hex);
    MATS.statusRing.emissive.setHex(hex);
    MATS.statusRing.emissiveIntensity = simTemp >= 80 ? 2.2 : 1.3;

    if (chillerPin && chillerPin.el) {
      chillerPin.el.textContent = `Chiller-83 • ${simTemp.toFixed(1)}°C`;
      chillerPin.el.style.borderColor = simTemp >= 80 ? '#ef4444' : simTemp >= 60 ? '#f59e0b' : '#34d399';
    }

    ASSETS_DATA.chiller83.metric1 = `Temp: ${simTemp.toFixed(1)}°C (${simStatus})`;
    ASSETS_DATA.chiller83.metric2 = `Speed: ${simRpm.toLocaleString()} RPM`;
    if (ctx.selectedId === 'chiller83') {
      document.getElementById('info-metric-1').textContent = ASSETS_DATA.chiller83.metric1;
      document.getElementById('info-metric-2').textContent = ASSETS_DATA.chiller83.metric2;
    }
  }

  sliderEl.addEventListener('input', (e) => updateTelemetry(e.target.value));
  updateTelemetry(30);

  // --- 3. Golden-Yellow Highlight System ---
  let highlightedMeshes = [];

  function clearHighlight() {
    highlightedMeshes.forEach(({ mesh, clonedMat }) => {
      const baseMat = ctx.currentRenderMode === 'realistic'
        ? origMatMap.get(mesh)
        : ctx.currentRenderMode === 'clay'
          ? MATS.clay
          : MATS.wireframe;
      if (baseMat) mesh.material = baseMat;
      if (clonedMat) clonedMat.dispose();
    });
    highlightedMeshes = [];
  }

  function applyHighlight(group) {
    clearHighlight();
    if (!group) return;

    group.traverse((c) => {
      if (!c.isMesh) return;
      const orig = origMatMap.get(c);
      if (!orig || orig === MATS.statusRing) return;

      if (ctx.currentRenderMode === 'wireframe') {
        c.material = MATS.highlightWire;
        highlightedMeshes.push({ mesh: c, clonedMat: null });
      } else if (orig.map && orig !== MATS.concrete && orig !== MATS.corrugated) {
        const cloned = orig.clone();
        cloned.color.setHex(0xfef08a);
        if (cloned.emissive) {
          cloned.emissive.setHex(0xd97706);
          cloned.emissiveIntensity = 0.35;
        }
        c.material = cloned;
        highlightedMeshes.push({ mesh: c, clonedMat: cloned });
      } else {
        c.material = MATS.highlight;
        highlightedMeshes.push({ mesh: c, clonedMat: null });
      }
    });
  }

  // --- 4. Camera Mode, Focus, Helpers & Toggles ---
  let cameraMode = 'perspective';
  let camLerpGoal = null;
  let showPiP = true;
  let gateOpen = false;
  let debugEnabled = false;

  const axesHelper = new THREE.AxesHelper(22);
  axesHelper.position.set(0, 0.25, 0);
  axesHelper.visible = false;
  scene.add(axesHelper);

  const gridHelper = new THREE.GridHelper(130, 26, 0x14b8a6, 0x334155);
  gridHelper.position.y = 0.08;
  gridHelper.visible = false;
  scene.add(gridHelper);

  function focusCamera(key) {
    const preset = FOCUS_PRESETS[key];
    if (!preset) return;
    document.querySelectorAll('.focus-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.focus === key);
    });
    camLerpGoal = {
      pos: new THREE.Vector3(...preset.pos),
      target: new THREE.Vector3(...preset.target)
    };
  }

  function setCameraMode(mode) {
    if (mode === cameraMode) return;
    cameraMode = mode;
    camLerpGoal = null;

    const curTarget = controls.target.clone();
    if (mode === 'isometric') {
      const dist = 92;
      const elev = Math.atan(1 / Math.SQRT2);
      const azim = Math.PI / 4;
      orthoCamera.position.set(
        curTarget.x + dist * Math.cos(elev) * Math.sin(azim),
        curTarget.y + dist * Math.sin(elev),
        curTarget.z + dist * Math.cos(elev) * Math.cos(azim)
      );
      orthoCamera.zoom = 1.0;
      orthoCamera.updateProjectionMatrix();
      ctx.activeCamera = orthoCamera;
      document.getElementById('footer-cam').textContent = 'Isometric (Ortho)';
    } else {
      perspCamera.position.copy(orthoCamera.position);
      ctx.activeCamera = perspCamera;
      document.getElementById('footer-cam').textContent = 'Perspective';
    }

    controls.object = ctx.activeCamera;
    controls.target.copy(curTarget);
    controls.update();

    document.getElementById('cam-persp-btn').classList.toggle('active-cyan', mode === 'perspective');
    document.getElementById('cam-iso-btn').classList.toggle('active-cyan', mode === 'isometric');
  }

  document.getElementById('cam-persp-btn').addEventListener('click', () => setCameraMode('perspective'));
  document.getElementById('cam-iso-btn').addEventListener('click', () => setCameraMode('isometric'));

  document.querySelectorAll('.focus-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.focus;
      focusCamera(key);
      if (ASSETS_DATA[key]) selectAsset(key);
    });
  });

  const pipFrameEl = document.getElementById('pip-frame');
  document.getElementById('toggle-pip-btn').addEventListener('click', (e) => {
    showPiP = !showPiP;
    e.currentTarget.textContent = `PiP Map: ${showPiP ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('active-cyan', showPiP);
    pipFrameEl.style.display = showPiP ? 'flex' : 'none';
  });

  document.getElementById('toggle-labels-btn').addEventListener('click', (e) => {
    showLabels = !showLabels;
    e.currentTarget.textContent = `3D Labels: ${showLabels ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('active-cyan', showLabels);
  });

  document.getElementById('toggle-gate-btn').addEventListener('click', (e) => {
    gateOpen = !gateOpen;
    e.currentTarget.textContent = `🚧 ไม้กั้น: ${gateOpen ? 'เปิด' : 'ปิด'}`;
    e.currentTarget.classList.toggle('active-cyan', gateOpen);
  });

  document.getElementById('toggle-debug-btn').addEventListener('click', (e) => {
    debugEnabled = !debugEnabled;
    axesHelper.visible = debugEnabled;
    gridHelper.visible = debugEnabled;
    e.currentTarget.textContent = `Debug: ${debugEnabled ? 'ON' : 'OFF'}`;
    e.currentTarget.classList.toggle('active-cyan', debugEnabled);
  });

  const sidebarEl = document.getElementById('control-sidebar');
  let sidebarOpen = true;
  document.getElementById('toggle-sidebar-btn').addEventListener('click', () => {
    sidebarOpen = !sidebarOpen;
    sidebarEl.style.transform = sidebarOpen ? 'translateX(0)' : 'translateX(-115%)';
  });

  document.querySelectorAll('.time-btn').forEach((b) => {
    b.addEventListener('click', () => {
      const mode = b.dataset.time;
      document.querySelectorAll('.time-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.time === mode));
      applyTimeOfDay(mode, scene, lights, MATS);
    });
  });

  function setRenderMode(mode) {
    ctx.currentRenderMode = mode;
    clearHighlight();
    document.querySelectorAll('.render-btn').forEach((b) => b.classList.toggle('active', b.dataset.render === mode));
    scene.traverse((obj) => {
      if (!obj.isMesh || obj.userData.ignoreRenderMode) return;
      const orig = origMatMap.get(obj);
      if (!orig) return;
      if (mode === 'realistic') obj.material = orig;
      else if (mode === 'clay') obj.material = MATS.clay;
      else if (mode === 'wireframe') obj.material = MATS.wireframe;
    });
    if (ctx.selectedId && assetGroups[ctx.selectedId]) {
      applyHighlight(assetGroups[ctx.selectedId]);
    }
  }

  document.querySelectorAll('.render-btn').forEach((b) => {
    b.addEventListener('click', () => setRenderMode(b.dataset.render));
  });

  // --- 5. Inspection Panel & <5px Drag-Guarded Raycasting ---
  const infoPanel = document.getElementById('info-panel');

  function selectAsset(id) {
    const data = ASSETS_DATA[id];
    if (!data) return;
    ctx.selectedId = id;

    document.getElementById('info-badge').textContent = data.badge;
    document.getElementById('info-floors').textContent = data.floors;
    document.getElementById('info-title-th').textContent = data.nameTh;
    document.getElementById('info-title-en').textContent = data.nameEn;
    document.getElementById('info-metric-1').textContent = data.metric1;
    document.getElementById('info-metric-2').textContent = data.metric2;
    document.getElementById('info-departments').innerHTML = data.departments
      .map((item) => `<li class="flex gap-1.5"><span class="text-teal-400">▸</span><span>${item}</span></li>`)
      .join('');
    document.getElementById('info-arch').textContent = data.arch;
    document.getElementById('footer-selected').textContent = `${data.badge} — ${data.nameTh.split('—')[0].trim()}`;

    infoPanel.classList.remove('translate-x-[120%]', 'opacity-0', 'pointer-events-none');
    if (assetGroups[id]) applyHighlight(assetGroups[id]);
  }

  function clearSelection() {
    ctx.selectedId = null;
    infoPanel.classList.add('translate-x-[120%]', 'opacity-0', 'pointer-events-none');
    document.getElementById('footer-selected').textContent = 'Click any part';
    clearHighlight();
  }

  document.getElementById('close-info-btn').addEventListener('click', clearSelection);
  controls.addEventListener('start', () => { camLerpGoal = null; });

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const guardEl = document.getElementById('footer-guard');
  let downPt = { x: 0, y: 0 };

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downPt = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dragPx = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
    if (dragPx >= 5) {
      guardEl.textContent = `BLOCKED (${Math.round(dragPx)}px drag)`;
      return;
    }
    guardEl.textContent = 'PICKED (<5px)';

    const rect = renderer.domElement.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(ndc, ctx.activeCamera);

    const hits = raycaster.intersectObjects(pickableObjects, false);
    if (hits.length > 0 && hits[0].object.userData.assetId) {
      selectAsset(hits[0].object.userData.assetId);
    } else {
      clearSelection();
    }
  });

  return {
    selectAsset,
    clearSelection,
    focusCamera,
    setRenderMode,
    updateProjectedLabels,
    getSimRpm: () => simRpm,
    isGateOpen: () => gateOpen,
    isShowPiP: () => showPiP,
    getCamLerpGoal: () => camLerpGoal,
    clearCamLerpGoal: () => { camLerpGoal = null; }
  };
}