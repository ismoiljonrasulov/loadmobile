// Barcha vaqtlar soniyada. Senariy: ../manashu_senariy.md
export const FPS = 30;
export const WIDTH = 720;
export const HEIGHT = 1280;
export const DURATION_SEC = 46;

export const COLORS = {
  makka: '#22c55e', // yashil
  madina: '#8b5cf6', // binafsha
  bubble: '#3a3d42',
  cta: '#facc15',
};

export type Subtitle = {from: number; to: number; text: string};

// Diktor matni (subtitr) — so'zma-so'z chiqadi
export const SUBTITLES: Subtitle[] = [
  {from: 0.0, to: 2.5, text: 'Bilasizmi?'},
  {from: 2.5, to: 5.0, text: 'Makka va Madina…'},
  {from: 5.0, to: 9.0, text: "…bir-biridan atigi 450 kilometr uzoqlikda."},
  {from: 9.0, to: 13.0, text: "Piyoda borsangiz — taxminan to'qson soat."},
  {from: 13.0, to: 17.0, text: "Tuyada cho'l oralab — to'qqiz kun."},
  {from: 17.0, to: 20.0, text: "Ot choptirsangiz — o'n besh soat."},
  {from: 20.0, to: 24.0, text: "Katta yo'ldan mashinada — to'rt yarim soat."},
  {from: 24.0, to: 28.0, text: "Haramayn tezyurar poyezdi — ikki soatdan sal ko'proq."},
  {from: 28.0, to: 32.0, text: "Yo'lovchi samolyoti — bir soat."},
  {from: 32.0, to: 36.0, text: "Harbiy vertolyot — bir soat qirq besh daqiqa."},
  {from: 36.0, to: 40.0, text: "Jangovar samolyot esa — atigi o'n uch daqiqada!"},
  {from: 42.0, to: 46.0, text: "Siz qaysi birini tanlar edingiz? Izohda yozing va obuna bo'ling!"},
];

export type Stage = {
  from: number;
  to: number;
  label: string; // pufakdagi yozuv
  icon?: string; // vaqtinchalik belgi (keyin 3D model bilan almashtiring)
  move?: boolean; // belgi yo'l bo'ylab harakatlansinmi
};

export const STAGES: Stage[] = [
  {from: 5.0, to: 9.0, label: '450 KM'},
  {from: 9.0, to: 13.0, label: '90 SOAT', icon: '🚶', move: true},
  {from: 13.0, to: 17.0, label: '9 KUN', icon: '🐫', move: true},
  {from: 17.0, to: 20.0, label: '15 SOAT', icon: '🐎', move: true},
  {from: 20.0, to: 24.0, label: '4,5 SOAT', icon: '🚗', move: true},
  {from: 24.0, to: 28.0, label: '2+ SOAT', icon: '🚄', move: true},
  {from: 28.0, to: 32.0, label: '1 SOAT', icon: '✈️', move: true},
  {from: 32.0, to: 36.0, label: '1 SOAT 45 DAQ', icon: '🚁', move: true},
  {from: 36.0, to: 40.0, label: '13 DAQIQA', icon: '🛩️', move: true},
];

export const CTA = {
  from: 40.5,
  title: "QAYSI YO'LNI\nTANLAR EDINGIZ?",
  sub: "IZOHDA YOZING VA OBUNA BO'LING!",
};

// Yo'l (Makka pastda → Madina tepada), 720x1280 koordinatalarida
export const ROUTE =
  'M 215 800 C 150 680, 330 600, 295 480 S 440 300, 500 200';
export const MAKKA_POS = {x: 215, y: 800};
export const MADINA_POS = {x: 500, y: 200};
