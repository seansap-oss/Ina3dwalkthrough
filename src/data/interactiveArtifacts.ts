import type { LocalizedText } from './museumManifest';
import type { ZoneId } from '../store/useMuseumStore';

export interface InteractiveArtifact {
  id: string;
  zoneId: ZoneId;
  catalogCode: string;
  dateLabel: string;
  title: LocalizedText;
  story: LocalizedText;
  /** World coordinates for the illuminated pulsing hotspot dot */
  position: [number, number, number];
  isOverhead?: boolean;
  /** Optional real media drop-in paths */
  audioUrl?: string | null;
  videoUrl?: string | null;
  filmTitle: string;
  filmDuration: string;
}

export const ZONE_COLORS: Record<ZoneId, string> = {
  1: '#b86b35', // Lobby & Book — Warm Terracotta
  2: '#4a6b53', // Heroes & Portraits — Deep Sage
  3: '#475569', // Curved 1944 Wall — Slate
  4: '#9e7c34', // Timeline Corridor — Antique Gold
  5: '#6d4c5b', // Artifact Hall & Overhead — Muted Plum
  6: '#2563eb', // Blue Glass Special Display — Cobalt Blue
  7: '#262b38', // Freedom Theatre — Deep Indigo
};

/** Every clickable poster, portrait, timeline panel, vitrine, banner & screen */
export const INTERACTIVE_ARTIFACTS: InteractiveArtifact[] = [
  // Z1: Lobby & Interactive Book
  {
    id: 'art-z1-book',
    zoneId: 1,
    catalogCode: 'INA-Z1-001',
    dateLabel: '1944',
    title: {
      EN: 'Moirang Campaign Interactive Folio',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯂꯥꯟꯒꯤ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ',
      HI: 'मोइरांग अभियान इंटरैक्टिव ग्रंथ',
      JA: 'モイラン作戦インタラクティブ記録書',
    },
    story: {
      EN: 'Mounted at the heart of the entrance lobby, this projection-mapped folio opens the story of Moirang — where on 14 April 1944 the Indian National Army hoisted the leaping-tiger tricolour on Indian soil for the first time.',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯴ ꯗꯥ ꯃꯣꯏꯔꯥꯡꯗꯥ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤꯕ ꯄꯨꯋꯥꯔꯤ ꯂꯥꯏꯔꯤꯛ ꯑꯁꯤꯗꯥ ꯎꯠꯂꯤ꯫',
      HI: 'मुख्य लॉबी में स्थापित यह ग्रंथ 14 अप्रैल 1944 की उस ऐतिहासिक गाथा को खोलता है जब आज़ाद हिंद फ़ौज ने मोइरांग में पहली बार भारतीय भूमि पर तिरंगा फहराया था।',
      JA: '正面ロビーに設置された本記録書は、1944年4月14日にINAがインド本土で初めて三色旗を掲揚したモイランの歴史を紐解きます。',
    },
    position: [15.3, 1.38, 13.1],
    filmTitle: 'Opening the Moirang Folio',
    filmDuration: '02:15',
  },
  {
    id: 'art-z1-flag',
    zoneId: 1,
    catalogCode: 'INA-Z1-002',
    dateLabel: '14 APR 1944',
    title: {
      EN: 'Springing Tiger & Azad Hind Tricolour',
      MEI: 'ꯀꯩ ꯆꯣꯡꯕ ꯑꯃꯁꯨꯡ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯤꯔꯥꯜ',
      HI: 'छलांग लगाता बाघ एवं आज़ाद हिंद तिरंगा',
      JA: '跳躍する虎の徽章と自由インド三色旗',
    },
    story: {
      EN: 'The leaping tiger medallion paired with the saffron-white-green banner stood as the supreme emblem of the Provisional Government of Azad Hind. Colonel Shaukat Ali Malik raised it at Moirang Kangla at 17:00 hrs on 14 April 1944.',
      MEI: 'ꯀꯩ ꯆꯣꯡꯕ ꯕꯦꯖ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜ ꯑꯁꯤ ꯱꯹꯴꯴ ꯒꯤ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯴ ꯗꯥ ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛꯅ ꯃꯣꯏꯔꯥꯡ ꯀꯪꯂꯥꯗꯥ ꯊꯥꯡꯒꯠꯈꯤ꯫',
      HI: 'छलांग लगाते बाघ का प्रतीक चिह्न और तिरंगा आज़ाद हिंद सरकार के सर्वोच्च प्रतीक थे। 14 अप्रैल 1944 को शाम 5 बजे कर्नल शौकत अली मलिक ने इसे मोइरांग कांग्ला में फहराया था।',
      JA: '跳躍する虎の徽章と三色旗は自由インド仮政府の象徴であり、1944年4月14日午後5時、マリク大佐によってモイラン・カングラに掲揚されました。',
    },
    position: [22.1, 2.25, 14.3],
    filmTitle: 'Hoisting at Moirang Kangla',
    filmDuration: '03:08',
  },

  // Z2: Portrait Gallery (5 individual clickable hanging portraits!)
  {
    id: 'art-z2-netaji',
    zoneId: 2,
    catalogCode: 'INA-Z2-001',
    dateLabel: '1943',
    title: {
      EN: 'Netaji Subhas Chandra Bose',
      MEI: 'ꯅꯦꯇꯥꯖꯤ ꯁꯨꯚꯥꯁ ꯆꯟꯗ꯭ꯔ ꯕꯣꯁ',
      HI: 'नेताजी सुभाष चंद्र बोस',
      JA: 'ネタジ・スバス・チャンドラ・ボース',
    },
    story: {
      EN: 'Supreme Commander of the Azad Hind Fauj and Head of the Provisional Government of Free India, whose call "Chalo Delhi" mobilized tens of thousands toward the eastern frontier.',
      MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯂꯨꯆꯤꯡꯕ ꯅꯦꯇꯥꯖꯤ ꯁꯨꯚꯥꯁ ꯆꯟꯗ꯭ꯔ ꯕꯣꯁꯅ "ꯆꯂꯣ ꯗꯦꯜꯍꯤ" ꯍꯥꯏꯅ ꯂꯥꯎꯊꯣꯛꯇꯨꯅ ꯂꯥꯟꯃꯤꯁꯤꯡꯕꯨ ꯄꯨꯛꯅꯤꯡ ꯊꯧꯒꯠꯈꯤ꯫',
      HI: 'आज़ाद हिंद फ़ौज के सर्वोच्च सेनापति नेताजी सुभाष चंद्र बोस के "चलो दिल्ली" के आह्वान ने पूर्वी मोर्चे पर आज़ादी की नई लहर जगाई।',
      JA: '自由インド国民軍（INA）最高司令官。「チャロ・デリー（デリーへ行け）」の呼びかけで数多くの志願者を東部戦線へ導いた。',
    },
    position: [23.45, 1.85, 6.6],
    filmTitle: 'Voice of Netaji',
    filmDuration: '02:50',
  },
  {
    id: 'art-z2-malik',
    zoneId: 2,
    catalogCode: 'INA-Z2-002',
    dateLabel: '1944',
    title: {
      EN: 'Col. Shaukat Ali Malik',
      MEI: 'ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ',
      HI: 'कर्नल शौकत अली मलिक',
      JA: 'シャウカット・アリ・マリク大佐',
    },
    story: {
      EN: 'Commander of the Bahadur Group advance column who led the historic entry into Moirang and personally hoisted the tricolour alongside local Manipuri patriots.',
      MEI: 'ꯕꯍꯥꯗꯨꯔ ꯒ꯭ꯔꯨꯞꯀꯤ ꯂꯨꯆꯤꯡꯕ ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛꯅ ꯃꯣꯏꯔꯥꯡꯗꯥ ꯑꯍꯥꯟꯕ ꯑꯣꯏꯅ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤ꯫',
      HI: 'बहादुर ग्रुप के सेनानायक कर्नल शौकत अली मलिक ने मोइरांग में प्रवेश कर स्थानीय देशभक्तों के साथ तिरंगा फहराया।',
      JA: 'バハドゥール隊を率いてモイランへ進入し、地元のマニプリ住民とともに三色旗を掲揚した指揮官。',
    },
    position: [23.45, 1.85, 8.08],
    filmTitle: 'Command at Moirang',
    filmDuration: '02:32',
  },
  {
    id: 'art-z2-koireng',
    zoneId: 2,
    catalogCode: 'INA-Z2-003',
    dateLabel: '1944',
    title: {
      EN: 'Mairembam Koireng Singh',
      MEI: 'ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍ',
      HI: 'मैरेम्बम कोइरेंग सिंह',
      JA: 'マイレンバム・コイレン・シン',
    },
    story: {
      EN: 'Dedicated Manipuri freedom fighter who transformed his own residence into the INA forward headquarters at Moirang and later served as the first Chief Minister of Manipur.',
      MEI: 'ꯃꯍꯥꯛꯀꯤ ꯌꯨꯝꯕꯨ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯍꯦꯗꯀ꯭ꯋꯥꯔꯇꯔ ꯑꯣꯏꯍꯟꯈꯤꯕ ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍ꯫',
      HI: 'जिन्होंने अपना घर आईएनए के अग्रिम मुख्यालय में बदल दिया और बाद में मणिपुर के प्रथम मुख्यमंत्री बने।',
      JA: '自宅をINA前方司令部として提供したマニプリの独立運動家。のちにマニプリ州初代首相を務めた。',
    },
    position: [23.45, 1.85, 9.56],
    filmTitle: 'The House in Moirang',
    filmDuration: '03:04',
  },
  {
    id: 'art-z2-randhoni',
    zoneId: 2,
    catalogCode: 'INA-Z2-004',
    dateLabel: '1944',
    title: {
      EN: 'M. Randhoni Devi — Rani of Jhansi Regt',
      MEI: 'ꯑꯦꯝ. ꯔꯟꯙꯣꯅꯤ ꯗꯦꯚꯤ',
      HI: 'एम. रंधोनी देवी — रानी झाँसी रेजिमेंट',
      JA: 'M. ランドニ・デヴィ（ラーニー・オブ・ジャーンシー連隊）',
    },
    story: {
      EN: 'Among the brave Manipuri women who joined the Rani of Jhansi Regiment, providing medical care, intelligence, and resolute morale during the 1944 campaign.',
      MEI: 'ꯔꯥꯅꯤ ꯑꯣꯐ ꯓꯥꯟꯁꯤ ꯔꯦꯖꯤꯃꯦꯟꯠꯇꯥ ꯁꯔꯨꯛ ꯌꯥꯈꯤꯕ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯊꯧꯅꯥ ꯐꯕ ꯅꯨꯄꯤ ꯂꯥꯟꯃꯤ꯫',
      HI: 'रानी झाँसी रेजिमेंट में शामिल मणिपुर की वीरांगना, जिन्होंने 1944 के अभियान में चिकित्सा और गुप्तचर सेवा में अद्वितीय योगदान दिया।',
      JA: 'ラーニー・オブ・ジャーンシー連隊に参加し、1944年の作戦で医療・連絡任務に尽力したマニプリの女性闘士。',
    },
    position: [23.45, 1.85, 11.04],
    filmTitle: 'Women of Moirang',
    filmDuration: '02:40',
  },
  {
    id: 'art-z2-keina',
    zoneId: 2,
    catalogCode: 'INA-Z2-005',
    dateLabel: '1944',
    title: {
      EN: 'O. Keina Devi — Rani of Jhansi Regt',
      MEI: 'ꯑꯣ. ꯀꯦꯏꯅꯥ ꯗꯦꯚꯤ',
      HI: 'ओ. केइना देवी — रानी झाँसी रेजिमेंट',
      JA: 'O. ケイナ・デヴィ（ラーニー・オブ・ジャーンシー連隊）',
    },
    story: {
      EN: 'Honoured alongside the 17 Manipuri INA freedom fighters, O. Keina Devi carried vital dispatches and tended wounded soldiers near Loktak Lake.',
      MEI: 'ꯂꯣꯛꯇꯥꯛ ꯄꯥꯠ ꯃꯅꯥꯛꯇꯥ ꯆꯤꯊꯤ-ꯄꯥꯎ ꯄꯨꯕ ꯑꯃꯁꯨꯡ ꯑꯁꯣꯛꯄ ꯂꯥꯟꯃꯤꯁꯤꯡꯕꯨ ꯁꯦꯕꯥ ꯇꯧꯈꯤꯕ ꯑꯣ. ꯀꯦꯏꯅꯥ ꯗꯦꯚꯤ꯫',
      HI: 'लोकटक झील क्षेत्र में महत्वपूर्ण संदेश पहुँचाने और घायल सैनिकों की सेवा करने वाली साहसी क्रांतिकारी।',
      JA: 'ロクタク湖畔で重要電報の伝達と負傷兵の看護に尽力した、マニプリの17名のINA闘士の一人。',
    },
    position: [23.45, 1.85, 12.52],
    filmTitle: 'Couriers of Loktak',
    filmDuration: '02:26',
  },

  // Z3: Curved Short-Throw Projected History Wall
  {
    id: 'art-z3-curved-wall',
    zoneId: 3,
    catalogCode: 'INA-Z3-001',
    dateLabel: 'MAR–JUN 1944',
    title: {
      EN: 'Curved “1944” Projection Panorama',
      MEI: '꯱꯹꯴꯴ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯄꯦꯅꯣꯔꯥꯃꯥ',
      HI: 'वक्राकार "1944" प्रोजेक्शन पैनोरमा',
      JA: '曲面「1944」プロジェクション壁',
    },
    story: {
      EN: 'Powered in the physical museum by twin ceiling-mounted short-throw edge-blended projectors on a gentler sweeping curve to eliminate edge defocus and viewer shadows. Traces Operation U-Go from Rangoon across the hills into Moirang.',
      MEI: 'ꯔꯦꯡꯒꯨꯟꯗꯒꯤ ꯃꯣꯏꯔꯥꯡ ꯐꯥꯎꯕ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯈꯣꯡꯆꯠ ꯎꯠꯄ ꯁꯣꯔ꯭ꯠ-ꯊ꯭ꯔꯣ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯐꯛꯂꯥꯡ꯫',
      HI: 'वास्तविक संग्रहालय में किनारे के धुंधलेपन और छाया से बचने हेतु दो शॉर्ट-थ्रो एज-ब्लेंडेड प्रोजेक्टर द्वारा प्रकाशित विशाल वक्राकार पैनोरमा।',
      JA: '実空間では2台の短焦点プロジェクターをエッジブレンディングして緩やかな曲面壁へ投影。歪みや影を抑え、ウ号作戦の行程を映し出します。',
    },
    position: [11.1, 1.95, 8.5],
    filmTitle: 'Operation U-Go: 1944 Panorama',
    filmDuration: '04:12',
  },

  // Z4: 4 Individual Clickable Timeline Wall Posters!
  {
    id: 'art-z4-mar',
    zoneId: 4,
    catalogCode: 'INA-Z4-001',
    dateLabel: '18 MAR 1944',
    title: {
      EN: '18 Mar 1944 — Operation U-Go Crosses Border',
      MEI: '꯱꯸ ꯃꯥꯔꯆ ꯱꯹꯴꯴ — ꯑꯣꯄꯔꯦꯁꯟ ꯌꯨ-ꯒꯣ',
      HI: '18 मार्च 1944 — ऑपरेशन यू-गो सीमा पार',
      JA: '1944年3月18日 — ウ号作戦、国境を越える',
    },
    story: {
      EN: 'Advance columns of the Azad Hind Fauj cross the Burma–Manipur frontier along the rugged Tiddim track, enduring steep ridges and thin monsoon rations.',
      MEI: 'ꯇꯤꯗꯤꯝ ꯂꯝꯕꯤ ꯐꯥꯎꯗꯨꯅ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯅ ꯃꯅꯤꯄꯨꯔ ꯉꯝꯈꯩ ꯂꯥꯟꯈꯤ꯫',
      HI: 'आज़ाद हिंद फ़ौज के अग्रिम दस्ते कठिन टिड्डिम मार्ग से बर्मा–मणिपुर सीमा पार कर आगे बढ़े।',
      JA: 'INA先遣隊が険しいティディム街道を経てビルマ・マニプリ国境を越え、進軍を開始した。',
    },
    position: [8.9, 1.9, 0.45],
    filmTitle: 'Crossing the Chin Hills',
    filmDuration: '02:55',
  },
  {
    id: 'art-z4-apr',
    zoneId: 4,
    catalogCode: 'INA-Z4-002',
    dateLabel: '14 APR 1944',
    title: {
      EN: '14 Apr 1944 — Tricolour Hoisted at Moirang',
      MEI: '꯱꯴ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯹꯴꯴ — ꯃꯣꯏꯔꯥꯡꯗꯥ ꯐꯤꯔꯥꯜ',
      HI: '14 अप्रैल 1944 — मोइरांग में ध्वजारोहण',
      JA: '1944年4月14日 — モイランで三色旗掲揚',
    },
    story: {
      EN: 'For the first time on Indian mainland soil, the flag of Free India rises at Moirang Kangla. Crowds gather with song and resolve as the town becomes the INA’s forward seat.',
      MEI: 'ꯑꯍꯥꯟꯕ ꯑꯣꯏꯅ ꯚꯥꯔꯠꯀꯤ ꯂꯩꯄꯥꯛꯇꯥ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯤꯔꯥꯜ ꯃꯣꯏꯔꯥꯡ ꯀꯪꯂꯥꯗꯥ ꯊꯥꯡꯒꯠꯈꯤ꯫',
      HI: 'भारतीय मुख्य भूमि पर पहली बार मोइरांग कांग्ला में आज़ाद हिंद का तिरंगा लहराया और पूरा क्षेत्र उत्साह से गूँज उठा।',
      JA: 'インド本土で初めて自由インドの旗がモイラン・カングラに翻り、町はINAの前方拠点となった。',
    },
    position: [11.45, 1.9, 0.45],
    filmTitle: 'Five O’Clock at Kangla',
    filmDuration: '03:20',
  },
  {
    id: 'art-z4-may',
    zoneId: 4,
    catalogCode: 'INA-Z4-003',
    dateLabel: 'MAY 1944',
    title: {
      EN: 'May 1944 — Free Civil Administration',
      MEI: 'ꯃꯦ ꯱꯹꯴꯴ — ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯂꯩꯉꯥꯛ',
      HI: 'मई 1944 — स्वतंत्र नागरिक प्रशासन',
      JA: '1944年5月 — 自由インド民政の運営',
    },
    story: {
      EN: 'For nearly three months Moirang runs under Azad Hind civil oversight — distributing grain, running field clinics, and circulating provisional currency notes and stamps (MOI-1944-014).',
      MEI: 'ꯊꯥ ꯑꯍꯨꯝ ꯃꯨꯛ ꯃꯣꯏꯔꯥꯡꯗꯥ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯂꯩꯉꯥꯛꯅ ꯆꯥꯛ-ꯊꯨꯝ ꯑꯃꯁꯨꯡ ꯍꯤꯗꯥꯛ-ꯂꯥꯡꯊꯛꯀꯤ ꯊꯧꯔꯥꯡ ꯇꯧꯈꯤ꯫',
      HI: 'लगभग तीन महीनों तक मोइरांग में आज़ाद हिंद नागरिक प्रशासन ने राशन, चिकित्सा और अंतरिम डाक प्रणाली का संचालन किया।',
      JA: '約3か月間、モイランでは食糧配給・野戦診療・暫定紙幣と切手の流通が自由インド仮政府のもとで行われた。',
    },
    position: [14.0, 1.9, 0.45],
    filmTitle: 'Three Months of Freedom',
    filmDuration: '03:05',
  },
  {
    id: 'art-z4-jul',
    zoneId: 4,
    catalogCode: 'INA-Z4-004',
    dateLabel: 'JUL 1944',
    title: {
      EN: 'Jul 1944 — Monsoon Siege & Memory',
      MEI: 'ꯖꯨꯂꯥꯏ ꯱꯹꯴꯴ — ꯅꯣꯡꯖꯨ ꯑꯃꯁꯨꯡ ꯅꯤꯡꯁꯤꯡꯕ',
      HI: 'जुलाई 1944 — मानसून संघर्ष और स्मृति',
      JA: '1944年7月 — モンスーンの攻防と記憶',
    },
    story: {
      EN: 'As relentless monsoon rains cut supply lines, INA troops withdraw southward. Local families conceal badges, coins, stamps, and diaries beneath floorboards and hearths until independence.',
      MEI: 'ꯅꯣꯡꯖꯨ ꯂꯥꯛꯄꯗꯒꯤ ꯂꯥꯟꯃꯤꯁꯤꯡ ꯍꯜꯂꯛꯈꯤ ꯑꯃꯁꯨꯡ ꯃꯐꯝ ꯑꯁꯤꯒꯤ ꯏꯃꯨꯡꯁꯤꯡꯅ ꯄꯣꯠꯂꯝꯁꯤꯡ ꯉꯥꯛꯇꯨꯅ ꯊꯝꯈꯤ꯫',
      HI: 'मूसलाधार मानसून ने रसद मार्ग तोड़ दिए। वापसी के बाद स्थानीय परिवारों ने बिल्ले, सिक्के और डायरियाँ वर्षों तक सुरक्षित छिपाकर रखीं।',
      JA: '激しいモンスーンにより補給線が断たれ部隊は撤退。地元の家族が徽章や切手・日誌を独立まで守り抜いた。',
    },
    position: [16.55, 1.9, 0.45],
    filmTitle: 'Relics Kept Under the Hearth',
    filmDuration: '02:48',
  },

  // Z5: Ceiling-Hung Overhead Exhibits & Vitrines
  {
    id: 'art-z5-overhead-flag',
    zoneId: 5,
    catalogCode: 'INA-Z5-001',
    dateLabel: '1944',
    title: {
      EN: 'Ceiling-Hung Campaign Banner',
      MEI: 'ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯐꯤꯔꯥꯜ',
      HI: 'छत से लटका अभियान ध्वज',
      JA: '天井吊り作戦旗',
    },
    story: {
      EN: 'Suspended above eye level at 3.2m on taut steel cables so visitors look upward — echoing the moment the tricolour rose high over Moirang Kangla.',
      MEI: 'ꯃꯊꯛꯇ ꯌꯦꯡꯕꯤꯌꯨ — ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯤꯔꯥꯜ ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯂꯤ꯫',
      HI: 'आँखों के स्तर से ऊपर 3.2 मीटर की ऊँचाई पर लटका हुआ ध्वज, जो मोइरांग में ध्वजारोहण की स्मृति जगाता है।',
      JA: '高さ3.2mに鋼製ワイヤーで吊り下げられた作戦旗。見上げる体験を通じて掲揚の記憶を体感できます。',
    },
    position: [3.2, 2.9, 5.4],
    isOverhead: true,
    filmTitle: 'Suspended Emblems',
    filmDuration: '01:55',
  },
  {
    id: 'art-z5-vitrine',
    zoneId: 5,
    catalogCode: 'INA-Z5-002',
    dateLabel: '1943–1944',
    title: {
      EN: 'Recovered Coins, Stamps & Field Gear',
      MEI: 'ꯁꯦꯟ, ꯁ꯭ꯇꯦꯝꯞ ꯑꯃꯁꯨꯡ ꯂꯥꯟꯒꯤ ꯄꯣꯠꯂꯝ',
      HI: 'प्राप्त सिक्के, टिकट एवं सैन्य सामग्री',
      JA: '出土した貨幣・切手・野戦装備',
    },
    story: {
      EN: 'Low-glare vitrines preserving Azad Hind Bank notes, provisional stamps (MOI-1944-014), brass shoulder titles, canteens, and diaries donated by Moirang families.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯒꯤ ꯏꯃꯨꯡꯁꯤꯡꯅ ꯄꯤꯔꯛꯄ ꯁꯦꯟ, ꯁ꯭ꯇꯦꯝꯞ ꯑꯃꯁꯨꯡ ꯂꯥꯟꯒꯤ ꯄꯣꯠꯂꯝꯁꯤꯡ꯫',
      HI: 'मोइरांग के परिवारों द्वारा भेंट किए गए आज़ाद हिंद बैंक नोट, टिकट, पीतल के बिल्ले और निजी डायरियाँ।',
      JA: 'モイランの家族が寄贈した自由インド銀行券、暫定切手、真鍮製バッジ、水筒、日誌を保存展示。',
    },
    position: [2.2, 1.38, 1.3],
    filmTitle: 'Treasures of the Soil',
    filmDuration: '03:12',
  },

  // Z6: Blue Glass Special Display
  {
    id: 'art-z6-blue-glass',
    zoneId: 6,
    catalogCode: 'INA-Z6-001',
    dateLabel: 'RELIC ARCHIVE',
    title: {
      EN: 'Blue Glass Special Display Relic',
      MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯄꯣꯠꯂꯝ',
      HI: 'नीला काँच विशेष प्रदर्शनी धरोहर',
      JA: 'ブルーガラス特別展示遺品',
    },
    story: {
      EN: 'Enclosed in translucent cobalt glass with cool bottom uplighting, this sanctuary presents the ceremonial Springing Tiger emblem in 360° optical stillness.',
      MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯃꯅꯨꯡꯗꯥ ꯎꯠꯂꯤꯕ ꯀꯩ ꯆꯣꯡꯕ ꯕꯦꯖ꯫',
      HI: 'पारदर्शी कोबाल्ट नीले काँच के कक्ष में नीचे से प्रकाशित बाघ चिह्न की विशेष 360° प्रदर्शनी।',
      JA: 'コバルトブルーの半透明ガラスケース内で下方から照らされた、跳躍する虎の象徴的徽章の360°展示。',
    },
    position: [7.4, 1.75, 8.2],
    filmTitle: 'Inside the Blue Glass Prism',
    filmDuration: '02:20',
  },

  // Z7: Freedom Theatre
  {
    id: 'art-z7-screen',
    zoneId: 7,
    catalogCode: 'INA-Z7-001',
    dateLabel: '18 MIN FILM',
    title: {
      EN: 'Freedom Theatre Documentary Screen',
      MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ ꯃꯦꯟ ꯁ꯭ꯀ꯭ꯔꯤꯟ',
      HI: 'स्वतंत्रता थियेटर मुख्य स्क्रीन',
      JA: 'フリーダムシアター上映スクリーン',
    },
    story: {
      EN: 'Intimate 36-seat auditorium facing our main documentary screen — restored 1944 newsreels and survivor voices in English, Meiteilon, Hindi, and Japanese. The far-left Fire Exit sits directly beside the screen.',
      MEI: 'ꯐꯝꯐꯝ ꯳꯶ ꯂꯩꯕ ꯊꯤꯌꯦꯇꯔꯗꯥ ꯱꯹꯴꯴ ꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯐꯤꯜ꯭ꯝ ꯎꯠꯂꯤ꯫',
      HI: '36 सीटों वाला सभागार जहाँ 1944 की पुनर्स्थापित डॉक्यूमेंट्री दिखाई जाती है। स्क्रीन के बाएँ ओर फ़ायर एग्ज़िट स्थित है।',
      JA: '36席の上映室で1944年の修復記録映像を4言語で上映。スクリーン左横に非常口が直結しています。',
    },
    position: [0.65, 1.9, 12.9],
    filmTitle: 'Moirang 1944 — Full Feature',
    filmDuration: '18:00',
  },
];

export const getArtifactsByZone = (zoneId: ZoneId): InteractiveArtifact[] =>
  INTERACTIVE_ARTIFACTS.filter((a) => a.zoneId === zoneId);
