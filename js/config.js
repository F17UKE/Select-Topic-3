export const COLORS = {
  maroon: 0x9b1c31,
  concrete: 0xe6e8eb,
  concreteDark: 0xcbd0d6,
  darkSteel: 0x3b424d,
  metalRoof: 0xc2c8d0,
  terracotta: 0xc86a4b,
  asphalt: 0x2f333a,
  grass: 0x5c8d4e,
  walkway: 0xb9bec5,
  glass: 0x2a4559,
};

export const BUILDINGS_DATA = {
  '81': {
    id: '81',
    nameTh: 'อาคาร 81 (อาคารเรียนรวมและสำนักงานคณบดี)',
    nameEn: 'Building 81 — Office of the Dean & Classrooms',
    floors: 'ความสูง 6 ชั้น (มีคานยื่นชั้น 5–6 และป้ายคณะฯ ฝั่งตะวันออก)',
    departments: [
      'ชั้น 2: สำนักงานผู้บริหาร (Executive Office)',
      'ชั้น 3: สำนักงานคณบดี (Administrative Office)',
      'ชั้น 4: ภาควิชาวิศวกรรมอุตสาหการ (IE)',
      'ชั้น 5–6: ห้องเรียนรวมคณะวิศวกรรมศาสตร์',
    ],
    cameraPos: [34, 18, 42],
    targetPos: [2, 8, 20],
  },
  '82': {
    id: '82',
    nameTh: 'อาคาร 82 (ภาควิชาวิศวกรรมการผลิต)',
    nameEn: 'Building 82 — Department of Production Engineering',
    floors: 'ความสูง 3 ชั้น + โรงฝึกงานหลังคาช่องแสง Sawtooth',
    departments: [
      'ชั้น 1–2: โรงฝึกงานและห้องปฏิบัติการวิศวกรรมการผลิต',
      'ชั้น 3: ศูนย์คอมพิวเตอร์คณะวิศวกรรมศาสตร์',
    ],
    cameraPos: [-56, 22, 18],
    targetPos: [-32, 6, 0],
  },
  '83': {
    id: '83',
    nameTh: 'อาคาร 83 (ภาควิชาวิศวกรรมเครื่องกลและการบิน-อวกาศ)',
    nameEn: 'Building 83 — Mechanical & Aerospace Engineering',
    floors: 'ความสูง 4 ชั้น พร้อมกันสาดแนวนอนและระบบ Chiller ดาดฟ้า',
    departments: [
      'ชั้น 1–2: ห้องปฏิบัติการเครื่องกลและเทอร์โมไดนามิกส์',
      'ชั้น 3–4: สำนักงานภาควิชาและห้องเรียน',
    ],
    cameraPos: [-28, 24, -46],
    targetPos: [-12, 7, -20],
  },
  '84': {
    id: '84',
    nameTh: 'อาคาร 84 (ภาควิชาวิศวกรรมไฟฟ้าและคอมพิวเตอร์)',
    nameEn: 'Building 84 — Electrical & Computer Engineering',
    floors: 'ความสูง 4 ชั้น พร้อมดาดฟ้าสีส้มอิฐและเสาสื่อสาร',
    departments: [
      'ชั้น 1–4: ห้องปฏิบัติการและห้องบรรยายภาควิชาวิศวกรรมไฟฟ้าและคอมพิวเตอร์',
    ],
    cameraPos: [44, 24, -44],
    targetPos: [18, 7, -18],
  },
  '85': {
    id: '85',
    nameTh: 'อาคาร 85 (อาคารปฏิบัติการไฟฟ้าฯ และอุตสาหการ)',
    nameEn: 'Building 85 — ECE Labs & IE Office',
    floors: 'ความสูง 4 ชั้น หลังคาโค้งเมทัลชีท เชื่อมสกายวอล์กกับอาคาร 81',
    departments: [
      'ห้องปฏิบัติการวิศวกรรมไฟฟ้าและคอมพิวเตอร์ (ECE Labs)',
      'สำนักงานภาควิชาวิศวกรรมไฟฟ้าและคอมพิวเตอร์',
      'เชื่อมต่อทางเดินลอยฟ้ากับอาคาร 81',
    ],
    cameraPos: [48, 20, 26],
    targetPos: [22, 7, 10],
  },
};

export const CAMERA_PRESETS = {
  overview: { pos: [62, 46, 66], target: [0, 4, 2] },
  front81: { pos: [38, 14, 38], target: [8, 8, 20] },
  courtyard: { pos: [0, 12, 14], target: [-4, 5, -4] },
  top: { pos: [0, 115, 2], target: [0, 0, 0] },
};