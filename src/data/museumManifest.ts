import type { ZoneId } from '../store/useMuseumStore';

/**
 * Architectural footprint of the INA Museum, Moirang (Manipur, India) ground floor.
 * World coordinate system (exact Stage 3 architectural layout):
 *   X: 0.0m (West Exit / Z7 & Z5) -> 24.0m (East Portrait Wing / Z2 & Z1)
 *   Z: 0.0m (North Timeline / Z4) -> 16.2m (South Main Entrance / Z1 at x≈15, z=16.2)
 *   Y: 0.0m (Floor)               ->  4.2m (Ceiling Datum)
 */
export const MUSEUM_DIMENSIONS = {
  widthMeters: 24.0,
  depthMeters: 16.2,
  ceilingHeightMeters: 4.2,
  totalAreaSqm: 388.8,
  originNote: 'X: 0–24.0m (West→East), Z: 0–16.2m (North→South), Y: 0–4.2m (Floor→Ceiling)',
  mainEntrance: { x: 15.0, z: 16.2 },
  mainExit: { x: 0.0, z: 15.55 },
} as const;

export interface LocalizedText {
  EN: string;
  MEI: string;
  HI: string;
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
  /** Path or URL for archival photograph / exhibit plate */
  photoUrl: string | null;
  /** Path or URL for looped documentary / projection video */
  videoUrl: string | null;
  /** Path or URL for GLB/GLTF 3D scan or artifact model */
  model3dUrl: string | null;
  /** True if asset is mounted overhead (ceiling gantry, suspended flag, projector rig) */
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
  /** Optional rail progress (0–1) where auto-slow prompt activates */
  railT?: number;
  artifactKind?: 'book' | 'tiger-badge' | 'flag' | 'dispatch' | 'portrait' | 'timeline' | 'hologram' | 'film';
}

