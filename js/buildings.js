import * as THREE from 'three';
import { addBox, addSign } from './materials.js';

function buildBuilding81(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(-6, 0, 22);

  // Ground floor recessed lobby + shaded colonnade columns
  addBox(g, 39, 3.6, 8.8, -1, 1.8, 0, MATS.window);
  for (let x = -20.5; x <= 18.5; x += 5.5) {
    addBox(g, 0.85, 3.8, 0.85, x, 1.9,  5.3, MATS.concrete);
    addBox(g, 0.85, 3.8, 0.85, x, 1.9, -5.3, MATS.concrete);
  }
  // for (let s = 0; s < 4; s++) {
  //   addBox(g, 1.8 - s * 0.35, 0.22, 6.4, 20.0 + s * 0.2, 0.11 + s * 0.22, 0, MATS.concreteDark);
  // }

  // Floors 2–4 main concrete volume
  addBox(g, 41.5, 8.8, 10.8, -1, 8.1, 0, MATS.concrete);
  [5.2, 8.2, 11.0].forEach((y) => addBox(g, 39.6, 1.7, 11.05, -1, y, 0, MATS.window));
  addBox(g, 41.8, 0.42, 11.1, -1, 3.8, 0, MATS.maroon);

  // Floors 5–6 Cantilevered Overhang
  addBox(g, 46.0, 6.4, 13.4, 0, 15.7, 0, MATS.concrete);
  addBox(g, 43.2, 1.9, 13.55, -0.4, 14.3, 0, MATS.window);
  addBox(g, 43.2, 1.9, 13.55, -0.4, 17.2, 0, MATS.window);

  // Deep vertical Brise-soleil sunshade fins
  const finGeo = new THREE.BoxGeometry(0.24, 2.05, 0.85);
  for (let i = 0; i < 26; i++) {
    const fx = -21.0 + i * 1.65;
    const f5s = new THREE.Mesh(finGeo, MATS.concrete); f5s.position.set(fx, 14.3,  6.85); g.add(f5s);
    const f6s = new THREE.Mesh(finGeo, MATS.concrete); f6s.position.set(fx, 17.2,  6.85); g.add(f6s);
    const f5n = new THREE.Mesh(finGeo, MATS.concrete); f5n.position.set(fx, 14.3, -6.85); g.add(f5n);
    const f6n = new THREE.Mesh(finGeo, MATS.concrete); f6n.position.set(fx, 17.2, -6.85); g.add(f6n);
  }

  // Maroon Roof Parapet Band
  addBox(g, 46.5, 1.25, 13.9, 0, 19.5, 0, MATS.maroon);

  // East narrow end (+X facing Building 85): Louvers, AC units, "81" & "คณะวิศวกรรมศาสตร์" signs
  addBox(g, 0.4, 5.2, 11.4, 22.85, 15.8, 0, MATS.darkSteel);
  for (let z = -5.6; z <= 5.7; z += 2.8) {
    addBox(g, 0.65, 5.4, 0.28, 23.02, 15.8, z, MATS.concrete);
  }
  addBox(g, 0.72, 0.35, 11.8, 23.05, 15.8, 0, MATS.concrete);

  for (let row = 0; row < 2; row++) {
    const baseY = row === 0 ? 14.5 : 17.4;
    for (let s = 0; s < 3; s++) {
      addBox(g, 0.2, 0.1, 11.2, 23.22, baseY + s * 0.34, 0, MATS.concrete);
    }
  }
  [-4.2, -1.4, 1.4, 4.2].forEach((bz) => {
    addBox(g, 0.55, 0.85, 0.92, 23.0, 13.8, bz, MATS.acUnit);
    addBox(g, 0.55, 0.85, 0.92, 23.0, 16.7, bz, MATS.acUnit);
  });

  addBox(g, 0.4, 1.2, 13.4, 22.95, 12.85, 0, MATS.concrete);
  addSign(g, '81', 2.8, 1.05, 23.22, 12.85, 0, Math.PI / 2, '#eceef0', '#9b1c31', 170, 512, 192);

  addBox(g, 0.45, 2.4, 10.8, 19.75, 10.2, 0, MATS.concrete);
  addSign(g, 'คณะวิศวกรรมศาสตร์', 9.8, 1.65, 20.02, 10.25, 0, Math.PI / 2, '#eceef0', '#9b1c31', 112, 1024, 180);

  // Rooftop penthouse & solar array
  addBox(g, 6.2, 2.8, 5.2, -11, 21.4, 0, MATS.concreteDark);
  for (let x = 2; x <= 14; x += 3) {
    const sp = addBox(g, 2.2, 0.12, 4.2, x, 20.6, 0, MATS.solarPanel);
    sp.rotation.z = 0.18;
  }

  registerAsset('81', g);
}

