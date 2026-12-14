import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { ASSETS_DATA } from './config.js';

export function initGlbLoader(ctx, ui) {
  const { scene, pickableObjects, assetGroups, origMatMap } = ctx;
  const gltfLoader = new GLTFLoader();
  const glbFileInput = document.getElementById('glb-file-input');
  const glbStatusEl = document.getElementById('glb-status');
  const glbFilenameEl = document.getElementById('glb-filename');

  let currentGlbGroup = null;

  function disposeAndRemoveGlb() {
    if (!currentGlbGroup) return;
    if (ctx.selectedId === 'customGlb') ui.clearSelection();

    currentGlbGroup.traverse((c) => {
      if (c.isMesh) {
        const idx = pickableObjects.indexOf(c);
        if (idx !== -1) pickableObjects.splice(idx, 1);
        if (c.geometry) c.geometry.dispose();
        const mat = origMatMap.get(c) || c.material;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else if (mat && mat.dispose) mat.dispose();
      }
    });

    scene.remove(currentGlbGroup);
    delete assetGroups['customGlb'];
    currentGlbGroup = null;
    glbStatusEl.classList.add('hidden');
  }

  document.getElementById('load-glb-btn').addEventListener('click', () => {
    glbFileInput.value = '';
    glbFileInput.click();
  });

  document.getElementById('clear-glb-btn').addEventListener('click', disposeAndRemoveGlb);

  glbFileInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const objectUrl = URL.createObjectURL(file);
    glbFilenameEl.textContent = `กำลังโหลด ${file.name}...`;
    glbStatusEl.classList.remove('hidden');

    gltfLoader.load(
      objectUrl,
      (gltf) => {
        URL.revokeObjectURL(objectUrl);
        disposeAndRemoveGlb();

        const model = gltf.scene;
        const wrapper = new THREE.Group();
        wrapper.position.set(6, 0.42, 7.5);
        wrapper.add(model);

        wrapper.userData.assetId = 'customGlb';
        wrapper.traverse((c) => {
          if (c.isMesh) {
            c.castShadow = true;
            c.receiveShadow = true;
            c.userData.assetId = 'customGlb';
            origMatMap.set(c, c.material);
            pickableObjects.push(c);
          }
        });

        currentGlbGroup = wrapper;
        assetGroups['customGlb'] = wrapper;
        scene.add(wrapper);

        ASSETS_DATA.customGlb.nameTh = `โมเดล 3D — ${file.name}`;
        ASSETS_DATA.customGlb.metric1 = `File: ${file.name.slice(0, 16)}`;
        glbFilenameEl.textContent = file.name;
        glbStatusEl.classList.remove('hidden');

        if (ctx.currentRenderMode !== 'realistic') {
          ui.setRenderMode(ctx.currentRenderMode);
        }

        ui.focusCamera('customGlb');
        ui.selectAsset('customGlb');
      },
      undefined,
      (err) => {
        URL.revokeObjectURL(objectUrl);
        console.error('GLB Load Error:', err);
        glbFilenameEl.textContent = 'โหลดไฟล์ไม่สำเร็จ (.glb/.gltf)';
      }
    );
  });
}