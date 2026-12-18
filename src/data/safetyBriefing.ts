import type { MuseumLanguage } from '../store/useMuseumStore';

export interface SafetyExitPoint {
  id: string;
  label: string;
  x: number;
  z: number;
  rotationY: number;
}

export interface FireEquipmentPoint {
  id: string;
  label: string;
  x: number;
  z: number;
}

/** Exact OHS exits from the approved REV A architectural plan */
export const FIRE_EXITS: SafetyExitPoint[] = [
  { id: 'exit-main', label: 'MAIN ENTRANCE / EXIT (D)', x: 16.8, z: 16.02, rotationY: Math.PI },
  { id: 'exit-av', label: 'EXIT (from AV — A/4)', x: 0.16, z: 15.0, rotationY: Math.PI / 2 },
];

/** Wall-mounted fire extinguishers positioned cleanly clear of all wall frames */
export const FIRE_EXTINGUISHERS: FireEquipmentPoint[] = [
  { id: 'ext-z1', label: 'EXT-01 (Z1 Lobby)', x: 18.6, z: 15.88 },
  { id: 'ext-z4', label: 'EXT-02 (Z4/Z2 Junction)', x: 18.6, z: 0.32 },
  { id: 'ext-z5', label: 'EXT-03 (Z5 Left Wing)', x: 0.3, z: 9.6 },
  { id: 'ext-z7', label: 'EXT-04 (Z7 AV Exit)', x: 1.4, z: 15.88 },
];

/** Emergency escape paths following the exact approved floor plan */
export const ESCAPE_PATH_SEGMENTS: [number, number][][] = [
  // East / Z4 / Z2 / Z1 → Main Entrance / Exit (D)
  [
    [16.2, 3.6],
    [18.8, 3.6],
    [21.4, 6.2],
    [21.4, 13.4],
    [16.8, 14.2],
    [16.8, 15.9],
  ],
  // Z5 / Z6 / Z7 → Far-left EXIT (from AV)
  [
    [3.0, 3.6],
    [2.6, 8.6],
    [6.3, 11.4],
    [6.3, 15.0],
    [0.2, 15.0],
  ],
];

export const SAFETY_BRIEFING_COPY: Record<
  MuseumLanguage,
  {
    badge: string;
    title: string;
    lines: string[];
    spokenScript: string;
    audioUrl: string;
    speechLang: string;
    playBtn: string;
    skipBtn: string;
  }
