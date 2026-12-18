import type { ZoneId } from '../store/useMuseumStore';

/**
 * EXACT APPROVED ARCHITECTURAL PLAN (REV A — 26 JAN 2026)
 * INA Museum, Moirang, Manipur — Ground Floor Layout
 *
 * Structural Grid (24,000 × 16,200 mm):
 *   X (West A → East F): A=0.0, B=7.2, C=11.4, D=16.8, E=20.4, F=24.0
 *   Z (North 1 → South 4/5): 1=0.0, 2=6.6, 3=10.2, 4/5=16.2
 *   Y (Floor → Ceiling): 0.0m → 4.2m
 *
 * Recessed Exterior Courtyards:
 *   NW Planter Strip: x = 0.0–7.2, z = 0.0–0.85
 *   NE Courtyard Garden Notch: x = 20.4–24.0, z = 0.0–5.0
 */
export const MUSEUM_DIMENSIONS = {
  widthMeters: 24.0,
  depthMeters: 16.2,
  ceilingHeightMeters: 4.2,
  exhibitionAreaSqm: 340,
  totalAreaSqm: 380,
  gridX: [0.0, 7.2, 11.4, 16.8, 20.4, 24.0] as const,
  gridZ: [0.0, 6.6, 10.2, 16.2] as const,
  mainEntrance: { x: 16.8, z: 16.2 }, // Gridline D
  avExit: { x: 0.0, z: 15.0 },        // Gridline A, near 4
} as const;

export interface LocalizedText {
  EN: string;
  HI: string;
  MEI: string;
  JA: string;
}

