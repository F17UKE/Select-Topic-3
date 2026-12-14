import * as THREE from 'three';

function makeTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  drawFn(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.anisotropy = 8;
  return t;
}

function createWindowPair() {
  const c1 = document.createElement('canvas'); c1.width = 512; c1.height = 512;
  const ctx = c1.getContext('2d');
  const c2 = document.createElement('canvas'); c2.width = 512; c2.height = 512;
  const ectx = c2.getContext('2d');

  ctx.fillStyle = '#202b38'; ctx.fillRect(0, 0, 512, 512);
  ectx.fillStyle = '#000000'; ectx.fillRect(0, 0, 512, 512);

  const cols = 4, rows = 2, cw = 128, ch = 256, pad = 8;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * cw + pad, y = r * ch + pad, w = cw - pad * 2, h = ch - pad * 2;
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, '#1e3a52');
      g.addColorStop(0.5, '#2c5373');
      g.addColorStop(1, '#132433');
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.fillRect(x, y, w, h * (0.2 + Math.random() * 0.3));
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, w, h);

      if (Math.random() < 0.48) {
        ectx.fillStyle = Math.random() < 0.65 ? '#ffe0a3' : '#cfe9ff';
        ectx.fillRect(x + 3, y + 3, w - 6, h - 6);
      }
    }
  }

  const map = new THREE.CanvasTexture(c1);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;

  const emissiveMap = new THREE.CanvasTexture(c2);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;

  return { map, emissiveMap };
}

export function createSignTex(text, bg = '#eceef0', color = '#9b1c31', fontSize = 110, w = 1024, h = 256) {
  return makeTex(w, h, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = color;
    ctx.font = `800 ${fontSize}px "Sarabun", "Inter", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, w / 2, h / 2 + 4);
  });
}

export function addBox(parent, w, h, d, x, y, z, mat) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  parent.add(m);
  return m;
}

export function addSign(parent, text, w, h, x, y, z, rotY, bg = '#eceef0', color = '#9b1c31', fs = 110, tw = 1024, th = 256) {
  const mat = new THREE.MeshStandardMaterial({ map: createSignTex(text, bg, color, fs, tw, th), roughness: 0.55 });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  parent.add(m);
  return m;
}

export function createMaterials() {
  const concreteTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#eceef0';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6500; i++) {
      const v = Math.random() > 0.5 ? 255 : 0;
      ctx.fillStyle = `rgba(${v},${v},${v},${Math.random() * 0.035})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    ctx.strokeStyle = 'rgba(30,41,59,0.07)';
    ctx.lineWidth = 1;
    for (let y = 0; y <= h; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    for (let x = 0; x <= w; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
  }, 2, 2);

  const paverTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#c8c4bc';
    ctx.fillRect(0, 0, w, h);
    const bw = 64, bh = 32;
    for (let r = 0; r < h / bh; r++) {
      const off = (r % 2) * (bw / 2);
      for (let c = -1; c <= w / bw; c++) {
        const shade = 192 + Math.floor(Math.random() * 24);
        ctx.fillStyle = `rgb(${shade},${shade - 3},${shade - 8})`;
        ctx.fillRect(c * bw + off + 2, r * bh + 2, bw - 4, bh - 4);
      }
    }
  }, 10, 10);

  const grassTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#477839';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 14000; i++) {
      const g = 88 + Math.random() * 62;
      const r = 48 + Math.random() * 34;
      ctx.fillStyle = `rgba(${r},${g},42,0.45)`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 4);
    }
  }, 5, 5);

  const asphaltTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#2d323b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      const v = 32 + Math.random() * 42;
      ctx.fillStyle = `rgb(${v},${v},${v + 5})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
  }, 10, 10);

  const corrugatedTex = makeTex(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 8) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x, 0, 3, h);
      ctx.fillStyle = 'rgba(30,41,59,0.28)'; ctx.fillRect(x + 4, 0, 3, h);
    }
  }, 4, 2);

  const acTex = makeTex(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#dde3ea'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 6; ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.beginPath(); ctx.arc(105, 128, 72, 0, Math.PI * 2);
    ctx.fillStyle = '#1e293b'; ctx.fill();
    ctx.strokeStyle = '#64748b'; ctx.lineWidth = 4; ctx.stroke();
    for (let r = 24; r <= 62; r += 19) {
      ctx.beginPath(); ctx.arc(105, 128, r, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = '#94a3b8';
    for (let y = 52; y < 205; y += 16) ctx.fillRect(194, y, 42, 6);
  });

  const winPair = createWindowPair();

  return {
    concrete:      new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.78, metalness: 0.04 }),
    concreteDark:  new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.78, metalness: 0.08 }),
    maroon:        new THREE.MeshStandardMaterial({ color: 0x9b1c31, roughness: 0.48, metalness: 0.12 }),
    corrugated:    new THREE.MeshStandardMaterial({ map: corrugatedTex, roughness: 0.34, metalness: 0.65 }),
    metalRoof:     new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.35, metalness: 0.62 }),
    darkSteel:     new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.55 }),
    shutter:       new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.48, metalness: 0.55 }),
    terracotta:    new THREE.MeshStandardMaterial({ color: 0xc86a4b, roughness: 0.85, metalness: 0.04 }),
    wood:          new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.82, metalness: 0.02 }),
    yellowSafety:  new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.2 }),
    solarPanel:    new THREE.MeshStandardMaterial({ color: 0x172554, roughness: 0.18, metalness: 0.75 }),
    acUnit:        new THREE.MeshStandardMaterial({ map: acTex, roughness: 0.55, metalness: 0.25 }),
    paver:         new THREE.MeshStandardMaterial({ map: paverTex, roughness: 0.86, metalness: 0.02 }),
    grass:         new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.92, metalness: 0.0 }),
    asphalt:       new THREE.MeshStandardMaterial({ map: asphaltTex, roughness: 0.90, metalness: 0.04 }),
    water:         new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.12, metalness: 0.35, transparent: true, opacity: 0.84 }),
    window:        new THREE.MeshStandardMaterial({
      map: winPair.map,
      emissive: new THREE.Color(0xffdfa8),
      emissiveMap: winPair.emissiveMap,
      emissiveIntensity: 0.0,
      roughness: 0.14,
      metalness: 0.68
    }),
    lampGlow:      new THREE.MeshStandardMaterial({ color: 0xfff8dc, emissive: 0xffd27d, emissiveIntensity: 0.0 }),
    beaconRed:     new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.5 }),
    clay:          new THREE.MeshStandardMaterial({ color: 0xe6e4df, roughness: 0.85, metalness: 0.02 }),
    wireframe:     new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true }),
    highlight:     new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xd97706, emissiveIntensity: 0.38, roughness: 0.32, metalness: 0.12 }),
    highlightWire: new THREE.MeshBasicMaterial({ color: 0xfacc15, wireframe: true }),
    statusRing:    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.4 }),
    trunk:         new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.94, metalness: 0.0 }),
    palmTrunk:     new THREE.MeshStandardMaterial({ color: 0x7c624d, roughness: 0.9, metalness: 0.0 }),
    foliage1:      new THREE.MeshStandardMaterial({ color: 0x2d6a31, roughness: 0.85, metalness: 0.0 }),
    foliage2:      new THREE.MeshStandardMaterial({ color: 0x3e8238, roughness: 0.84, metalness: 0.0 }),
    foliage3:      new THREE.MeshStandardMaterial({ color: 0x55983e, roughness: 0.82, metalness: 0.0 }),
    palmFrond:     new THREE.MeshStandardMaterial({ color: 0x2f7d32, roughness: 0.72, side: THREE.DoubleSide })
  };
}