> = {
  EN: {
    badge: 'OHS · HEALTH & SAFETY BRIEFING (15s)',
    title: 'Exits & Emergency Protocol',
    lines: [
      'Two illuminated exits: Main Entrance at Grid D (Z1), and EXIT (from AV) on the far left past Freedom Theatre (Z7).',
      'If an alarm sounds, stay calm — do not panic or run.',
      'Follow the glowing green floor arrows to the outdoor Assembly Point.',
    ],
    spokenScript:
      'Welcome to INA Museum, Moirang. Please note the two illuminated exits: the Main Entrance behind Zone 1, and the Fire Exit on the far left past Freedom Theatre. If an alarm sounds, stay calm, do not panic, and follow the green floor arrows to the Assembly Point.',
    audioUrl: '/audio/safety-en.mp3',
    speechLang: 'en-IN',
    playBtn: 'Play Safety Audio',
    skipBtn: 'Continue to Museum',
  },
  HI: {
    badge: 'OHS · स्वास्थ्य एवं सुरक्षा निर्देश (15s)',
    title: 'निकास द्वार एवं आपातकालीन निर्देश',
    lines: [
      'दो प्रकाशित निकास हैं: ज़ोन Z1 में मुख्य प्रवेश (D) और Z7 स्वतंत्रता थियेटर के बाईं ओर EXIT (from AV)।',
      'अलार्म बजने पर शांत रहें — घबराएँ नहीं और दौड़ें नहीं।',
      'फ़र्श पर बने हरे तीरों का अनुसरण कर बाहरी असेंबली पॉइंट पर पहुँचें।',
    ],
    spokenScript:
      'आईएनए संग्रहालय मोइरांग में आपका स्वागत है। कृपया दो प्रकाशित निकास ध्यान रखें: ज़ोन 1 में मुख्य प्रवेश और ज़ोन 7 स्वतंत्रता थियेटर के बाईं ओर फ़ायर एग्ज़िट। अलार्म बजने पर शांत रहें, घबराएँ नहीं और हरे तीरों का अनुसरण करें।',
    audioUrl: '/audio/safety-hi.mp3',
    speechLang: 'hi-IN',
    playBtn: 'Play Hindi Audio',
    skipBtn: 'संग्रहालय में प्रवेश करें',
  },
  MEI: {
    badge: 'OHS · ꯍꯛꯁꯦꯜ ꯑꯃꯁꯨꯡ ꯉꯥꯛ-ꯁꯦꯟꯕ (15s)',
    title: 'ꯊꯣꯡ ꯑꯃꯁꯨꯡ ꯈꯨꯗꯣꯡꯊꯤꯕ ꯃꯇꯝꯒꯤ ꯄꯥꯎꯇꯥꯛ',
    lines: [
      'ꯃꯩ ꯉꯥꯟꯕ ꯊꯣꯡ ꯑꯅꯤ ꯂꯩ: Z1 ꯒꯤ ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁ (D) ꯑꯃꯁꯨꯡ Z7 ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ ꯃꯅꯥꯛꯀꯤ EXIT (from AV)꯫',
      'ꯑꯦꯂꯥꯔ꯭ꯝ ꯈꯣꯡꯂꯕꯗꯤ ꯆꯤꯡꯅꯕ ꯇꯧꯒꯅꯨ — ꯄꯥꯈꯠꯀꯅꯨ, ꯆꯦꯟꯒꯅꯨ꯫',
      'ꯐ꯭ꯂꯣꯔꯗꯥ ꯎꯠꯂꯤꯕ ꯑꯁꯪꯕ ꯇꯤꯔ ꯃꯇꯨꯡ ꯏꯟꯅ ꯃꯄꯥꯟꯒꯤ ꯑꯦꯁꯦꯝꯕ꯭ꯂꯤ ꯄꯣꯏꯟ꯭ꯇꯇꯥ ꯆꯠꯄꯤꯌꯨ꯫',
    ],
    spokenScript:
      'INA Museum, Moirang-da taramna okchari. Thong ani lei: Zone 1 da Main Entrance amasung Zone 7 Freedom Theatre manakta Fire Exit. Alarm khonglabadi pakhatkanu, chingnaba touganu, ashangba arrow matung inna mapan Assembly Point ta chatpiyu.',
    audioUrl: '/audio/safety-mei.mp3',
    speechLang: 'en-IN',
    playBtn: 'Play Meiteilon Audio',
    skipBtn: 'Continue to Museum',
  },
  JA: {
    badge: 'OHS · 安全・非常口のご案内 (15秒)',
    title: '非常口と緊急時のご案内',
    lines: [
      '緑色の誘導灯がある出口は2か所です：Z1正面玄関（D）とZ7フリーダムシアター奥の非常口（EXIT from AV）。',
      '警報が鳴ったら落ち着いてください。慌てたり走ったりしないでください。',
      '床の緑色の矢印に沿って屋外の集合場所へ避難してください。',
    ],
    spokenScript:
      'INA博物館モイランへようこそ。非常口は2か所あります。ゾーン1の正面玄関と、ゾーン7フリーダムシアター奥の非常口です。警報が鳴った場合は慌てず、床の緑色の矢印に沿って屋外の集合場所へお進みください。',
    audioUrl: '/audio/safety-ja.mp3',
    speechLang: 'ja-JP',
    playBtn: '安全音声を再生',
    skipBtn: '博物館へ進む',
  },
};