export interface ZoneManifest {
  id: ZoneId;
  code: `Z${ZoneId}`;
  name: LocalizedText;
  subtitle: LocalizedText;
  summary: LocalizedText;
  historicalDateRange: string;
  walkthroughRange: [number, number];
  /** Teleport progress value on the CatmullRomCurve3 guided rail */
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
    name: {
      EN: 'Lobby & Interactive Book',
      MEI: 'ꯂꯣꯕꯤ ꯑꯃꯁꯨꯡ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ',
      HI: 'लॉबी और इंटरैक्टिव पुस्तक',
      JA: 'ロビー＆インタラクティブブック',
    },
    subtitle: {
      EN: 'Main Entrance · Reception & Campaign Folio',
      MEI: 'ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁ · ꯔꯤꯁꯦꯞꯁꯟ ꯑꯃꯁꯨꯡ ꯂꯥꯏꯔꯤꯛ',
      HI: 'मुख्य प्रवेश · स्वागत कक्ष एवं अभियान ग्रंथ',
      JA: '正面玄関・受付・作戦記録書',
    },
    summary: {
      EN: 'Bottom-right entry sanctuary (x≈15, z=16.2) with the reception desk, Springing Tiger & Azad Hind flag display, and the projection-mapped Interactive Book lectern.',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯴ ꯗꯥ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤꯕ ꯃꯣꯏꯔꯥꯡꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯂꯥꯏꯔꯤꯛꯀ ꯂꯣꯏꯅꯅ ꯂꯥꯛꯄꯁꯤꯡꯕꯨ ꯇꯔꯥꯝꯅ ꯑꯣꯛꯏ꯫',
      HI: 'मुख्य प्रवेश (x≈15, z=16.2) पर स्वागत डेस्क, छलांग लगाते बाघ का चिह्न, आज़ाद हिंद ध्वज और प्रोजेक्शन-मैप्ड इंटरैक्टिव पुस्तक लेक्टर्न स्थापित हैं।',
      JA: '正面玄関（x≈15, z=16.2）の受付デスク、跳躍する虎の徽章と自由インド仮政府の旗、そしてプロジェクション書見台を備えた導入空間。',
    },
    historicalDateRange: '14 APR 1944',
    walkthroughRange: [0.0, 0.14],
    teleportT: 0.02,
    bounds: { x: 13.5, z: 11.5, width: 10.5, depth: 4.7 },
    cameraPosition: { x: 15.0, y: 1.62, z: 15.3 },
    cameraTarget: { x: 16.2, y: 1.25, z: 13.0 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z1-interactive-book',
        catalogCode: 'INA-Z1-001',
        title: {
          EN: 'Moirang Campaign Interactive Folio',
          MEI: 'ꯃꯣꯏꯔꯥꯡ ꯂꯥꯟꯒꯤ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ',
          HI: 'मोइरांग अभियान इंटरैक्टिव ग्रंथ',
          JA: 'モイラン作戦インタラクティブ記録書',
        },
        dateLabel: '1944',
        description: {
          EN: 'Large-format projection folio mounted on a sloped timber lectern near the main entrance, chronicling primary orders and Manipuri oral testimonies.',
          MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯌꯥꯊꯪꯁꯤꯡ ꯑꯃꯁꯨꯡ ꯃꯤꯌꯥꯝꯒꯤ ꯋꯥꯔꯤ ꯎꯠꯄ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯂꯥꯏꯔꯤꯛ꯫',
          HI: 'मुख्य प्रवेश के समीप लकड़ी के लेक्टर्न पर स्थित ऐतिहासिक ग्रंथ, जिसमें आज़ाद हिंद फ़ौज के आदेश और मणिपुरी संस्मरण संकलित हैं।',
          JA: '正面玄関近くの木製書見台に投影される大型記録書。作戦命令書やマニプリの人々の証言を収録。',
        },
        position: { x: 15.2, y: 1.05, z: 13.2 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.045,
        artifactKind: 'book',
      },
      {
        id: 'z1-flag-tiger-display',
        catalogCode: 'INA-Z1-002',
        title: {
          EN: 'Springing Tiger & Azad Hind Tricolour',
          MEI: 'ꯀꯩ ꯆꯣꯡꯕ ꯑꯃꯁꯨꯡ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯤꯔꯥꯜ',
          HI: 'छलांग लगाता बाघ एवं आज़ाद हिंद तिरंगा',
          JA: '跳躍する虎の徽章と自由インド三色旗',
        },
        dateLabel: '14 APR 1944',
        description: {
          EN: 'Ceremonial display pairing the cast-brass Springing Tiger emblem with a replica of the tricolour hoisted at Moirang Kangla.',
          MEI: 'ꯃꯣꯏꯔꯥꯡ ꯀꯪꯂꯥꯗꯥ ꯊꯥꯡꯒꯠꯈꯤꯕ ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯀꯩ ꯆꯣꯡꯕ ꯕꯦꯖ ꯎꯠꯐꯝ꯫',
          HI: 'मोइरांग कांग्ला में फहराए गए तिरंगे की प्रतिकृति एवं पीतल के छलांग लगाते बाघ चिह्न की सम्मान प्रदर्शनी।',
          JA: 'モイラン・カングラで掲揚された三色旗の複製と、真鍮鋳造の跳躍する虎の徽章の展示。',
        },
        position: { x: 21.8, y: 1.7, z: 14.5 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.11,
        artifactKind: 'flag',
      },
    ],
  },
  {
    id: 2,
    code: 'Z2',
    name: {
      EN: 'Heroes & Personalities',
      MEI: 'ꯂꯥꯟꯃꯤ ꯑꯃꯁꯨꯡ ꯃꯤꯑꯣꯏꯁꯤꯡ',
      HI: 'नायक और व्यक्तित्व',
      JA: '英雄と人物',
    },
    subtitle: {
      EN: 'Far Right Wing · Portrait Gallery',
      MEI: 'ꯅꯦꯇꯥꯖꯤ, ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ ꯑꯃꯁꯨꯡ ꯃꯐꯝ ꯑꯁꯤꯒꯤ ꯂꯥꯟꯃꯤꯁꯤꯡ',
      HI: 'दायाँ कक्ष · चित्र दीर्घा',
      JA: '右翼ギャラリー・肖像画展示室',
    },
    summary: {
      EN: 'Far right wing (x≈18–24, z≈5.5–13.5) housing framed archival portrait walls honouring Netaji Subhas Chandra Bose, Col. Shaukat Ali Malik, and Manipuri INA leaders.',
      MEI: 'ꯅꯦꯇꯥꯖꯤ ꯁꯨꯚꯥꯁ ꯆꯟꯗ꯭ꯔ ꯕꯣꯁ, ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯂꯨꯆꯤꯡꯕꯁꯤꯡꯕꯨ ꯏꯀꯥꯏ ꯈꯨꯝꯅꯕ ꯒꯦꯂꯔꯤ꯫',
      HI: 'दाएँ विंग (x≈18–24, z≈5.5–13.5) में नेताजी सुभाष चंद्र बोस, कर्नल शौकत अली मलिक और मणिपुर के आईएनए नायकों की चित्र दीर्घा।',
      JA: 'ネタジ・スバス・チャンドラ・ボース、シャウカット・アリ・マリク大佐、およびマニプリのINA指導者たちを称える肖像画ギャラリー。',
    },
    historicalDateRange: '1943 – 1945',
    walkthroughRange: [0.14, 0.29],
    teleportT: 0.21,
    bounds: { x: 18.0, z: 5.5, width: 6.0, depth: 8.0 },
    cameraPosition: { x: 20.8, y: 1.62, z: 12.2 },
    cameraTarget: { x: 23.5, y: 1.65, z: 9.2 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z2-netaji-portrait',
        catalogCode: 'INA-Z2-001',
        title: {
          EN: 'Portraits of Netaji & Moirang Commanders',
          MEI: 'ꯅꯦꯇꯥꯖꯤ ꯑꯃꯁꯨꯡ ꯃꯣꯏꯔꯥꯡ ꯂꯨꯆꯤꯡꯕꯁꯤꯡ',
          HI: 'नेताजी एवं मोइरांग सेनानायकों के चित्र',
          JA: 'ネタジとモイラン指揮官の肖像画',
        },
        dateLabel: '1943–1945',
        description: {
          EN: 'Framed plates honoring Netaji Subhas Chandra Bose, Col. Shaukat Ali Malik, Mairembam Koireng Singh, M. Randhoni Devi, and O. Keina Devi.',
          MEI: 'ꯅꯦꯇꯥꯖꯤ, ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ, ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍ, ꯑꯦꯝ. ꯔꯟꯙꯣꯅꯤ ꯗꯦꯚꯤ ꯑꯃꯁꯨꯡ ꯑꯣ. ꯀꯦꯏꯅꯥ ꯗꯦꯚꯤꯒꯤ ꯐꯣꯇꯣꯁꯤꯡ꯫',
          HI: 'नेताजी सुभाष चंद्र बोस, कर्नल शौकत अली मलिक, मैरेम्बम कोइरेंग सिंह, एम. रंधोनी देवी और ओ. केइना देवी के संरक्षित चित्र।',
          JA: 'ボース、マリク大佐、コイレン・シン、ランドニ・デヴィ、ケイナ・デヴィらの貴重な記録写真パネル。',
        },
        position: { x: 23.5, y: 1.75, z: 9.4 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.22,
        artifactKind: 'portrait',
      },
    ],
  },
  {
    id: 3,
    code: 'Z3',
    name: {
      EN: 'Curved Immersive History Wall',
      MEI: 'ꯀꯔꯚ ꯇꯧꯔꯕ ꯄꯨꯋꯥꯔꯤ ꯐꯛꯂꯥꯡ',
      HI: 'वक्राकार इमर्सिव इतिहास दीवार',
      JA: '曲面イマーシブ歴史ウォール',
    },
    subtitle: {
      EN: 'Center-Right · 270° Projection Wall & 1944 Signage',
      MEI: 'ꯅꯣꯡꯄꯣꯛ ꯂꯥꯟꯐꯝ: ꯔꯦꯡꯒꯨꯟꯗꯒꯤ ꯂꯣꯛꯇꯥꯛ ꯐꯥꯎꯕ',
      HI: 'मध्य-दायाँ कक्ष · 270° प्रोजेक्शन दीवार एवं 1944 चिह्न',
      JA: '270°プロジェクション壁・1944年サイン',
    },
    summary: {
      EN: 'Sweeping 270° soft-projection drum wall (x≈10.5–16.5, z≈5.5–11.5) wrapped around a low timber viewing bench with bold illuminated 1944 architectural signage.',
      MEI: 'ꯕꯔꯃꯥꯗꯒꯤ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯆꯤꯡꯁꯤꯡ ꯐꯥꯎꯗꯨꯅ ꯃꯣꯏꯔꯥꯡ ꯇꯝꯄꯥꯛ ꯐꯥꯎꯕ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯈꯣꯡꯆꯠ ꯎꯠꯄ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯐꯛꯂꯥꯡ꯫',
      HI: '270° वक्राकार सॉफ्ट-प्रोजेक्शन दीवार (x≈10.5–16.5, z≈5.5–11.5) जिसमें विशाल 1944 शिल्प चिह्न और दर्शक बेंच स्थापित है।',
      JA: '木製ベンチを囲む270°のソフトプロジェクション曲面壁と、印象的な「1944」の建築サイン。',
    },
    historicalDateRange: 'MAR – JUN 1944',
    walkthroughRange: [0.29, 0.44],
    teleportT: 0.37,
    bounds: { x: 10.5, z: 5.5, width: 6.0, depth: 6.0 },
    cameraPosition: { x: 15.8, y: 1.62, z: 8.5 },
    cameraTarget: { x: 11.2, y: 1.85, z: 8.5 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z3-curved-panorama',
        catalogCode: 'INA-Z3-001',
        title: {
          EN: '270° Immersive “1944” Projection Wall',
          MEI: '꯱꯹꯴꯴ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯄꯦꯅꯣꯔꯥꯃꯥ',
          HI: '270° इमर्सिव "1944" प्रोजेक्शन दीवार',
          JA: '270°没入型「1944」投影パノラマ',
        },
        dateLabel: 'MAR–JUN 1944',
        description: {
          EN: 'Soft-edged panoramic wall chronicling Operation U-Go from Rangoon across the Chin Hills into the Loktak basin and Moirang.',
          MEI: 'ꯇꯤꯗꯤꯝ-ꯕꯤꯁ꯭ꯅꯨꯄꯨꯔ-ꯃꯣꯏꯔꯥꯡ ꯂꯝꯕꯤꯗꯥ ꯂꯥꯟꯃꯤꯁꯤꯡꯒꯤ ꯈꯣꯡꯆꯠ ꯎꯠꯄ ꯄꯦꯅꯣꯔꯥꯃꯥ꯫',
          HI: 'रंगून से चिन पहाड़ियों होते हुए लोकटक और मोइरांग तक ऑपरेशन यू-गो का 270° प्रक्षेपित परिदृश्य।',
          JA: 'ラングーンからチン丘陵を越え、ロクタク盆地・モイランに至るウ号作戦の全景投影。',
        },
        position: { x: 11.0, y: 2.0, z: 8.5 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.37,
        artifactKind: 'film',
      },
    ],
  },
  {
    id: 4,
    code: 'Z4',
    name: {
      EN: 'Moirang 1944 Timeline',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯱꯹꯴꯴ ꯄꯨꯋꯥꯔꯤ ꯄꯔꯤꯡ',
      HI: 'मोइरांग 1944 समयरेखा',
      JA: 'モイラン1944年タイムライン',
    },
    subtitle: {
      EN: 'Top-Center Corridor · Chronological Cases',
      MEI: 'ꯅꯤꯡꯇꯝꯕ ꯑꯃꯁꯨꯡ ꯂꯥꯟꯒꯤ ꯃꯇꯝ ꯄꯔꯤꯡ',
      HI: 'शीर्ष-मध्य गलियारा · कालानुक्रमिक प्रदर्शनी',
      JA: '北側回廊・年表展示ケース',
    },
    summary: {
      EN: 'Top-center corridor (x≈7.2–18, z≈0–5.5) lined with illuminated timeline display cases spanning March 1944 through the July withdrawal.',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯃꯥꯔꯆ ꯱꯸ ꯗꯒꯤ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯴ ꯒꯤ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄ ꯑꯃꯁꯨꯡ ꯖꯨꯂꯥꯏ ꯐꯥꯎꯕꯒꯤ ꯃꯔꯨꯑꯣꯏꯕ ꯊꯧꯗꯣꯛꯁꯤꯡ꯫',
      HI: 'शीर्ष-मध्य गलियारा (x≈7.2–18, z≈0–5.5) जिसमें मार्च 1944 से जुलाई 1944 तक की प्रमुख घटनाओं के डिस्प्ले केस हैं।',
      JA: '1944年3月から7月の撤退までを時系列で辿る、照明付き展示ケースの回廊。',
    },
    historicalDateRange: 'MAR – JUL 1944',
    walkthroughRange: [0.44, 0.62],
    teleportT: 0.53,
    bounds: { x: 7.2, z: 0.0, width: 10.8, depth: 5.5 },
    cameraPosition: { x: 15.8, y: 1.62, z: 3.6 },
    cameraTarget: { x: 11.2, y: 1.5, z: 1.0 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z4-flag-hoisting-panel',
        catalogCode: 'INA-Z4-001',
        title: {
          EN: '14 April 1944 — Dispatch & Timeline Cases',
          MEI: '꯱꯴ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯹꯴꯴ — ꯃꯣꯏꯔꯥꯡ ꯄꯨꯋꯥꯔꯤ',
          HI: '14 अप्रैल 1944 — संदेश एवं समयरेखा केस',
          JA: '1944年4月14日 — 戦場電報と年表ケース',
        },
        dateLabel: '14 APR 1944',
        description: {
          EN: 'Chronological ledger cases containing Col. Shaukat Ali Malik’s operational dispatch, rations records, and Azad Hind field announcements.',
          MEI: 'ꯃꯣꯏꯔꯥꯡ ꯀꯪꯂꯥꯗꯥ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤꯕ ꯄꯨꯋꯥꯔꯤ ꯑꯣꯏꯔꯕ ꯅꯨꯃꯤꯠꯀꯤ ꯔꯦꯀꯣꯔ꯭ꯗ꯫',
          HI: 'कर्नल शौकत अली मलिक का युद्ध संदेश, राशन अभिलेख और आज़ाद हिंद की घोषणाओं वाले कालानुक्रमिक डिस्प्ले केस।',
          JA: 'マリク大佐の作戦電報、糧食記録、自由インド仮政府の布告文書を収めた年表ケース。',
        },
        position: { x: 12.6, y: 1.5, z: 1.2 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.53,
        artifactKind: 'dispatch',
      },
    ],
  },
  {
    id: 5,
    code: 'Z5',
    name: {
      EN: 'Artifact Discovery Hall',
      MEI: 'ꯄꯣꯠꯂꯝ ꯊꯤꯗꯣꯛꯄ ꯍꯣꯜ',
      HI: 'पुरावशेष अन्वेषण कक्ष',
      JA: '史料発見ホール',
    },
    subtitle: {
      EN: 'Left Wing · Vitrines & Overhead Suspended Exhibits',
      MEI: 'ꯐꯪꯂꯕ ꯆꯤꯊꯤ, ꯕꯦꯖ ꯑꯃꯁꯨꯡ ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯄꯣꯠꯂꯝꯁꯤꯡ',
      HI: 'बायाँ विंग · शोकेस एवं छत से लटकी प्रदर्शनी',
      JA: '左翼展示室・ショーケース＆天井吊り展示',
    },
    summary: {
      EN: 'Top-left and left wing (x≈0–7.2, z≈0–10) combining horizontal table vitrines, tall vertical relic cases, and dramatic ceiling-hung overhead exhibits above eye level.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯒꯤ ꯏꯃꯨꯡꯁꯤꯡꯅ ꯉꯥꯛꯇꯨꯅ ꯊꯝꯂꯝꯕ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯐꯤꯖꯣꯜ, ꯁꯦꯟ ꯑꯃꯁꯨꯡ ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯄꯣꯠꯂꯝꯁꯤꯡ ꯎꯠꯄ ꯍꯣꯜ꯫',
      HI: 'शीर्ष-बायाँ विंग (x≈0–7.2, z≈0–10) जिसमें क्षैतिज एवं ऊर्ध्वाधर शोकेस के साथ-साथ आँखों के स्तर से ऊपर छत से लटकी ऐतिहासिक प्रदर्शनी है।',
      JA: '水平・垂直の展示ケースに加え、頭上の天井から吊り下げられた作戦旗や地図フレームを鑑賞できる空間。',
    },
    historicalDateRange: '1942 – 1945',
    walkthroughRange: [0.62, 0.78],
    teleportT: 0.71,
    bounds: { x: 0.0, z: 0.0, width: 7.2, depth: 10.0 },
    cameraPosition: { x: 4.5, y: 1.62, z: 3.4 },
    cameraTarget: { x: 2.0, y: 2.6, z: 6.0 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: true,
    },
    exhibits: [
      {
        id: 'z5-overhead-banner',
        catalogCode: 'INA-Z5-001',
        title: {
          EN: 'Ceiling-Hung Campaign Banners & Map Frames',
          MEI: 'ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯃꯦꯞ ꯐ꯭ꯔꯦꯝ',
          HI: 'छत से लटके अभियान ध्वज एवं मानचित्र फ्रेम',
          JA: '天井吊りの作戦旗・地図フレーム',
        },
        dateLabel: '1944',
        description: {
          EN: 'Look up while gliding beneath suspended Azad Hind campaign banners, tactical ridge maps, and reconnaissance frames rigged at 2.9m–3.4m elevation.',
          MEI: 'ꯃꯊꯛꯇ ꯌꯦꯡꯕꯤꯌꯨ — ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯂꯥꯟꯒꯤ ꯐꯤꯔꯥꯜ ꯑꯃꯁꯨꯡ ꯃꯦꯞꯁꯤꯡ ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯂꯤ꯫',
          HI: 'ऊपर देखें — 2.9m–3.4m ऊँचाई पर लटके आज़ाद हिंद अभियान ध्वज, रणनीतिक मानचित्र और अभिलेखीय फ्रेम।',
          JA: '上を見上げてください。高さ2.9m〜3.4mに吊り下げられた作戦旗と地形図パネルをご覧いただけます。',
        },
        position: { x: 3.2, y: 3.1, z: 5.5 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: true },
        railT: 0.72,
        artifactKind: 'flag',
      },
      {
        id: 'z5-table-vitrines',
        catalogCode: 'INA-Z5-002',
        title: {
          EN: 'Horizontal & Vertical Artifact Vitrines',
          MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯄꯣꯠꯂꯝ ꯚꯤꯇ꯭ꯔꯤꯟ',
          HI: 'क्षैतिज एवं ऊर्ध्वाधर पुरावशेष शोकेस',
          JA: '水平・垂直史料ショーケース',
        },
        dateLabel: '1943–1944',
        description: {
          EN: 'Low-glare museum cases exhibiting Azad Hind Bank notes, provisional stamps (MOI-1944-014), officer badges, and recovered field gear.',
          MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯁꯦꯟ, ꯁ꯭ꯇꯦꯝꯞ ꯑꯃꯁꯨꯡ ꯂꯥꯟꯒꯤ ꯄꯣꯠꯂꯝꯁꯤꯡ꯫',
          HI: 'आज़ाद हिंद बैंक नोट, अंतरिम डाक टिकट (MOI-1944-014), अधिकारी बिल्ले एवं सैन्य उपकरण।',
          JA: '自由インド銀行券、暫定切手（MOI-1944-014）、将校徽章、野戦装備品を収蔵。',
        },
        position: { x: 1.4, y: 1.05, z: 3.2 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        artifactKind: 'tiger-badge',
      },
    ],
  },
  {
    id: 6,
    code: 'Z6',
    name: {
      EN: 'Blue Glass Special Display',
      MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯎꯠꯐꯝ',
      HI: 'नीला काँच विशेष प्रदर्शनी',
      JA: 'ブルーガラス特別展示室',
    },
    subtitle: {
      EN: 'Center-Left · Glowing Translucent Relic Vitrine',
      MEI: 'ꯍꯣꯂꯣꯒ꯭ꯔꯥꯐꯤꯛ ꯄꯣꯠꯂꯝ ꯉꯥꯛꯐꯝ',
      HI: 'मध्य-बायाँ कक्ष · चमकता नीला काँच शोकेस',
      JA: '中央左・発光ブルーガラス展示ケース',
    },
    summary: {
      EN: 'Focal center-left chamber (x≈5–9.5, z≈6–10.5) anchored by a glowing translucent blue glass display vitrine housing the central ceremonial relic pedestal.',
      MEI: 'ꯑꯃꯨꯕ ꯀꯥ ꯑꯃꯗꯥ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁꯀꯤ ꯃꯅꯨꯡꯗꯥ ꯍꯣꯂꯣꯒ꯭ꯔꯥꯝ ꯑꯣꯏꯅ ꯄꯣꯠꯂꯝꯁꯤꯡ ꯎꯠꯄ ꯃꯐꯝ꯫',
      HI: 'मध्य-बाएँ कक्ष (x≈5–9.5, z≈6–10.5) में स्थित चमकदार नीले काँच का पारदर्शी शोकेस और केंद्रीय धरोहर मंच।',
      JA: '淡く光る半透明のブルーガラスケースと中央台座に象徴的遺品を安置した特別展示空間。',
    },
    historicalDateRange: 'RELIC ARCHIVE',
    walkthroughRange: [0.78, 0.89],
    teleportT: 0.835,
    bounds: { x: 5.0, z: 6.0, width: 4.5, depth: 4.5 },
    cameraPosition: { x: 5.2, y: 1.62, z: 8.6 },
    cameraTarget: { x: 7.4, y: 1.35, z: 8.2 },
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z6-blue-glass-vitrine',
        catalogCode: 'INA-Z6-001',
        title: {
          EN: 'Blue Glass Special Display Pedestal',
          MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯄꯦꯗꯦꯁ꯭ꯇꯦꯜ',
          HI: 'नीला काँच विशेष प्रदर्शनी मंच',
          JA: 'ブルーガラス特別展示台座',
        },
        dateLabel: 'ARCHIVE',
        description: {
          EN: 'Translucent cobalt-tinted glass sanctuary illuminated from below, framing the sacred INA springing-tiger relic emblem.',
          MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯀꯩ ꯆꯣꯡꯕ ꯕꯦꯖ ꯎꯠꯄ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯀꯦꯁ꯫',
          HI: 'नीचे से प्रकाशित पारदर्शी नीले काँच का विशेष कक्ष, जिसमें आईएनए का ऐतिहासिक बाघ प्रतीक सुरक्षित है।',
          JA: '下方から照らされた半透明のコバルトブルーガラスに包まれた象徴的徽章の展示。',
        },
        position: { x: 7.4, y: 1.4, z: 8.2 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.835,
        artifactKind: 'hologram',
      },
    ],
  },
  {
    id: 7,
    code: 'Z7',
    name: {
      EN: 'Freedom Theatre',
      MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ',
      HI: 'स्वतंत्रता थियेटर',
      JA: 'フリーダムシアター',
    },
    subtitle: {
      EN: 'Bottom-Left · 36-Seat Auditorium & Exit',
      MEI: 'ꯐꯝꯐꯝ ꯳꯶ ꯂꯩꯕ ꯗꯣꯀꯨꯃꯦꯟꯇꯔꯤ ꯊꯤꯌꯦꯇꯔ',
      HI: 'निचला-बायाँ कक्ष · 36-सीट सभागार एवं निकास',
      JA: '36席シアター＆非常口',
    },
    summary: {
      EN: 'Intimate bottom-left 36-seat auditorium (x≈0–7.5, z≈10.2–16.2) with 6 rows × 6 seats facing a dark archival projection screen, leading directly to the far-left exit.',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯐꯤꯜ꯭ꯝ ꯑꯃꯁꯨꯡ ꯃꯣꯏꯔꯥꯡꯒꯤ ꯑꯍꯜꯁꯤꯡꯒꯤ ꯋꯥꯔꯤ ꯎꯠꯄ ꯐꯝꯐꯝ ꯳꯶ ꯂꯩꯕ ꯊꯤꯌꯦꯇꯔ꯫',
      HI: 'निचले-बाएँ भाग (x≈0–7.5, z≈10.2–16.2) में 36 सीटों (6×6) वाला सभागार जो डार्क प्रोजेक्शन स्क्रीन की ओर उन्मुख है और बाएँ निकास तक जाता है।',
      JA: '6列×6席の計36席を備えた上映室。1944年の記録映像を上映し、左端の非常口へ直結しています。',
    },
    historicalDateRange: '36 SEATS · 18 MIN LOOP',
    walkthroughRange: [0.89, 1.0],
    teleportT: 0.94,
    bounds: { x: 0.0, z: 10.2, width: 7.5, depth: 6.0 },
    cameraPosition: { x: 6.8, y: 1.62, z: 12.9 },
    cameraTarget: { x: 0.6, y: 1.65, z: 12.9 },
    seatCount: 36,
    media: {
      photoUrl: null,
      videoUrl: null,
      model3dUrl: null,
      isOverhead: false,
    },
    exhibits: [
      {
        id: 'z7-cinema-screen',
        catalogCode: 'INA-Z7-001',
        title: {
          EN: 'Freedom Theatre 36-Seat Screening',
          MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ ꯃꯦꯟ ꯁ꯭ꯀ꯭ꯔꯤꯟ',
          HI: 'स्वतंत्रता थियेटर मुख्य स्क्रीन',
          JA: 'フリーダムシアター上映スクリーン（36席）',
        },
        dateLabel: '18 MIN FILM',
        description: {
          EN: 'Six rows of timber seating facing the dark documentary screen screening restored 1944 newsreels and Moirang survivor accounts.',
          MEI: 'ꯂꯣꯟ ꯑꯍꯨꯝꯗꯥ ꯎꯠꯄ ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔꯒꯤ ꯃꯦꯟ ꯁ꯭ꯀ꯭ꯔꯤꯟ꯫',
          HI: 'छह पंक्तियों वाली 36 सीटों के सामने स्थित डार्क स्क्रीन, जहाँ 1944 के पुनर्स्थापित न्यूज़रील दिखाए जाते हैं।',
          JA: '修復された1944年のニュース映像とモイラン関係者の証言を上映する36席のシアター。',
        },
        position: { x: 0.3, y: 1.85, z: 12.9 },
        media: { photoUrl: null, videoUrl: null, model3dUrl: null, isOverhead: false },
        railT: 0.945,
        artifactKind: 'film',
      },
    ],
  },
];