function buildBuilding82(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(-34, 0, 0);

  addBox(g, 14.0, 12.2, 30.0, 0, 6.1, 0, MATS.concrete);
  addBox(g, 14.4, 0.85, 30.4, 0, 12.2, 0, MATS.maroon);
  addBox(g, 14.3, 0.42, 30.3, 0, 4.1, 0, MATS.maroon);

  for (let z = -10.5; z <= 10.5; z += 5.25) {
    addBox(g, 0.25, 3.2, 3.4, 7.05, 1.6, z, MATS.shutter);
    addBox(g, 1.4, 0.28, 4.0, 7.6, 3.45, z, MATS.concreteDark);
    addBox(g, 0.16, 0.9, 0.16, 7.5, 0.45, z - 2.0, MATS.yellowSafety);
    addBox(g, 0.16, 0.9, 0.16, 7.5, 0.45, z + 2.0, MATS.yellowSafety);
  }

  [6.0, 9.6].forEach((y) => addBox(g, 14.25, 1.9, 27.0, 0, y, 0, MATS.window));
  for (let z = -13.5; z <= 13.5; z += 4.5) {
    addBox(g, 14.5, 8.2, 0.55, 0, 7.9, z, MATS.concrete);
  }

  // Sawtooth Skylight Roof Bays
  for (let z = -10; z <= 10; z += 5.0) {
    addBox(g, 9.6, 1.7, 3.2, 0, 13.1, z, MATS.concrete);
    addBox(g, 9.2, 1.1, 0.18, 0, 13.2, z - 1.62, MATS.window);
    const roof = addBox(g, 9.9, 0.2, 3.8, 0, 14.0, z + 0.1, MATS.corrugated);
    roof.rotation.x = 0.16;
  }

  addSign(g, '82', 2.4, 1.1, 7.12, 10.9, 11.5, Math.PI / 2, '#eceef0', '#9b1c31', 150, 256, 128);
  registerAsset('82', g);
}

function buildBuilding83(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(-12, 0, -22);

  addBox(g, 28.0, 13.8, 12.0, 0, 6.9, 0, MATS.concrete);
  addBox(g, 28.4, 0.9, 12.4, 0, 13.85, 0, MATS.maroon);
  addBox(g, 28.3, 0.42, 12.3, 0, 3.7, 0, MATS.maroon);

  addBox(g, 26.0, 3.1, 1.6, 0, 1.55, 5.5, MATS.window);
  for (let x = -12.5; x <= 12.5; x += 4.16) {
    addBox(g, 0.55, 3.4, 0.55, x, 1.7, 6.3, MATS.concrete);
  }

  [5.2, 8.6, 11.9].forEach((y) => {
    addBox(g, 26.2, 1.8, 12.25, 0, y, 0, MATS.window);
    addBox(g, 27.6, 0.28, 13.2, 0, y + 1.0, 0, MATS.concreteDark);
  });

  addBox(g, 4.8, 2.6, 4.4, -9.8, 15.2, -1.0, MATS.concreteDark);
  addSign(g, '83', 2.4, 1.1, 0, 12.6, 6.15, 0, '#eceef0', '#9b1c31', 150, 256, 128);
  registerAsset('83', g);
}

function buildChiller83Assembly(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(-12, 14.3, -22);

  addBox(g, 8.6, 0.45, 4.4, 0.5, 0.22, 0, MATS.darkSteel);

  const chillerMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.35, metalness: 0.45 });
  const chillerBody = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 2.5, 24), chillerMat);
  chillerBody.position.set(-1.6, 1.7, 0);
  g.add(chillerBody);

  const statusRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.14, 12, 32), MATS.statusRing);
  statusRing.rotation.x = Math.PI / 2;
  statusRing.position.set(-1.6, 2.95, 0);
  g.add(statusRing);

  const chillerRotorPivot = new THREE.Group();
  chillerRotorPivot.position.set(-1.6, 3.15, 0);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 14), MATS.metalRoof);
  chillerRotorPivot.add(hub);

  const bladeMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.28, metalness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.34), bladeMat);
    const angle = (i / 6) * Math.PI * 2;
    blade.position.set(Math.cos(angle) * 0.72, 0, Math.sin(angle) * 0.72);
    blade.rotation.y = -angle;
    blade.rotation.x = 0.22;
    chillerRotorPivot.add(blade);
  }
  g.add(chillerRotorPivot);

  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.8, 14), MATS.metalRoof);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0.5, 1.9, 0);
  g.add(pipe);

  [-0.2, 1.2].forEach((px) => {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.14, 14), MATS.darkSteel);
    flange.rotation.z = Math.PI / 2;
    flange.position.set(px, 1.9, 0);
    g.add(flange);
  });

  const tankMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.32, metalness: 0.5 });
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 3.0, 24), tankMat);
  tank.position.set(2.6, 1.95, 0);
  g.add(tank);

  const levelRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.09, 10, 32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.8 })
  );
  levelRing.rotation.x = Math.PI / 2;
  levelRing.position.set(2.6, 3.05, 0);
  g.add(levelRing);

  registerAsset('chiller83', g);
  return chillerRotorPivot;
}

