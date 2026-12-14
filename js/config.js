import * as THREE from 'three';

export const ASSETS_DATA = {
  '81': {
    id: '81', badge: '81', floors: '6 ชั้น (~19 ม.)',
    nameTh: 'อาคาร 81 — สำนักงานคณบดี / วิศวกรรมอุตสาหการ',
    nameEn: 'Building 81 — Office of the Dean, IE & Classrooms',
    metric1: 'HVAC: 24.2°C', metric2: 'Load: 42 kW',
    departments: [
      'ชั้น 1: โถงต้อนรับ โถงเสาใต้อาคาร (Colonnade) และบันไดหลักฝั่งตะวันออก',
      'ชั้น 2–3: สำนักงานผู้บริหาร, สำนักงานคณบดี, ห้องประชุมวิจิตรวาที',
      'ชั้น 4: ภาควิชาวิศวกรรมอุตสาหการ (IE)',
      'ชั้น 5–6: ห้องบรรยายรวมและห้องเรียน'
    ],
    arch: 'อาคาร 6 ชั้น โดดเด่นด้วยส่วนยื่นคานชั้น 5–6 ครีบกันแดด Brise-soleil และแถบหลังคาสีแดงเลือดหมู มจพ. ด้านแคบฝั่งตะวันออก (+X) ติดกับตึก 85 มีช่องระแนง 2×4 พร้อมคอยล์ร้อนแอร์ ป้าย "81" และป้าย "คณะวิศวกรรมศาสตร์"'
  },
  '82': {
    id: '82', badge: '82', floors: '3 ชั้น + โรงฝึกงาน',
    nameTh: 'อาคาร 82 — วิศวกรรมการผลิต / ศูนย์คอมพิวเตอร์',
    nameEn: 'Building 82 — Production Engineering & Computer Center',
    metric1: 'Workshop: ACTIVE', metric2: 'Load: 38 kW',
    departments: [
      'ชั้น 1: โรงฝึกงานวิศวกรรมการผลิต ประตูม้วนเหล็ก และลานขนถ่าย',
      'ชั้น 2: สำนักงานภาควิชาวิศวกรรมการผลิต',
      'ชั้น 3: ศูนย์คอมพิวเตอร์คณะวิศวกรรมศาสตร์'
    ],
    arch: 'อาคารปฏิบัติการแนวเหนือ-ใต้ฝั่งตะวันตก โดดเด่นด้วยหลังคาช่องแสงแบบฟันเลื่อย (Sawtooth Skylights) ประตูม้วนเหล็ก และเสากันชนสีเหลืองนิรภัย'
  },
  '83': {
    id: '83', badge: '83', floors: '4 ชั้น (~14 ม.)',
    nameTh: 'อาคาร 83 — วิศวกรรมเครื่องกลและการบิน-อวกาศ',
    nameEn: 'Building 83 — Mechanical & Aerospace Engineering',
    metric1: 'Lab Temp: 25.0°C', metric2: 'Load: 46 kW',
    departments: [
      'ชั้น 1–2: ห้องปฏิบัติการเครื่องกล เทอร์โมไดนามิกส์ และอากาศพลศาสตร์',
      'ชั้น 3–4: สำนักงานภาควิชา MAE และห้องบรรยาย',
      'ดาดฟ้า: ระบบ Chiller-83 & Coolant-Tank Digital Twin'
    ],
    arch: 'อาคาร 4 ชั้นฝั่งทิศเหนือ มีกันสาดคอนกรีตแนวนอนต่อเนื่องทุกชั้น โถงบันไดกระจก และติดตั้งชุด Chiller-83 Digital Twin บนดาดฟ้า'
  },
  '84': {
    id: '84', badge: '84', floors: '4 ชั้น (~14 ม.)',
    nameTh: 'อาคาร 84 — วิศวกรรมไฟฟ้าและคอมพิวเตอร์',
    nameEn: 'Building 84 — Electrical & Computer Engineering (ECE)',
    metric1: 'Grid: 380V 3-Ph', metric2: 'Load: 54 kW',
    departments: [
      'ชั้น 1: ห้องปฏิบัติการไฟฟ้ากำลัง และหม้อแปลงไฟฟ้า',
      'ชั้น 2–4: ห้องปฏิบัติการอิเล็กทรอนิกส์ เครือข่าย และโทรคมนาคม',
      'ดาดฟ้า: พื้นกันซึมสีส้มอิฐ แผงโซลาร์เซลล์ และเสาสื่อสาร'
    ],
    arch: 'อาคาร 4 ชั้นฝั่งตะวันออกเฉียงเหนือ ตกแต่งด้วยครีบกันแดดแนวตั้ง แถบสีแดงเลือดหมู พื้นดาดฟ้าสีส้มอิฐ และเสาสื่อสารโครงเหล็กพร้อมไฟกะพริบ'
  },
  '85': {
    id: '85', badge: '85', floors: '4 ชั้น (~13 ม.)',
    nameTh: 'อาคาร 85 — ห้องปฏิบัติการไฟฟ้าฯ และอุตสาหการ',
    nameEn: 'Building 85 — ECE & IE Laboratories',
    metric1: 'Solar: 88% Eff.', metric2: 'Dish: TRACKING',
    departments: [
      'ชั้น 1–2: ห้องปฏิบัติการและสำนักงานวิศวกรรมไฟฟ้าและคอมพิวเตอร์',
      'ชั้น 3–4: ห้องปฏิบัติการวิศวกรรมอุตสาหการ เชื่อมสกายวอล์กสู่อาคาร 81',
      'ดาดฟ้า: จานรับสัญญาณดาวเทียมแบบขยับแกนได้ (Articulated Pivot)'
    ],
    arch: 'อาคารเอกลักษณ์หลังคาโค้งเมทัลชีท (Barrel Vault) แถบคาดสีแดงเลือดหมู 2 แถบ สะพานทางเชื่อมสู่อาคาร 81 และจานดาวเทียมหมุนตามแกน'
  },
  'chiller83': {
    id: 'chiller83', badge: 'DT', floors: 'Lab 03 Assembly',
    nameTh: 'Chiller-83 & Coolant-Tank (ดาดฟ้าอาคาร 83)',
    nameEn: 'Articulated HVAC Cooling Turbine & Coolant Reservoir',
    metric1: 'Temp: 48.0°C', metric2: 'Speed: 1,450 RPM',
    departments: [
      'ใบพัดระบายความร้อน 6 แฉก หมุนด้วย THREE.Group Rotor Pivot',
      'วงแหวนสถานะ Emissive เปลี่ยนสีตามอุณหภูมิ (Nominal / Warning / Critical)',
      'ถัง Coolant-Tank พร้อมท่อ Manifold และวงแหวนบอกระดับน้ำหล่อเย็น'
    ],
    arch: 'ชุดอุปกรณ์จำลอง Digital Twin ตามโจทย์ Lab 03 ปรับความเร็วรอบและสีสถานะแบบเรียลไทม์ผ่านแถบ Telemetry Load'
  },
  'gate': {
    id: 'gate', badge: 'GATE', floors: 'Hinge Pivot',
    nameTh: 'ไม้กั้นรถยนต์ทางเข้าคณะวิศวกรรมศาสตร์',
    nameEn: 'Articulated Campus Entrance Boom Barrier',
    metric1: 'Pivot: Base Hinge', metric2: 'Axis: Z-Rotation',
    departments: [
      'ออกแบบจุดหมุนด้วย THREE.Group ที่โคนแขนกั้น (ไม่หมุนรอบจุดกึ่งกลาง)',
      'กดปุ่ม "🚧 ไม้กั้น" ด้านซ้ายเพื่อสั่งเปิด-ปิดอย่างนุ่มนวล'
    ],
    arch: 'ตัวอย่างการใช้งาน Hierarchical Group Pivot ตามหลักการ Week 3 Slide 10'
  },
  'customGlb': {
    id: 'customGlb', badge: 'GLB', floors: 'Imported Asset',
    nameTh: 'โมเดล 3D ที่อัปโหลด (.glb / .gltf)',
    nameEn: 'User Imported GLTF Digital Twin Model',
    metric1: 'Status: LOADED', metric2: 'Pickable: YES',
    departments: [
      'นำเข้าด้วย GLTFLoader และตั้งค่าเงา (castShadow / receiveShadow) อัตโนมัติ',
      'รองรับการคลิกไฮไลต์สีเหลืองทองและคืนหน่วยความจำ GPU (.dispose) เมื่อลบหรือเปลี่ยนไฟล์'
    ],
    arch: 'จัดวางในโซนลานสวนฝั่งตะวันออกเฉียงใต้ สามารถคลิกเพื่อตรวจสอบหรือกดปุ่ม ✕ เพื่อนำออกได้'
  }
};