/**
 * Exact control points for the CatmullRomCurve3 guided rail (eye height y = 1.62m).
 * Traverses Z1 → Z2 → Z3 → Z4 → Z5 → Z6 → Z7 → Exit without clipping any wall or furniture.
 */
export const GUIDED_RAIL_POINTS: [number, number, number][] = [
  [15.0, 1.62, 15.2], // 0: Z1 Entrance (x≈15, z=16.2)
  [17.4, 1.62, 14.3], // 1: Z1 Past Interactive Book lectern
  [20.4, 1.62, 13.8], // 2: Z1 Springing Tiger & flag view → Z2 entry
  [20.6, 1.62, 10.2], // 3: Z2 Far right wing portrait gallery
  [20.4, 1.62, 6.8],  // 4: Z2 North turn toward Z3 opening
  [16.8, 1.62, 8.5],  // 5: Z3 Curved 270° wall East mouth
  [14.4, 1.62, 8.5],  // 6: Z3 Inside 270° drum facing bold 1944 signage
  [16.7, 1.62, 6.4],  // 7: Z3→Z4 exit past north edge
  [16.0, 1.62, 3.6],  // 8: Z4 Top-center timeline corridor East
  [12.4, 1.62, 3.5],  // 9: Z4 Top-center timeline corridor Mid
  [8.2, 1.62, 3.5],   // 10: Z4→Z5 transition
  [4.8, 1.62, 3.3],   // 11: Z5 Top-left vitrines
  [3.0, 1.62, 5.6],   // 12: Z5 Under ceiling-hung overhead exhibits
  [4.6, 1.62, 8.6],   // 13: Z5→Z6 approach
  [5.4, 1.62, 8.5],   // 14: Z6 Blue Glass Special Display sightline
  [6.9, 1.62, 10.6],  // 15: Z6→Z7 transition
  [7.0, 1.62, 12.9],  // 16: Z7 Rear center aisle facing 36 seats & screen
  [4.2, 1.62, 15.5],  // 17: Z7 South side aisle toward far-left exit
  [1.4, 1.62, 15.55], // 18: Z7 Far-left Exit (x=0, z=15.55)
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
