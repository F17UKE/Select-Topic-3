import * as THREE from 'three';
import { createSignTexture } from './materials.js';

function tagBuilding(group, id, interactiveMeshes) {
  group.traverse((child) => {
    if (child.isMesh) {
      child.castShadow = true;
      child.receiveShadow = true;
      child.userData.buildingId = id;
      interactiveMeshes.push(child);
    }
  });
}

function addBox(parent, w, h, d, x, y, z, mat) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

// อาคาร 81: คานยื่นชั้น 5-6, ครีบกันแดด Brise-soleil, ป้าย "81" และ "คณะวิศวกรรมศาสตร์" ด้านแคบฝั่งตะวันออก (+X)
function createBuilding81(mats) {
  const g = new THREE.Group();
  g.position.set(-6, 0, 20);

  // ฐานอาคารชั้น 1-4
  addBox(g, 42, 10.5, 11.5, -1, 5.25, 0, mats.concrete);
  // เสาโครงสร้างชั้นล่าง
  for (let x = -20; x <= 18; x += 6) {
    addBox(g, 0.9, 10.5, 0.9, x, 5.25, 6.2, mats.concreteDark);
    addBox(g, 0.9, 10.5, 0.9, x, 5.25, -6.2, mats.concreteDark);
  }

  // ส่วนยื่น Cantilever ชั้น 5-6
  addBox(g, 46, 6.5, 13.5, 0, 13.75, 0, mats.concrete);
  // แถบสีแดงเลือดหมูขอบดาดฟ้า
  addBox(g, 46.4, 1.1, 13.9, 0, 17.5, 0, mats.maroon);

  // กระจกและครีบกันแดดแนวยาว (ทิศเหนือ-ใต้)
  addBox(g, 42, 4.4, 13.6, 0, 13.7, 0, mats.glass);
  for (let x = -20.5; x <= 20.5; x += 1.8) {
    addBox(g, 0.25, 4.8, 0.7, x, 13.7, 6.85, mats.concrete);
    addBox(g, 0.25, 4.8, 0.7, x, 13.7, -6.85, mats.concrete);
  }

  // === ด้านแคบฝั่งตะวันออก (+X) ที่ติดกับตึก 85 ===
  // ช่องระแนงกันแดด 2 แถว x 4 คอลัมน์ + คอยล์ร้อนแอร์ 3D
  addBox(g, 0.4, 4.8, 11.2, 23.05, 13.7, 0, mats.darkSteel);
  for (let row = 0; row < 2; row++) {
    const ry = 12.4 + row * 2.5;
    addBox(g, 0.7, 0.22, 11.4, 23.15, ry + 1.1, 0, mats.concrete);
    for (let col = 0; col < 4; col++) {
      const cz = -4.0 + col * 2.65;
      addBox(g, 0.65, 1.1, 0.9, 22.95, ry, cz, mats.concreteDark); // คอยล์ร้อนแอร์
      if (row === 0) addBox(g, 0.7, 5.0, 0.25, 23.15, 13.7, cz - 1.32, mats.concrete);
    }
  }

  // ป้ายเลข "81" ใต้ขอบคานยื่นฝั่งตะวันออก (+X)
  const sign81Mat = new THREE.MeshStandardMaterial({
    map: createSignTexture('81', { font: 'bold 90px sans-serif', width: 256, height: 128 }),
    roughness: 0.6,
  });
  const sign81 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.5), sign81Mat);
  sign81.rotation.y = Math.PI / 2;
  sign81.position.set(23.12, 10.9, 3.6);
  g.add(sign81);

  // ป้าย "คณะวิศวกรรมศาสตร์" บนผนังชั้น 2-3 ด้านแคบฝั่งตะวันออก (+X)
  const signFacMat = new THREE.MeshStandardMaterial({
    map: createSignTexture('คณะวิศวกรรมศาสตร์', {
      font: 'bold 54px "Segoe UI", "Noto Sans Thai", sans-serif',
      width: 640,
      height: 128,
    }),
    roughness: 0.6,
  });
  const signFac = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.7), signFacMat);
  signFac.rotation.y = Math.PI / 2;
  signFac.position.set(20.12, 7.2, 0);
  g.add(signFac);

  return g;
}

