import * as THREE from 'three';

export function createLighting(scene) {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  const hemiLight = new THREE.HemisphereLight(0xcfe8ff, 0x4b5d47, 0.65);

  const dirLight = new THREE.DirectionalLight(0xfff6e5, 1.5);
  dirLight.position.set(55, 75, 45);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.set(2048, 2048);
  dirLight.shadow.camera.left = -80;
  dirLight.shadow.camera.right = 80;
  dirLight.shadow.camera.top = 80;
  dirLight.shadow.camera.bottom = -80;

  scene.add(ambientLight, hemiLight, dirLight);
  return { ambientLight, hemiLight, dirLight };
}

function createTree(x, z) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.4, 2.4, 7),
    new THREE.MeshStandardMaterial({ color: 0x6b4c35, roughness: 0.9 })
  );
  trunk.position.y = 1.2;
  trunk.castShadow = true;

  const foliage = new THREE.Mesh(
    new THREE.DodecahedronGeometry(2.1, 1),
    new THREE.MeshStandardMaterial({ color: 0x3f7a38, roughness: 0.85 })
  );
  foliage.position.y = 3.8;
  foliage.castShadow = true;

  g.add(trunk, foliage);
  g.position.set(x, 0, z);
  return g;
}

export function buildEnvironment(scene, mats) {
  const envGroup = new THREE.Group();
  const lampBulbs = [];

  // พื้นดินหลัก
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), mats.concreteDark);
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  ground.userData.ignoreMode = true;
  envGroup.add(ground);

  // ถนนรอบกลุ่มอาคาร 81-85
  const roadLoop = new THREE.Mesh(new THREE.BoxGeometry(104, 0.08, 76), mats.asphalt);
  roadLoop.position.set(-2, 0.04, 0);
  roadLoop.receiveShadow = true;
  envGroup.add(roadLoop);

  // ลานภายในและสนามหญ้ากลางคณะ
  const innerPad = new THREE.Mesh(new THREE.BoxGeometry(88, 0.14, 62), mats.walkway);
  innerPad.position.set(-2, 0.07, 0);
  innerPad.receiveShadow = true;
  envGroup.add(innerPad);

  const lawn = new THREE.Mesh(new THREE.BoxGeometry(36, 0.18, 22), mats.grass);
  lawn.position.set(-4, 0.1, 0);
  lawn.receiveShadow = true;
  envGroup.add(lawn);

  // ทางเดินมีหลังคาเชื่อมลานกลางคณะ
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(28, 0.25, 3.2), mats.maroon);
  canopy.position.set(-4, 3.4, 11);
  canopy.castShadow = true;
  envGroup.add(canopy);

  // ต้นไม้รอบลานกลางคณะ
  const treeCoords = [
    [-18, -6], [-12, 6], [-2, -7], [8, 5], [10, -6], [-20, 8], [26, 22], [-28, 22],
  ];
  treeCoords.forEach(([x, z]) => envGroup.add(createTree(x, z)));

  // เสาไฟส่องสว่างรอบถนน
  const lampMat = new THREE.MeshStandardMaterial({
    color: 0xfff3cc,
    emissive: 0xffd27d,
    emissiveIntensity: 0,
  });
  const lampCoords = [[-44, 30], [0, 34], [38, 26], [40, -28], [-44, -28]];
  lampCoords.forEach(([x, z]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 7, 8), mats.darkSteel);
    pole.position.set(x, 3.5, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), lampMat);
    bulb.position.set(x, 7.1, z);
    bulb.userData.ignoreMode = true;
    envGroup.add(pole, bulb);
    lampBulbs.push(bulb);
  });

  scene.add(envGroup);
  return { envGroup, lampBulbs, lampMat };
}

export function applyTimeOfDay(time, scene, lights, mats, lampMat) {
  if (time === 'day') {
    scene.background = new THREE.Color(0x9fd0f5);
    scene.fog = new THREE.Fog(0x9fd0f5, 120, 260);
    lights.dirLight.color.setHex(0xfff6e5);
    lights.dirLight.intensity = 1.5;
    lights.dirLight.position.set(55, 75, 45);
    lights.ambientLight.intensity = 0.5;
    mats.glass.emissiveIntensity = 0.0;
    lampMat.emissiveIntensity = 0.0;
  } else if (time === 'evening') {
    scene.background = new THREE.Color(0xd98a6c);
    scene.fog = new THREE.Fog(0xd98a6c, 100, 230);
    lights.dirLight.color.setHex(0xff8c52);
    lights.dirLight.intensity = 1.25;
    lights.dirLight.position.set(-65, 25, 40);
    lights.ambientLight.intensity = 0.35;
    mats.glass.emissiveIntensity = 0.35;
    lampMat.emissiveIntensity = 0.8;
  } else {
    scene.background = new THREE.Color(0x0b1220);
    scene.fog = new THREE.Fog(0x0b1220, 90, 220);
    lights.dirLight.color.setHex(0x6b8cff);
    lights.dirLight.intensity = 0.45;
    lights.dirLight.position.set(-40, 60, -40);
    lights.ambientLight.intensity = 0.18;
    mats.glass.emissiveIntensity = 0.85;
    lampMat.emissiveIntensity = 2.2;
  }
}