export const FOCUS_PRESETS = {
  all:       { pos: [60, 44, 64],   target: [0, 5, 2] },
  front81:   { pos: [42, 13, 35],   target: [13, 9, 20] },
  '81':      { pos: [26, 22, 54],   target: [-4, 8, 22] },
  '82':      { pos: [-64, 22, 16],  target: [-34, 6, 0] },
  '83':      { pos: [-16, 24, 10],  target: [-12, 8, -22] },
  '84':      { pos: [46, 22, 4],    target: [19, 8, -20] },
  '85':      { pos: [48, 17, 26],   target: [25, 7, 11] },
  chiller83: { pos: [-2, 22, -10],  target: [-12, 15.5, -22] },
  garden:    { pos: [14, 10, 14],   target: [-2, 2.5, 0] },
  gate:      { pos: [50, 7, 36],    target: [38, 2, 26] },
  customGlb: { pos: [16, 7.5, 16],  target: [6, 2.2, 7.5] }
};

export function createTelemetryPins() {
  return [
    { id: '81',        pos: new THREE.Vector3(14, 21.8, 22),     text: 'ตึก 81 • 24.2°C',       color: 'border-rose-400/60 text-white' },
    { id: '82',        pos: new THREE.Vector3(-34, 15.8, 0),     text: 'ตึก 82 • Workshop',     color: 'border-slate-400/50 text-slate-100' },
    { id: '83',        pos: new THREE.Vector3(-21, 16.5, -22),   text: 'ตึก 83 • MAE',          color: 'border-slate-400/50 text-slate-100' },
    { id: '84',        pos: new THREE.Vector3(19, 16.5, -20),    text: 'ตึก 84 • ECE 54kW',     color: 'border-slate-400/50 text-slate-100' },
    { id: '85',        pos: new THREE.Vector3(25, 14.5, 11),     text: 'ตึก 85 • Dish Track',   color: 'border-slate-400/50 text-slate-100' },
    { id: 'chiller83', pos: new THREE.Vector3(-11.5, 19.2, -22), text: 'Chiller-83 • 48.0°C',   color: 'border-emerald-400/80 text-emerald-200', dynamic: true }
  ];
}