export interface BoundingRectMeters {
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface Vector3Meters {
  x: number;
  y: number;
  z: number;
}

export interface MediaAsset {
  photoUrl: string | null;
  videoUrl: string | null;
  model3dUrl: string | null;
  isOverhead: boolean;
}

export interface ExhibitItem {
  id: string;
  catalogCode: string;
  title: LocalizedText;
  dateLabel: string;
  description: LocalizedText;
  position: Vector3Meters;
  media: MediaAsset;
  railT?: number;
  artifactKind?: 'book' | 'tiger-badge' | 'flag' | 'dispatch' | 'portrait' | 'timeline' | 'hologram' | 'film';
}

export interface ZoneManifest {
  id: ZoneId;
  code: `Z${ZoneId}`;
  themeHex: string;
  name: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  historicalDateRange: string;
  walkthroughRange: [number, number];
  /** Exact stop center progress along the main CatmullRomCurve3 route */
  teleportT: number;
  bounds: BoundingRectMeters;
  cameraPosition: Vector3Meters;
  cameraTarget: Vector3Meters;
  media: MediaAsset;
  seatCount?: number;
  exhibits: ExhibitItem[];
}

export const MUSEUM_ZONES: ZoneManifest[] = [
  {
    id: 1,
    code: 'Z1',
    themeHex: '#6cb4d8', // Official Legend: Light Blue
    name: {
      EN: 'Lobby & Orientation',
      HI: 'लॉबी एवं परिचय कक्ष',
      MEI: 'ꯂꯣꯕꯤ ꯑꯃꯁꯨꯡ ꯑꯣꯔꯤꯑꯦꯟꯇꯦꯁꯟ',
      JA: 'ロビー＆オリエンテーション',
    },
    subtitle: {
      EN: 'Main Entrance (D) · Reception, Interactive Book, Flag & Tiger',
      HI: 'मुख्य प्रवेश (D) · स्वागत, इंटरैक्टिव ग्रंथ, ध्वज एवं बाघ प्रतिमा',
      MEI: 'ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁ (D) · ꯔꯤꯁꯦꯞꯁꯟ, ꯂꯥꯏꯔꯤꯛ, ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯀꯩ',
      JA: '正面玄関 (D)・受付・記録書・旗と虎の像',
    },
    summary: {
      EN: 'Enter at Gridline D (x=16.8m). Directly ahead stand the crimson Interactive Book display, Azad Hind tricolour flag, and sculpted Springing Tiger pedestal; Reception and the digital touch kiosk sit on your right.',
      HI: 'ग्रिडलाइन D (x=16.8m) से प्रवेश। सामने इंटरैक्टिव पुस्तक, आज़ाद हिंद तिरंगा और छलांग लगाता बाघ; दाएँ स्वागत डेस्क और टच कियोस्क।',
      MEI: 'D ꯗꯒꯤ ꯆꯪꯂꯛꯄꯗꯥ ꯃꯥꯡꯗ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ, ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯀꯩ ꯎꯠꯐꯝ, ꯌꯦꯠꯇ ꯔꯤꯁꯦꯞꯁꯟ ꯑꯃꯁꯨꯡ ꯀꯤꯑꯣꯁ꯭ꯛ ꯂꯩ꯫',
      JA: 'グリッドD（x=16.8m）から入館。正面にインタラクティブ記録書、三色旗、跳躍する虎の像、右手に受付とタッチキオスクを配置。',
    },
    historicalDateRange: '14 APR 1944',
    walkthroughRange: [0.0, 0.14],
    teleportT: 0.05,
    bounds: { x: 12.6, z: 10.2, width: 11.4, depth: 6.0 },
    cameraPosition: { x: 16.8, y: 1.62, z: 14.5 },
    cameraTarget: { x: 16.2, y: 1.35, z: 11.4 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z1-interactive-book',
        catalogCode: 'INA-Z1-001',
        title: {
          EN: 'Interactive Book & Moirang Flag Display',
          HI: 'इंटरैक्टिव पुस्तक एवं मोइरांग ध्वज',
          MEI: 'ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜ',
          JA: 'インタラクティブ記録書と三色旗',
        },
        dateLabel: '14 APR 1944',
        description: {
          EN: 'Sloped red archival podium holding the Interactive Book beside the Azad Hind tricolour flag and crouching brass Springing Tiger sculpture.',
          HI: 'आज़ाद हिंद तिरंगे और बाघ प्रतिमा के समीप लाल पोडियम पर स्थित इंटरैक्टिव पुस्तक।',
          MEI: 'ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯀꯩ ꯃꯅꯥꯛꯇ ꯂꯩꯕ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ꯫',
          JA: '三色旗と跳躍する虎の像に並ぶインタラクティブ記録書。',
        },
        position: { x: 14.3, y: 1.2, z: 11.9 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.05,
        artifactKind: 'book',
      },
    ],
  },
  {
    id: 2,
    code: 'Z2',
    themeHex: '#7A2E3A', // Official Legend: Maroon
    name: {
      EN: 'Heroes & Personalities Gallery',
      HI: 'नायक एवं व्यक्तित्व दीर्घा',
      MEI: 'ꯂꯥꯟꯃꯤ ꯑꯃꯁꯨꯡ ꯃꯤꯑꯣꯏꯁꯤꯡꯒꯤ ꯒꯦꯂꯔꯤ',
      JA: '英雄と人物ギャラリー',
    },
    subtitle: {
      EN: 'INA Leaders, Portraits & Uniform Display',
      HI: 'आईएनए सेनानायक, चित्र एवं वर्दी प्रदर्शनी',
      MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯂꯨꯆꯤꯡꯕꯁꯤꯡ ꯑꯃꯁꯨꯡ ꯐꯣꯇꯣꯁꯤꯡ',
      JA: 'INA指導者・肖像画・軍服展示',
    },
    summary: {
      EN: 'Follow the main arrow East past Reception and North into the maroon Heroes wing (E–F, z=5.0–13.5), lined with large portraits of Netaji, Col. Malik, and Manipuri INA leaders plus a uniform display leading toward the Golden Tiger mural.',
      HI: 'स्वागत डेस्क के पास से पूर्व की ओर मुड़कर उत्तर में नायक दीर्घा (E–F) में प्रवेश करें, जहाँ नेताजी, कर्नल मलिक और मणिपुरी सेनानियों के चित्र हैं।',
      MEI: 'ꯔꯤꯁꯦꯞꯁꯟ ꯂꯥꯟꯗꯨꯅ ꯅꯣꯡꯄꯣꯛ-ꯑꯋꯥꯡ ꯊꯪꯕ ꯍꯤꯔꯣꯖ ꯒꯦꯂꯔꯤꯗꯥ ꯅꯦꯇꯥꯖꯤ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯂꯥꯟꯃꯤꯁꯤꯡꯒꯤ ꯐꯣꯇꯣꯁꯤꯡ ꯎꯠꯂꯤ꯫',
      JA: '受付の先を東から北へ進むと、ボースやマリク大佐、マニプリの闘士たちの肖像画が並ぶ英雄ギャラリー。',
    },
    historicalDateRange: '1943 – 1945',
    walkthroughRange: [0.14, 0.3],
    teleportT: 0.22,
    bounds: { x: 18.8, z: 5.0, width: 5.2, depth: 8.6 },
    cameraPosition: { x: 21.4, y: 1.62, z: 9.8 },
    cameraTarget: { x: 23.6, y: 1.75, z: 9.2 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z2-netaji-portrait',
        catalogCode: 'INA-Z2-001',
        title: {
          EN: 'Heroes & INA Leaders Portrait Wall',
          HI: 'आईएनए सेनानायक चित्र दीवार',
          MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯂꯨꯆꯤꯡꯕꯁꯤꯡꯒꯤ ꯐꯣꯇꯣ',
          JA: 'INA指導者の肖像画ウォール',
        },
        dateLabel: '1943–1945',
        description: {
          EN: 'Framed portrait sequence honoring Netaji Subhas Chandra Bose, Col. Shaukat Ali Malik, Mairembam Koireng Singh, M. Randhoni Devi, and O. Keina Devi.',
          HI: 'नेताजी, कर्नल मलिक, कोइरेंग सिंह, रंधोनी देवी और केइना देवी के संरक्षित चित्र।',
          MEI: 'ꯅꯦꯇꯥꯖꯤ, ꯀꯔꯅꯦꯜ ꯃꯂꯤꯛ, ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍ, ꯔꯟꯙꯣꯅꯤ ꯗꯦꯚꯤ ꯑꯃꯁꯨꯡ ꯀꯦꯏꯅꯥ ꯗꯦꯚꯤꯒꯤ ꯐꯣꯇꯣꯁꯤꯡ꯫',
          JA: 'ボース、マリク大佐、コイレン・シン、ランドニ・デヴィ、ケイナ・デヴィらの肖像画。',
        },
        position: { x: 23.5, y: 1.8, z: 9.5 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.22,
        artifactKind: 'portrait',
      },
    ],
  },
  {
    id: 3,
    code: 'Z3',
    themeHex: '#8D8768', // Official Legend: Warm Gray / Olive
    name: {
      EN: 'Curved Immersive History Wall',
      HI: 'वक्राकार इमर्सिव इतिहास दीवार',
      MEI: 'ꯀꯔꯚ ꯇꯧꯔꯕ ꯄꯨꯋꯥꯔꯤ ꯐꯛꯂꯥꯡ',
      JA: '曲面イマーシブ歴史ウォール',
    },
    subtitle: {
      EN: 'NW-Facing “1944” Arc & Seated Diorama Alcove',
      HI: 'उत्तर-पश्चिम की ओर "1944" दीवार एवं डायोरामा कक्ष',
      MEI: '꯱꯹꯴꯴ ꯀꯔꯚ ꯐꯛꯂꯥꯡ ꯑꯃꯁꯨꯡ ꯗꯥꯏꯑꯣꯔꯥꯃꯥ ꯀꯥ',
      JA: '北西向き「1944」曲面壁とジオラマ鑑賞ブース',
    },
    summary: {
      EN: 'Central sculptural curved wall whose convex “1944” facade faces the Timeline Corridor (NW), paired directly south with an enclosed AV diorama viewing booth featuring a seated figure facing a glowing Manipur hills battlefield mural.',
      HI: 'केंद्रीय वक्राकार दीवार जिसका "1944" भाग समयरेखा गलियारे की ओर है, तथा दक्षिण में मणिपुर पहाड़ियों के दृश्य वाला छोटा डियोरामा कक्ष है।',
      MEI: '꯱꯹꯴꯴ ꯀꯔꯚ ꯐꯛꯂꯥꯡ ꯑꯃꯁꯨꯡ ꯃꯈꯥꯗ ꯃꯅꯤꯄꯨꯔ ꯆꯤꯡꯁꯤꯡ ꯎꯠꯄ ꯗꯥꯏꯑꯣꯔꯥꯃꯥ ꯀꯥ ꯂꯩ꯫',
      JA: '中央に据えられた「1944」曲面壁と、南側に併設されたマニプリ丘陵ジオラマ鑑賞ブース。',
    },
    historicalDateRange: 'MAR – JUN 1944',
    walkthroughRange: [0.3, 0.44],
    teleportT: 0.37,
    bounds: { x: 10.4, z: 5.4, width: 6.4, depth: 5.4 },
    cameraPosition: { x: 11.4, y: 1.62, z: 4.5 },
    cameraTarget: { x: 13.5, y: 1.85, z: 6.8 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z3-curved-panorama',
        catalogCode: 'INA-Z3-001',
        title: {
          EN: 'Curved “1944” Immersive Projection Wall',
          HI: 'वक्राकार "1944" प्रोजेक्शन दीवार',
          MEI: '꯱꯹꯴꯴ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯐꯛꯂꯥꯡ',
          JA: '曲面「1944」プロジェクション壁',
        },
        dateLabel: 'MAR–JUN 1944',
        description: {
          EN: 'Twin short-throw projected panoramic curve and neighboring battlefield diorama booth presenting the Eastern Front march to Moirang.',
          HI: 'दो शॉर्ट-थ्रो प्रोजेक्टर द्वारा प्रकाशित पैनोरमा और पास का डियोरामा कक्ष।',
          MEI: 'ꯁꯣꯔ꯭ꯠ-ꯊ꯭ꯔꯣ ꯄ꯭ꯔꯣꯖꯦꯛꯇꯔ ꯑꯅꯤꯅ ꯃꯩ ꯊꯥꯔꯤꯕ ꯄꯦꯅꯣꯔꯥꯃꯥ ꯐꯛꯂꯥꯡ꯫',
          JA: '2台の短焦点プロジェクターが映すパノラマ壁と隣接するジオラマ鑑賞ブース。',
        },
        position: { x: 12.6, y: 2.0, z: 6.3 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.37,
        artifactKind: 'film',
      },
    ],
  },
  {
    id: 4,
    code: 'Z4',
    themeHex: '#6E7D38', // Official Legend: Olive Green
    name: {
      EN: 'Moirang 1944 Timeline Gallery',
      HI: 'मोइरांग 1944 समयरेखा दीर्घा',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯱꯹꯴꯴ ꯄꯨꯋꯥꯔꯤ ꯄꯔꯤꯡ',
      JA: 'モイラン1944年タイムライン',
    },
    subtitle: {
      EN: 'Maroon Feature Wall, Flag Hoisting & Golden Tiger Mural',
      HI: 'मैरून मुख्य दीवार, ध्वजारोहण एवं स्वर्ण बाघ भित्ति चित्र',
      MEI: 'ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄ ꯑꯃꯁꯨꯡ ꯁꯅꯥꯒꯤ ꯀꯩ ꯃꯨꯔꯥꯜ',
      JA: '旗掲揚の壁面展示と黄金の虎の壁画',
    },
    summary: {
      EN: 'Turning West from Z2 past the golden Leaping Tiger mural (D–E), this olive-zoned gallery runs beneath the maroon 1944 Flag Hoisting feature wall (C–D) and wide horizontal timeline vitrine.',
      HI: 'Z2 से स्वर्ण बाघ भित्ति चित्र के पास पश्चिम की ओर मुड़ते ही मैरून ध्वजारोहण दीवार और समयरेखा शोकेस मिलते हैं।',
      MEI: 'Z2 ꯗꯒꯤ ꯁꯅꯥꯒꯤ ꯀꯩ ꯃꯨꯔꯥꯜ ꯂꯥꯟꯗꯨꯅ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯐꯛꯂꯥꯡ ꯑꯃꯁꯨꯡ ꯚꯤꯇ꯭ꯔꯤꯟ ꯂꯩ꯫',
      JA: '黄金の虎の壁画を過ぎて西へ進むと、えんじ色の旗掲揚メインウォールと年表ショーケースが続きます。',
    },
    historicalDateRange: 'MAR – JUL 1944',
    walkthroughRange: [0.44, 0.58],
    teleportT: 0.5,
    bounds: { x: 7.2, z: 0.0, width: 11.6, depth: 5.4 },
    cameraPosition: { x: 14.2, y: 1.62, z: 3.4 },
    cameraTarget: { x: 14.2, y: 1.8, z: 0.6 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z4-flag-hoisting-panel',
        catalogCode: 'INA-Z4-001',
        title: {
          EN: '14 April 1944 — Flag Hoisting Feature Wall',
          HI: '14 अप्रैल 1944 — ध्वजारोहण मुख्य दीवार',
          MEI: '꯱꯴ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯹꯴꯴ — ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄ',
          JA: '1944年4月14日 — 旗掲揚メインウォール',
        },
        dateLabel: '14 APR 1944',
        description: {
          EN: 'Maroon archival backdrop displaying the historic Moirang flag-hoisting mural above a wide horizontal display case of dispatches and maps.',
          HI: 'ऐतिहासिक ध्वजारोहण भित्ति चित्र और उसके नीचे संदेशों व मानचित्रों का डिस्प्ले केस।',
          MEI: 'ꯄꯨꯋꯥꯔꯤ ꯑꯣꯏꯔꯕ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄꯒꯤ ꯐꯣꯇꯣ ꯑꯃꯁꯨꯡ ꯆꯦ-ꯆꯥꯡ ꯚꯤꯇ꯭ꯔꯤꯟ꯫',
          JA: '歴史的な旗掲揚の壁画と、電報や地図を収めた横長ガラスケース。',
        },
        position: { x: 14.1, y: 1.9, z: 0.55 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.5,
        artifactKind: 'dispatch',
      },
    ],
  },
  {
    id: 5,
    code: 'Z5',
    themeHex: '#7EA189', // Official Legend: Sage
    name: {
      EN: 'Artifact Discovery Hall',
      HI: 'पुरावशेष अन्वेषण कक्ष',
      MEI: 'ꯄꯣꯠꯂꯝ ꯊꯤꯗꯣꯛꯄ ꯍꯣꯜ',
      JA: '史料発見ホール',
    },
    subtitle: {
      EN: 'North Multi-Case Showcase, West Cases & Overhead Exhibits',
      HI: 'उत्तरी शोकेस, पश्चिमी केस एवं छत से लटकी प्रदर्शनी',
      MEI: 'ꯑꯋꯥꯡꯒꯤ ꯚꯤꯇ꯭ꯔꯤꯟ, ꯅꯣꯡꯆꯨꯞꯀꯤ ꯀꯦꯁ ꯑꯃꯁꯨꯡ ꯃꯊꯛꯀꯤ ꯄꯣꯠꯂꯝ',
      JA: '北側ショーケース・西側縦型ケース・天井吊り展示',
    },
    summary: {
      EN: 'Sage-toned top-left wing (A–B, z=0–10.2) holding a full-width multi-compartment horizontal showcase along the North wall, three vertical relic cases along the West wall, and ceiling-hung banners above eye level.',
      HI: 'उत्तरी दीवार पर विशाल क्षैतिज शोकेस, पश्चिमी दीवार पर तीन ऊर्ध्वाधर केस और छत से लटके अभियान ध्वज।',
      MEI: 'ꯑꯋꯥꯡ ꯐꯛꯂꯥꯡꯗ ꯚꯤꯇ꯭ꯔꯤꯟ, ꯅꯣꯡꯆꯨꯞ ꯐꯛꯂꯥꯡꯗ ꯀꯦꯁ ꯑꯍꯨꯝ ꯑꯃꯁꯨꯡ ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯐꯤꯔꯥꯜ ꯂꯩ꯫',
      JA: '北壁の大型横長ケース、西壁の3基の縦型ケース、および頭上に吊り下げられた作戦旗を鑑賞できる展示室。',
    },
    historicalDateRange: '1942 – 1945',
    walkthroughRange: [0.58, 0.75],
    teleportT: 0.67,
    bounds: { x: 0.0, z: 0.0, width: 7.2, depth: 10.2 },
    cameraPosition: { x: 3.1, y: 1.62, z: 3.8 },
    cameraTarget: { x: 2.8, y: 1.8, z: 1.0 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: true },
    exhibits: [
      {
        id: 'z5-overhead-banner',
        catalogCode: 'INA-Z5-001',
        title: {
          EN: 'INA Artifacts & Ceiling-Hung Banners',
          HI: 'आईएनए पुरावशेष एवं छत से लटके ध्वज',
          MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯄꯣꯠꯂꯝ ꯑꯃꯁꯨꯡ ꯃꯊꯛꯀꯤ ꯐꯤꯔꯥꯜ',
          JA: 'INA史料と天井吊りの作戦旗',
        },
        dateLabel: '1944',
        description: {
          EN: 'Look around 360° and upward to inspect recovered badges, stamps, coins, field gear, and suspended campaign banners.',
          HI: '360° और ऊपर देखकर बिल्ले, टिकट, सिक्के, सैन्य सामग्री और लटके हुए ध्वज देखें।',
          MEI: '꯳꯶꯰° ꯑꯃꯁꯨꯡ ꯃꯊꯛꯇ ꯌꯦꯡꯗꯨꯅ ꯄꯣꯠꯂꯝ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜꯁꯤꯡ ꯌꯦꯡꯕꯤꯌꯨ꯫',
          JA: '360°および上を見上げて、徽章・切手・貨幣・野戦装備・吊り旗を観察できます。',
        },
        position: { x: 2.8, y: 2.95, z: 5.5 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: true },
        railT: 0.67,
        artifactKind: 'flag',
      },
    ],
  },
  {
    id: 6,
    code: 'Z6',
    themeHex: '#1F8A9C', // Official Legend: Teal
    name: {
      EN: 'Blue Glass Special Artifact Display',
      HI: 'नीला काँच विशेष प्रदर्शनी',
      MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯎꯠꯐꯝ',
      JA: 'ブルーガラス特別遺品展示',
    },
    subtitle: {
      EN: 'Elongated Teal Glass Enclosure & Central Relic',
      HI: 'लम्बा नीला काँच केस एवं केंद्रीय धरोहर',
      MEI: 'ꯇꯤꯜ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯀꯦꯁ ꯑꯃꯁꯨꯡ ꯄꯣꯠꯂꯝ',
      JA: '縦長ティールガラスケースと象徴遺品',
    },
    summary: {
      EN: 'Running North–South in the heart of the left wing (x≈4.2–7.0, z≈4.2–9.4), this luminous teal-blue glass enclosure protects the museum’s signature ceremonial relic in full 360° clarity.',
      HI: 'बाएँ कक्ष के मध्य उत्तर–दक्षिण में स्थित चमकदार नीले काँच का केस, जिसमें मुख्य ऐतिहासिक धरोहर 360° दिखाई देती है।',
      MEI: 'ꯑꯣꯏ ꯊꯪꯕ ꯍꯣꯜꯒꯤ ꯃꯌꯥꯏꯗ ꯂꯩꯕ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯀꯦꯁꯇꯥ ꯃꯔꯨꯑꯣꯏꯕ ꯄꯣꯠꯂꯝ ꯳꯶꯰° ꯎꯠꯂꯤ꯫',
      JA: '左翼中央に南北に延びる発光ティールブルーガラスの展示ケース。象徴的な遺品を360°から鑑賞できます。',
    },
    historicalDateRange: 'SIGNATURE RELIC',
    walkthroughRange: [0.75, 0.87],
    teleportT: 0.81,
    bounds: { x: 4.0, z: 4.2, width: 3.2, depth: 5.2 },
    cameraPosition: { x: 2.5, y: 1.62, z: 6.9 },
    cameraTarget: { x: 5.6, y: 1.45, z: 6.8 },
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z6-blue-glass-vitrine',
        catalogCode: 'INA-Z6-001',
        title: {
          EN: 'Blue Glass Signature Trophy & Relic Case',
          HI: 'नीला काँच विशेष धरोहर केस',
          MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯀꯦꯁ',
          JA: 'ブルーガラス特別展示ケース',
        },
        dateLabel: 'ARCHIVE',
        description: {
          EN: 'Long translucent teal-blue glass showcase with uplighting and revolving central pedestal.',
          HI: 'नीचे से प्रकाशित पारदर्शी नीले काँच का लम्बा प्रदर्शन केस।',
          MEI: 'ꯃꯩ ꯉꯥꯟꯕ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯀꯦꯁ ꯑꯃꯁꯨꯡ ꯄꯦꯗꯦꯁ꯭ꯇꯦꯜ꯫',
          JA: '下方から照らされた半透明のティールブルーガラスケースと回転台座。',
        },
        position: { x: 5.6, y: 1.65, z: 6.8 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.81,
        artifactKind: 'hologram',
      },
    ],
  },
  {
    id: 7,
    code: 'Z7',
    themeHex: '#4A607A', // Official Legend: Slate Blue
    name: {
      EN: 'Freedom Theatre / AV Room',
      HI: 'स्वतंत्रता थियेटर / AV कक्ष',
      MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ / AV ꯀꯥ',
      JA: 'フリーダムシアター / AV室',
    },
    subtitle: {
      EN: '36 Seats Facing West Screen · Far-Left Exit (AV)',
      HI: '36 सीटें · पश्चिम स्क्रीन · बायाँ निकास (AV)',
      MEI: 'ꯐꯝꯐꯝ ꯳꯶ · ꯅꯣꯡꯆꯨꯞ ꯁ꯭ꯀ꯭ꯔꯤꯟ · ꯑꯦꯒ꯭ꯖꯤꯠ',
      JA: '36席シアター・西向きスクリーン・左端非常口',
    },
    summary: {
      EN: 'Slate-blue 36-seat auditorium (x=0.0–7.2, z=10.2–16.2) facing the West documentary screen. Exit outward via the far-left door EXIT (from AV) at Gridline A-4, or return North-East toward Z6/Z4 and the Main Entrance.',
      HI: '36 सीटों वाला सभागार जो पश्चिम स्क्रीन की ओर है। बाएँ EXIT (from AV) से बाहर जाएँ या मुख्य प्रवेश की ओर लौटें।',
      MEI: 'ꯐꯝꯐꯝ ꯳꯶ ꯂꯩꯕ ꯊꯤꯌꯦꯇꯔ꯫ ꯑꯣꯏ ꯊꯪꯕ EXIT (from AV) ꯗꯒꯤ ꯊꯣꯛꯄ ꯌꯥꯏ ꯅꯠꯇ꯭ꯔꯒ ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁꯇꯥ ꯍꯟꯕ ꯌꯥꯏ꯫',
      JA: '西向きスクリーンを備えた36席の上映室。左端の非常口「EXIT (from AV)」から退出するか、Z6・Z4経由で正面玄関へ戻れます。',
    },
    historicalDateRange: '36 SEATS · 10–30 MIN',
    walkthroughRange: [0.87, 1.0],
    teleportT: 0.94,
    bounds: { x: 0.0, z: 10.2, width: 7.2, depth: 6.0 },
    cameraPosition: { x: 6.5, y: 1.62, z: 13.0 },
    cameraTarget: { x: 0.6, y: 1.7, z: 13.0 },
    seatCount: 36,
    media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
    exhibits: [
      {
        id: 'z7-cinema-screen',
        catalogCode: 'INA-Z7-001',
        title: {
          EN: 'Freedom Theatre 36-Seat Documentary',
          HI: 'स्वतंत्रता थियेटर डॉक्यूमेंट्री (36 सीटें)',
          MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ ꯗꯣꯀꯨꯃꯦꯟꯇꯔꯤ',
          JA: 'フリーダムシアター記録映像（36席）',
        },
        dateLabel: '18 MIN FILM',
        description: {
          EN: 'Restored 1944 newsreels and survivor testimonies in English, Hindi, Meiteilon, and Japanese.',
          HI: 'अंग्रेज़ी, हिन्दी, मणिपुरी और जापानी में 1944 के ऐतिहासिक न्यूज़रील।',
          MEI: 'ꯏꯪꯂꯤꯁ, ꯍꯤꯟꯗꯤ, ꯃꯩꯇꯩꯂꯣꯟ ꯑꯃꯁꯨꯡ ꯖꯥꯄꯥꯅꯤꯖꯗꯥ ꯱꯹꯴꯴ ꯒꯤ ꯐꯤꯜ꯭ꯝ꯫',
          JA: '英語・ヒンディー語・メイテイ語・日本語で上映する1944年の修復記録映像。',
        },
        position: { x: 0.55, y: 1.9, z: 13.0 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.94,
        artifactKind: 'film',
      },
    ],
  },
];

/**
 * EXACT WHITE-DASHED MAIN CIRCULATION PATH FROM APPROVED PLAN:
 * Entrance (D: x=16.8, z=16.2) → Z1 Lobby → East past Reception → North into Z2
 * → West past Golden Tiger Mural → Z4 Timeline (above curved 1944 Z3)
 * → West into Z5 → South past Z6 Blue Glass → Z7 Freedom Theatre → EXIT (from AV)
 */
export const GUIDED_RAIL_POINTS: [number, number, number][] = [
  [16.8, 1.62, 15.2], // 0: Main Entrance D
  [16.4, 1.62, 13.8], // 1: Z1 Lobby center (facing Book, Flag & Tiger!)
  [18.8, 1.62, 13.8], // 2: Z1 East past Reception desk
  [21.4, 1.62, 12.6], // 3: Z2 Entry (Far Right Wing)
  [21.4, 1.62, 9.2],  // 4: Z2 Heroes & Personalities center
  [20.8, 1.62, 5.6],  // 5: Z2 North toward Golden Tiger Mural
  [18.4, 1.62, 3.4],  // 6: Golden Tiger turn West into Z4
  [14.2, 1.62, 3.5],  // 7: Z4 Moirang 1944 Timeline center (north of Z3 1944 curve)
  [10.2, 1.62, 4.0],  // 8: Z3/Z4 junction viewing convex "1944" arc
  [7.8, 1.62, 3.3],   // 9: Z4→Z5 Transition
  [4.0, 1.62, 3.3],   // 10: Z5 North multi-compartment showcase
  [2.5, 1.62, 4.8],   // 11: Z5 West wing (under ceiling-hung banners)
  [2.5, 1.62, 7.6],   // 12: Z6 Blue Glass Special Display (east side)
  [3.1, 1.62, 9.8],   // 13: Z6→Z7 Entry
  [6.4, 1.62, 11.4],  // 14: Z7 Rear entry
  [6.4, 1.62, 13.0],  // 15: Z7 Center aisle facing 36 seats & West screen
  [3.8, 1.62, 15.2],  // 16: Z7 South aisle to far-left EXIT (from AV)
  [1.2, 1.62, 15.1],  // 17: Far-left EXIT (from AV) door
];

/**
 * SECONDARY RETURN BRANCH (from Z7/Z6 back North-East toward Z4/Z3/Main Entrance)
 * shown explicitly on the 3D map so visitors see both exit directions!
 */
export const RETURN_PATH_POINTS: [number, number][] = [
  [3.4, 10.6],
  [8.4, 9.8],
  [8.8, 6.2],
  [10.6, 5.2],
  [17.6, 5.4],
  [18.0, 11.4],
  [16.8, 15.6],
];

export const getZoneById = (id: ZoneId): ZoneManifest =>
  MUSEUM_ZONES.find((zone) => zone.id === id) ?? MUSEUM_ZONES[0];

export const getZoneAtProgress = (t: number): ZoneManifest => {
  const clamped = Math.min(1, Math.max(0, t));
  return (
    MUSEUM_ZONES.find(
      (z) => clamped >= z.walkthroughRange[0] && clamped <= z.walkthroughRange[1]
    ) ?? MUSEUM_ZONES[MUSEUM_ZONES.length - 1]
  );
};

export const getAllExhibits = (): ExhibitItem[] =>
  MUSEUM_ZONES.flatMap((zone) => zone.exhibits);

export const getRailWaypoints = (): (ExhibitItem & { zone: ZoneManifest; railT: number })[] =>
  MUSEUM_ZONES.flatMap((zone) =>
    zone.exhibits
      .filter((ex): ex is ExhibitItem & { railT: number } => typeof ex.railT === 'number')
      .map((ex) => ({ ...ex, zone }))
  );