// อาคาร 85: หลังคาโค้งเมทัลชีท, แถบแดง 2 แถบ, สกายวอล์กเชื่อมตึก 81, จานดาวเทียม
function createBuilding85(mats) {
  const g = new THREE.Group();
  g.position.set(22, 0, 10);

  addBox(g, 16, 11, 14, 0, 5.5, 0, mats.concrete);
  addBox(g, 16.4, 0.9, 14.4, 0, 5.2, 0, mats.maroon);
  addBox(g, 16.4, 0.9, 14.4, 0, 9.6, 0, mats.maroon);
  addBox(g, 16.2, 1.8, 12.6, 0, 7.4, 0, mats.glass);

  // หลังคาโค้งเมทัลชีท
  const roofGeo = new THREE.CylinderGeometry(8.2, 8.2, 14.4, 24, 1, false, -Math.PI / 3, (2 * Math.PI) / 3);
  const roof = new THREE.Mesh(roofGeo, mats.metalRoof);
  roof.rotation.x = Math.PI / 2;
  roof.scale.set(1, 1, 0.32);
  roof.position.set(0, 9.2, 0);
  g.add(roof);

  // สกายวอล์กเชื่อมตึก 81
  addBox(g, 5.5, 2.6, 3.2, -9.5, 7.2, 5.5, mats.concrete);
  addBox(g, 5.6, 0.45, 3.4, -9.5, 8.6, 5.5, mats.maroon);

  // จานดาวเทียมดาดฟ้า
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.1, 16, 12, 0, Math.PI * 2, 0, Math.PI / 3), mats.concreteDark);
  dish.position.set(6, 12.2, -5);
  dish.rotation.set(0.7, 0.5, 0);
  g.add(dish);

  return g;
}

// อาคาร 82: โรงฝึกงาน ประตูม้วน และหลังคา Sawtooth
function createBuilding82(mats) {
  const g = new THREE.Group();
  g.position.set(-32, 0, 0);

  addBox(g, 14, 10, 28, 0, 5, 0, mats.concrete);
  addBox(g, 14.3, 0.8, 28.3, 0, 10.2, 0, mats.maroon);
  addBox(g, 14.2, 2.2, 24, 0, 7.2, 0, mats.glass);

  // ประตูม้วนโรงฝึกงาน
  for (let z = -9; z <= 9; z += 6) {
    addBox(g, 0.3, 3.6, 4.0, 7.05, 1.8, z, mats.darkSteel);
  }

  // หลังคาช่องแสง Sawtooth
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(4.2, 0);
  shape.lineTo(0, 1.8);
  shape.closePath();
  const sawGeo = new THREE.ExtrudeGeometry(shape, { depth: 13.6, bevelEnabled: false });

  for (let z = -12; z < 12; z += 4.5) {
    const saw = new THREE.Mesh(sawGeo, mats.metalRoof);
    saw.rotation.y = Math.PI / 2;
    saw.position.set(-6.8, 10.5, z + 4.2);
    g.add(saw);
  }

  return g;
}

// อาคาร 83: กันสาดแนวนอน + Chiller ดาดฟ้า
function createBuilding83(mats) {
  const g = new THREE.Group();
  g.position.set(-12, 0, -20);

  addBox(g, 28, 13, 12, 0, 6.5, 0, mats.concrete);
  addBox(g, 28.4, 0.9, 12.4, 0, 13.2, 0, mats.maroon);

  for (let floor = 1; floor <= 3; floor++) {
    const y = floor * 3.1;
    addBox(g, 26, 1.4, 12.15, 0, y, 0, mats.glass);
    addBox(g, 28.8, 0.25, 13.2, 0, y + 0.95, 0, mats.concreteDark);
  }

  // เครื่อง Chiller บนดาดฟ้า
  addBox(g, 4.5, 2.0, 3.0, -7, 14.5, 0, mats.darkSteel);
  addBox(g, 4.5, 2.0, 3.0, -1, 14.5, 0, mats.darkSteel);

  return g;
}

// อาคาร 84: ดาดฟ้าสีส้มอิฐ + เสาสื่อสาร
function createBuilding84(mats) {
  const g = new THREE.Group();
  g.position.set(18, 0, -18);

  addBox(g, 24, 13, 12, 0, 6.5, 0, mats.concrete);
  addBox(g, 24.4, 0.9, 12.4, 0, 13.2, 0, mats.maroon);
  addBox(g, 22.8, 0.25, 10.8, 0, 13.6, 0, mats.terracotta); // พื้นดาดฟ้าสีส้มอิฐ

  for (let floor = 1; floor <= 3; floor++) {
    addBox(g, 22, 1.5, 12.15, 0, floor * 3.1, 0, mats.glass);
  }

  // เสาสื่อสารบนดาดฟ้า
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 7.5, 8), mats.darkSteel);
  mast.position.set(8, 17.3, -2);
  g.add(mast);

  return g;
}

export function buildAllBuildings(scene, mats) {
  const buildingsGroup = new THREE.Group();
  const interactiveMeshes = [];

  const builders = [
    ['81', createBuilding81(mats)],
    ['82', createBuilding82(mats)],
    ['83', createBuilding83(mats)],
    ['84', createBuilding84(mats)],
    ['85', createBuilding85(mats)],
  ];

  for (const [id, group] of builders) {
    tagBuilding(group, id, interactiveMeshes);
    buildingsGroup.add(group);
  }

  scene.add(buildingsGroup);
  return { buildingsGroup, interactiveMeshes };
}