function buildBuilding84(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(19, 0, -20);

  addBox(g, 24.0, 13.8, 12.0, 0, 6.9, 0, MATS.concrete);
  addBox(g, 24.4, 0.95, 12.4, 0, 13.85, 0, MATS.maroon);
  addBox(g, 24.3, 0.65, 12.3, 0, 7.1, 0, MATS.maroon);

  [5.2, 8.6, 11.9].forEach((y) => {
    addBox(g, 22.2, 1.75, 12.25, 0, y, 0, MATS.window);
    addBox(g, 24.25, 1.75, 9.2, 0, y, 0, MATS.window);
  });

  for (let x = -10; x <= 10; x += 2.5) {
    addBox(g, 0.22, 9.6, 0.55, x, 8.8, 6.15, MATS.concrete);
  }

  addBox(g, 22.8, 0.2, 10.8, 0, 13.95, 0, MATS.terracotta);
  for (let x = -7; x <= 2; x += 3) {
    const sp = addBox(g, 2.2, 0.12, 4.4, x, 14.5, -1, MATS.solarPanel);
    sp.rotation.z = 0.18;
  }

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.45, 8.5, 4), MATS.darkSteel);
  mast.position.set(8.5, 18.2, 1.2);
  g.add(mast);

  const commsBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 10), MATS.beaconRed);
  commsBeacon.position.set(8.5, 22.6, 1.2);
  g.add(commsBeacon);

  addSign(g, '84', 2.4, 1.1, 0, 12.6, 6.15, 0, '#eceef0', '#9b1c31', 150, 256, 128);
  registerAsset('84', g);
  return commsBeacon;
}

function buildBuilding85(MATS, registerAsset) {
  const g = new THREE.Group();
  g.position.set(25, 0, 11);

  addBox(g, 13.0, 9.6, 12.0, 0, 4.8, 0, MATS.concrete);
  addBox(g, 13.4, 0.95, 12.4, 0, 4.4, 0, MATS.maroon);
  addBox(g, 13.4, 0.95, 12.4, 0, 9.1, 0, MATS.maroon);

  addBox(g, 13.15, 2.0, 10.4, 0, 2.1, 0, MATS.window);
  addBox(g, 11.2, 2.0, 12.15, 0, 2.1, 0, MATS.window);
  addBox(g, 13.15, 1.4, 10.6, 0, 6.8, 0, MATS.window);

  addBox(g, 11.0, 2.2, 10.2, 0, 10.6, 0, MATS.concreteDark);
  addBox(g, 11.2, 1.3, 8.6, 0, 10.6, 0, MATS.window);

  // const vaultGeo = new THREE.CylinderGeometry(9.2, 9.2, 13.8, 28, 1, false, -0.58, 1.16);
  // const vault = new THREE.Mesh(vaultGeo, MATS.corrugated);
  // vault.rotation.z = Math.PI / 2;
  // vault.scale.set(0.28, 1, 1.05);
  // vault.position.set(0, 10.7, 0);
  // g.add(vault);

  // Skywalk Bridge connecting Bldg 85 to Bldg 81
  // addBox(g, 8.0, 2.8, 3.2, -9.2, 5.8, 6.2, MATS.concrete);
  // addBox(g, 7.6, 1.4, 3.35, -9.2, 5.9, 6.2, MATS.window);
  // addBox(g, 8.2, 0.4, 3.4, -9.2, 7.3, 6.2, MATS.maroon);

  // Articulated Tracking Satellite Dish
  const dishBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 1.4, 10), MATS.darkSteel);
  dishBase.position.set(6, 10.3, -5.5);
  g.add(dishBase);

  const trackingDishPivot = new THREE.Group();
  trackingDishPivot.position.set(6, 11.1, -5.5);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(1.15, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2.2), MATS.concrete);
  dish.rotation.x = -0.85;
  const lnb = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.9, 8), MATS.darkSteel);
  lnb.position.set(-0.1, -0.25, -0.2);
  lnb.rotation.x = -0.85;
  trackingDishPivot.add(dish, lnb);
  g.add(trackingDishPivot);

  addSign(g, '85', 2.0, 0.9, 6.62, 7.9, 4.2, Math.PI / 2, '#eceef0', '#9b1c31', 140, 256, 128);
  registerAsset('85', g);
  return trackingDishPivot;
}

export function buildAllBuildings(ctx) {
  const { MATS, registerAsset } = ctx;
  buildBuilding81(MATS, registerAsset);
  buildBuilding82(MATS, registerAsset);
  buildBuilding83(MATS, registerAsset);
  const chillerRotorPivot = buildChiller83Assembly(MATS, registerAsset);
  const commsBeacon = buildBuilding84(MATS, registerAsset);
  const trackingDishPivot = buildBuilding85(MATS, registerAsset);

  return { chillerRotorPivot, commsBeacon, trackingDishPivot };
}