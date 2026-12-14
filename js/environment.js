import * as THREE from 'three';
import { addBox } from './materials.js';

export function createLightingAndSky(scene) {
  const skyMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(0x3b82f6) },
      bottomColor: { value: new THREE.Color(0xe0f2fe) }
    },
    vertexShader: `varying vec3 vPos; void main(){ vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: `uniform vec3 topColor; uniform vec3 bottomColor; varying vec3 vPos; void main(){ float h = normalize(vPos).y; gl_FragColor = vec4(mix(bottomColor, topColor, pow(max(h,0.0), 0.6)), 1.0); }`
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(280, 28, 18), skyMat);
  skyDome.userData.ignoreRenderMode = true;
  scene.add(skyDome);

  const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x5c6b57, 0.65);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff8eb, 1.85);
  sunLight.position.set(60, 88, 55);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 240;
  const sd = 75;
  sunLight.shadow.camera.left = -sd;
  sunLight.shadow.camera.right = sd;
  sunLight.shadow.camera.top = sd;
  sunLight.shadow.camera.bottom = -sd;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.02;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xbae6fd, 0.35);
  fillLight.position.set(-50, 30, -40);
  scene.add(fillLight);

  return { skyMat, hemiLight, sunLight, fillLight };
}

export function applyTimeOfDay(mode, scene, lights, MATS) {
  const { skyMat, sunLight, hemiLight } = lights;

  if (mode === 'day') {
    skyMat.uniforms.topColor.value.setHex(0x3b82f6);
    skyMat.uniforms.bottomColor.value.setHex(0xe0f2fe);
    scene.fog.color.setHex(0xdbeafe);
    sunLight.color.setHex(0xfff8eb);
    sunLight.intensity = 1.85;
    sunLight.position.set(60, 88, 55);
    hemiLight.intensity = 0.65;
    scene.environmentIntensity = 0.45;
    MATS.window.emissiveIntensity = 0.0;
    MATS.lampGlow.emissiveIntensity = 0.0;
  } else if (mode === 'sunset') {
    skyMat.uniforms.topColor.value.setHex(0x312e81);
    skyMat.uniforms.bottomColor.value.setHex(0xfb923c);
    scene.fog.color.setHex(0xfdba74);
    sunLight.color.setHex(0xff8c42);
    sunLight.intensity = 1.45;
    sunLight.position.set(-75, 24, 48);
    hemiLight.intensity = 0.4;
    scene.environmentIntensity = 0.3;
    MATS.window.emissiveIntensity = 0.45;
    MATS.lampGlow.emissiveIntensity = 1.1;
  } else {
    skyMat.uniforms.topColor.value.setHex(0x020617);
    skyMat.uniforms.bottomColor.value.setHex(0x0f172a);
    scene.fog.color.setHex(0x0b1120);
    sunLight.color.setHex(0x818cf8);
    sunLight.intensity = 0.45;
    sunLight.position.set(-45, 65, -45);
    hemiLight.intensity = 0.22;
    scene.environmentIntensity = 0.16;
    MATS.window.emissiveIntensity = 1.15;
    MATS.lampGlow.emissiveIntensity = 2.6;
  }
}

export function buildCourtyardAndRoads(ctx) {
  const { scene, MATS, origMatMap, registerAsset } = ctx;
  const env = new THREE.Group();

  const outerGround = new THREE.Mesh(
    new THREE.PlaneGeometry(360, 360),
    new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.96 })
  );
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.18;
  outerGround.receiveShadow = true;
  outerGround.userData.ignoreRenderMode = true;
  env.add(outerGround);

  const roadSlab = new THREE.Mesh(new THREE.BoxGeometry(114, 0.16, 86), MATS.asphalt);
  roadSlab.position.set(-2, -0.08, 1);
  roadSlab.receiveShadow = true;
  env.add(roadSlab);

  const pad = new THREE.Mesh(new THREE.BoxGeometry(92, 0.18, 64), MATS.paver);
  pad.position.set(-2, 0.01, 1);
  pad.receiveShadow = true;
  env.add(pad);

  const whiteLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
  const redCurbMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.8 });
  for (let x = -50; x <= 46; x += 5.5) {
    const d1 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.2), whiteLineMat);
    d1.rotation.x = -Math.PI / 2; d1.position.set(x, 0.02, 37.5); env.add(d1);
    const d2 = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.2), whiteLineMat);
    d2.rotation.x = -Math.PI / 2; d2.position.set(x, 0.02, -35.5); env.add(d2);
  }
  for (let i = 0; i < 6; i++) {
    const zStripe = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.45), whiteLineMat);
    zStripe.rotation.x = -Math.PI / 2; zStripe.position.set(22, 0.02, 34.5 + i * 0.9); env.add(zStripe);
  }
  for (let x = -42; x <= 42; x += 2.4) {
    const isRed = Math.floor((x + 44) / 2.4) % 2 === 0;
    addBox(env, 2.35, 0.18, 0.28, x, 0.09, 33.1, isRed ? redCurbMat : MATS.concrete);
  }

  // Central Courtyard Garden (4 Lawn Islands)
  [[-14, -7.5, 14, 9], [6, -7.5, 12, 9], [-14, 7.5, 14, 9], [6, 7.5, 12, 9]].forEach(([x, z, w, d]) => {
    addBox(env, w + 0.6, 0.36, d + 0.6, x, 0.18, z, MATS.concreteDark);
    addBox(env, w, 0.40, d, x, 0.20, z, MATS.grass);
  });

  // Central Octagonal Plaza & Fountain
  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.1, 0.22, 8), MATS.paver);
  plaza.position.set(-4, 0.11, 0);
  plaza.receiveShadow = true;
  env.add(plaza);

  const basinRim = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.32, 12, 32), MATS.concreteDark);
  basinRim.rotation.x = Math.PI / 2;
  basinRim.position.set(-4, 0.42, 0);
  env.add(basinRim);

  const waterSurface = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.28, 32), MATS.water);
  waterSurface.position.set(-4, 0.35, 0);
  env.add(waterSurface);

  const fountainCore = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, 1.35, 16), MATS.concrete);
  fountainCore.position.set(-4, 0.85, 0);
  env.add(fountainCore);

  // Seating Benches around fountain
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const bg = new THREE.Group();
    bg.position.set(-4 + Math.cos(a) * 5.2, 0, Math.sin(a) * 5.2);
    bg.rotation.y = -a + Math.PI / 2;
    addBox(bg, 2.4, 0.12, 0.65, 0, 0.55, 0, MATS.wood);
    addBox(bg, 0.14, 0.45, 0.5, -0.9, 0.25, 0, MATS.darkSteel);
    addBox(bg, 0.14, 0.45, 0.5,  0.9, 0.25, 0, MATS.darkSteel);
    env.add(bg);
  }

  // Wooden Pergola in NW Courtyard
  const perg = new THREE.Group();
  perg.position.set(-14, 0.4, -7.5);
  [[-3.2, -2.0], [3.2, -2.0], [-3.2, 2.0], [3.2, 2.0]].forEach(([px, pz]) => {
    addBox(perg, 0.26, 3.2, 0.26, px, 1.6, pz, MATS.wood);
  });
  addBox(perg, 7.2, 0.22, 0.24, 0, 3.25, -2.0, MATS.wood);
  addBox(perg, 7.2, 0.22, 0.24, 0, 3.25,  2.0, MATS.wood);
  for (let x = -3.2; x <= 3.2; x += 0.8) {
    addBox(perg, 0.12, 0.16, 4.6, x, 3.42, 0, MATS.wood);
  }
  addBox(perg, 2.6, 0.12, 1.2, 0, 0.82, 0, MATS.wood);
  addBox(perg, 2.2, 0.78, 0.8, 0, 0.4, 0, MATS.darkSteel);
  env.add(perg);

  // Outdoor Study Tables with Umbrellas
  [[-12, 7.5], [-16.5, 7.5]].forEach(([tx, tz]) => {
    const tbl = new THREE.Group();
    tbl.position.set(tx, 0.4, tz);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.1, 16), MATS.concrete);
    top.position.y = 0.82;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 10), MATS.darkSteel);
    leg.position.y = 0.4;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 8), MATS.darkSteel);
    pole.position.y = 1.6;
    const umb = new THREE.Mesh(new THREE.ConeGeometry(1.7, 0.65, 8), MATS.maroon);
    umb.position.y = 2.85;
    tbl.add(top, leg, pole, umb);
    env.add(tbl);
  });

  // Covered Walkways
  [
    { w: 2.8, d: 8.5, x: -24.5, z: 12.5 },
    { w: 6.5, d: 2.8, x: -24.0, z: -13.5 },
    { w: 4.4, d: 2.8, x: 4.5,   z: -19.5 },
    { w: 2.8, d: 10.5, x: 18.5, z: -6.5 }
  ].forEach((c) => {
    addBox(env, c.w, 0.22, c.d, c.x, 3.45, c.z, MATS.metalRoof);
    addBox(env, c.w + 0.1, 0.22, c.d + 0.1, c.x, 3.6, c.z, MATS.maroon);
    addBox(env, 0.2, 3.45, 0.2, c.x - c.w / 2 + 0.25, 1.72, c.z - c.d / 2 + 0.25, MATS.darkSteel);
    addBox(env, 0.2, 3.45, 0.2, c.x + c.w / 2 - 0.25, 1.72, c.z + c.d / 2 - 0.25, MATS.darkSteel);
  });

  env.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      origMatMap.set(c, c.material);
    }
  });
  scene.add(env);

  // Articulated Entrance Barrier Gate (Base Hinge Pivot)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(38, 0, 26);
  addBox(gateGroup, 0.75, 1.35, 0.65, 0, 0.68, 0, MATS.yellowSafety);
  addBox(gateGroup, 0.82, 0.22, 0.72, 0, 1.38, 0, MATS.darkSteel);

  const barrierGatePivot = new THREE.Group();
  barrierGatePivot.position.set(0, 1.05, 0.36);
  const armLength = 5.4;
  for (let i = 0; i < 6; i++) {
    const seg = new THREE.Mesh(
      new THREE.BoxGeometry(armLength / 6, 0.14, 0.08),
      i % 2 === 0 ? MATS.maroon : MATS.concrete
    );
    seg.position.set((i + 0.5) * (armLength / 6), 0, 0);
    barrierGatePivot.add(seg);
  }
  gateGroup.add(barrierGatePivot);
  registerAsset('gate', gateGroup);

  return { waterSurface, barrierGatePivot };
}

function createRainTree(x, z, scale, MATS) {
  const tree = new THREE.Group();
  tree.position.set(x, 0.3, z);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.42 * scale, 3.2 * scale, 8), MATS.trunk);
  trunk.position.y = 1.6 * scale;
  tree.add(trunk);

  const foliageMats = [MATS.foliage1, MATS.foliage2, MATS.foliage3];
  [0, 1.25, 2.5, 3.75, 5.0].forEach((ang, idx) => {
    const limbLen = (1.8 + (idx % 2) * 0.45) * scale;
    const limb = new THREE.Mesh(new THREE.CylinderGeometry(0.09 * scale, 0.16 * scale, limbLen, 6), MATS.trunk);
    limb.position.set(Math.cos(ang) * 0.65 * scale, 3.2 * scale, Math.sin(ang) * 0.65 * scale);
    limb.rotation.z = -Math.cos(ang) * 0.55;
    limb.rotation.x = Math.sin(ang) * 0.55;
    tree.add(limb);

    const puff = new THREE.Mesh(
      new THREE.IcosahedronGeometry((1.35 + (idx % 3) * 0.25) * scale, 1),
      foliageMats[idx % foliageMats.length]
    );
    puff.scale.set(1.25, 0.72, 1.25);
    puff.position.set(Math.cos(ang) * 1.45 * scale, (4.35 + (idx % 2) * 0.35) * scale, Math.sin(ang) * 1.45 * scale);
    tree.add(puff);
  });

  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(1.8 * scale, 1), MATS.foliage2);
  crown.scale.set(1.3, 0.75, 1.3);
  crown.position.y = 4.9 * scale;
  tree.add(crown);

  return tree;
}

function createPalmTree(x, z, height, MATS) {
  const palm = new THREE.Group();
  palm.position.set(x, 0.1, z);

  const segs = 6;
  const segH = height / segs;
  for (let i = 0; i < segs; i++) {
    const rBot = 0.24 - i * 0.018;
    const rTop = 0.21 - i * 0.018;
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, segH + 0.05, 8), MATS.palmTrunk);
    seg.position.set(Math.sin(i * 0.22) * 0.28, (i + 0.5) * segH, 0);
    seg.rotation.z = -0.05 * i;
    palm.add(seg);
  }

  const topX = Math.sin((segs - 1) * 0.22) * 0.28;
  const crown = new THREE.Group();
  crown.position.set(topX, height, 0);
  for (let i = 0; i < 9; i++) {
    const ang = (i / 9) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.rotation.y = ang;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.7, 4), MATS.palmFrond);
    frond.scale.set(1.0, 1.0, 0.16);
    frond.rotation.z = -1.18;
    frond.position.set(1.2, 0.25, 0);
    frondPivot.add(frond);
    crown.add(frondPivot);
  }
  palm.add(crown);

  return palm;
}

export function buildTreesAndLamps(ctx) {
  const { scene, MATS, origMatMap } = ctx;
  const natureGroup = new THREE.Group();

  const rainTreeList = [
    [-19, -9, 1.15], [-9, -10.5, 1.0], [3, -10, 1.2], [10.5, -6.5, 0.95],
    [-20, 6.5, 1.1], [-9, 9.5, 0.95], [10.5, 9.5, 1.05],
    [-34, 24, 1.2], [-34, -22, 1.15], [34, -18, 1.25], [36, 2, 1.05]
  ];
  rainTreeList.forEach(([x, z, s]) => natureGroup.add(createRainTree(x, z, s, MATS)));

  const palmList = [
    [17, 29.5, 6.6], [20.5, 28.5, 5.8], [23.5, 29.8, 6.2],
    [4, 30.2, 5.5], [-10, 30.2, 6.0], [-22, 30.2, 5.7]
  ];
  palmList.forEach(([x, z, h]) => natureGroup.add(createPalmTree(x, z, h, MATS)));

  // GPU-Batched InstancedMesh Shrubs & Flowering Bushes
  const shrubPositions = [];
  [[-14, -7.5, 13, 8], [6, -7.5, 11, 8], [-14, 7.5, 13, 8], [6, 7.5, 11, 8]].forEach(([cx, cz, w, d]) => {
    for (let i = 0; i < 14; i++) {
      const edge = i % 4;
      const t = ((i * 0.37) % 1) - 0.5;
      let sx = cx, sz = cz;
      if (edge === 0) { sx = cx + t * w; sz = cz - d / 2 + 0.5; }
      else if (edge === 1) { sx = cx + t * w; sz = cz + d / 2 - 0.5; }
      else if (edge === 2) { sx = cx - w / 2 + 0.5; sz = cz + t * d; }
      else { sx = cx + w / 2 - 0.5; sz = cz + t * d; }
      shrubPositions.push([sx, 0.55, sz, 0.55 + (i % 3) * 0.18]);
    }
  });

  const shrubGeo = new THREE.DodecahedronGeometry(0.65, 1);
  const shrubInst = new THREE.InstancedMesh(shrubGeo, MATS.foliage3, shrubPositions.length);
  const flowerGeo = new THREE.SphereGeometry(0.18, 6, 6);
  const flowerMat = new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.65 });
  const flowerInst = new THREE.InstancedMesh(flowerGeo, flowerMat, shrubPositions.length);

  const dummy = new THREE.Object3D();
  shrubPositions.forEach(([x, y, z, s], idx) => {
    dummy.position.set(x, y, z);
    dummy.scale.set(s * 1.2, s * 0.78, s * 1.2);
    dummy.rotation.y = idx * 0.9;
    dummy.updateMatrix();
    shrubInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(x + 0.2, y + 0.32 * s, z - 0.15);
    dummy.scale.setScalar(0.9 + (idx % 3) * 0.25);
    dummy.updateMatrix();
    flowerInst.setMatrixAt(idx, dummy.matrix);
  });
  shrubInst.instanceMatrix.needsUpdate = true;
  flowerInst.instanceMatrix.needsUpdate = true;
  shrubInst.castShadow = true;
  shrubInst.receiveShadow = true;
  natureGroup.add(shrubInst, flowerInst);

  // Streetlamps
  const lampCoords = [
    [-42, 32], [-16, 32], [12, 32], [35, 30],
    [40, 4], [38, -28], [6, -32], [-26, -32],
    [-44, -8], [-4, 11], [-4, -11]
  ];
  lampCoords.forEach(([x, z]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 5.4, 8), MATS.darkSteel);
    pole.position.set(x, 2.7, z);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.1, 0.1), MATS.darkSteel);
    arm.position.set(x + 0.35, 5.35, z);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), MATS.lampGlow);
    bulb.position.set(x + 0.7, 5.2, z);
    bulb.userData.ignoreRenderMode = true;
    natureGroup.add(pole, arm, bulb);
  });

  natureGroup.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
      origMatMap.set(c, c.material);
    }
  });
  scene.add(natureGroup);
}