import type { LocalizedText } from './museumManifest';
import type { ZoneId } from '../store/useMuseumStore';

export interface InteractiveArtifact {
  id: string;
  zoneId: ZoneId;
  catalogCode: string;
  dateLabel: string;
  title: LocalizedText;
  story: LocalizedText;
  position: [number, number, number];
  isOverhead?: boolean;
  audioUrl?: string | null;
  videoUrl?: string | null;
  filmTitle: string;
  filmDuration: string;
}

/** Official theme colors straight from the approved REV A architectural plan legend */
export const ZONE_COLORS: Record<ZoneId, string> = {
  1: '#6cb4d8', // Z1 Lobby & Orientation — Light Blue
  2: '#7A2E3A', // Z2 Heroes & Personalities — Maroon
  3: '#8D8768', // Z3 Curved Immersive History Wall — Warm Gray / Olive
  4: '#6E7D38', // Z4 Moirang 1944 Timeline — Olive Green
  5: '#7EA189', // Z5 Artifact Discovery Hall — Sage
  6: '#1F8A9C', // Z6 Blue Glass Special Display — Teal
  7: '#4A607A', // Z7 Freedom Theatre / AV Room — Slate Blue
};

export const INTERACTIVE_ARTIFACTS: InteractiveArtifact[] = [
  // Z1 — Lobby & Orientation (Main Entrance D)
  {
    id: 'art-z1-book',
    zoneId: 1,
    catalogCode: 'INA-Z1-001',
    dateLabel: '14 APR 1944',
    title: {
      EN: 'Interactive Book & Moirang Flag',
      HI: 'इंटरैक्टिव पुस्तक एवं मोइरांग ध्वज',
      MEI: 'ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜ',
      JA: 'インタラクティブ記録書と三色旗',
    },
    story: {
      EN: 'Facing the Main Entrance at Grid D, the crimson Interactive Book podium sits beside the Azad Hind tricolour flag — introducing the historic moment Moirang became the first free soil of India.',
      HI: 'ग्रिड D मुख्य प्रवेश के ठीक सामने लाल पोडियम पर स्थित इंटरैक्टिव पुस्तक और आज़ाद हिंद तिरंगा मोइरांग के ऐतिहासिक क्षण का परिचय देते हैं।',
      MEI: 'D ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁ ꯃꯥꯡꯗ ꯂꯩꯕ ꯏꯟꯇꯔꯑꯦꯛꯇꯤꯚ ꯂꯥꯏꯔꯤꯛ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜ ꯑꯁꯤꯅ ꯃꯣꯏꯔꯥꯡꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯇꯥꯛꯏ꯫',
      JA: '正面玄関Dの正面に据えられたインタラクティブ記録書と自由インド三色旗。モイラン解放の物語への導入です。',
    },
    position: [14.3, 1.45, 11.9],
    filmTitle: 'Opening the Moirang Folio',
    filmDuration: '02:15',
  },
  {
    id: 'art-z1-tiger',
    zoneId: 1,
    catalogCode: 'INA-Z1-002',
    dateLabel: '1943–1944',
    title: {
      EN: 'Springing Tiger Pedestal Sculpture',
      HI: 'छलांग लगाता बाघ प्रतिमा',
      MEI: 'ꯀꯩ ꯆꯣꯡꯕ ꯃꯤꯇꯝ',
      JA: '跳躍する虎の彫刻台座',
    },
    story: {
      EN: 'Sculpted centerpiece directly facing visitors inside Zone 1 — celebrating the leaping tiger emblem worn by the Azad Hind Fauj advance columns entering Manipur.',
      HI: 'ज़ोन 1 में आगंतुकों के सामने स्थित बाघ प्रतिमा, जो मणिपुर में प्रवेश करने वाली आज़ाद हिंद फ़ौज का गौरवशाली प्रतीक थी।',
      MEI: 'ꯖꯣꯟ ꯱ ꯗꯥ ꯎꯠꯂꯤꯕ ꯀꯩ ꯆꯣꯡꯕ ꯃꯤꯇꯝ — ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯁꯛꯇꯝ꯫',
      JA: 'ゾーン1の正面で来館者を迎える跳躍する虎の彫刻。マニプリへ進軍したINAの象徴です。',
    },
    position: [16.9, 1.55, 11.8],
    filmTitle: 'Emblem of the Azad Hind Fauj',
    filmDuration: '02:45',
  },

  // Z2 — Heroes & Personalities (Far Right Wing)
  {
    id: 'art-z2-netaji',
    zoneId: 2,
    catalogCode: 'INA-Z2-001',
    dateLabel: '1943',
    title: {
      EN: 'Netaji Subhas Chandra Bose',
      HI: 'नेताजी सुभाष चंद्र बोस',
      MEI: 'ꯅꯦꯇꯥꯖꯤ ꯁꯨꯚꯥꯁ ꯆꯟꯗ꯭ꯔ ꯕꯣꯁ',
      JA: 'ネタジ・スバス・チャンドラ・ボース',
    },
    story: {
      EN: 'Supreme Commander of the Azad Hind Fauj and Head of the Provisional Government of Free India, whose rallying call "Chalo Delhi" led the campaign into Moirang.',
      HI: 'आज़ाद हिंद फ़ौज के सर्वोच्च सेनापति नेताजी सुभाष चंद्र बोस, जिनका "चलो दिल्ली" आह्वान मोइरांग अभियान की प्रेरणा बना।',
      MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯐꯧꯖꯀꯤ ꯂꯨꯆꯤꯡꯕ ꯅꯦꯇꯥꯖꯤ ꯁꯨꯚꯥꯁ ꯆꯟꯗ꯭ꯔ ꯕꯣꯁ꯫',
      JA: '自由インド国民軍（INA）最高司令官。「チャロ・デリー」の号令でモイラン作戦を牽引しました。',
    },
    position: [23.4, 1.9, 7.6],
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
      HI: 'कर्नल शौकत अली मलिक',
      MEI: 'ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ',
      JA: 'シャウカット・アリ・マリク大佐',
    },
    story: {
      EN: 'Commander of the Bahadur Group advance column who hoisted the tricolour at Moirang Kangla on 14 April 1944 alongside local Manipuri patriots.',
      HI: 'बहादुर ग्रुप के सेनानायक जिन्होंने 14 अप्रैल 1944 को मोइरांग कांग्ला में तिरंगा फहराया।',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯑꯦꯄ꯭ꯔꯤꯜ ꯱꯴ ꯗꯥ ꯃꯣꯏꯔꯥꯡꯗꯥ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤꯕ ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛ꯫',
      JA: '1944年4月14日、モイラン・カングラで三色旗を掲揚したバハドゥール隊指揮官。',
    },
    position: [23.4, 1.9, 9.6],
    filmTitle: 'Command at Moirang',
    filmDuration: '02:32',
  },
  {
    id: 'art-z2-uniform',
    zoneId: 2,
    catalogCode: 'INA-Z2-003',
    dateLabel: '1943–1944',
    title: {
      EN: 'INA Officer Uniform & Manipuri Patriots',
      HI: 'आईएनए अधिकारी वर्दी एवं मणिपुरी सेनानी',
      MEI: 'ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯐꯤꯖꯣꯜ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯂꯥꯟꯃꯤꯁꯤꯡ',
      JA: 'INA将校軍服とマニプリの闘士たち',
    },
    story: {
      EN: 'Khaki field tunic display honoring Mairembam Koireng Singh and the 17 Manipuri INA freedom fighters including M. Randhoni Devi and O. Keina Devi of the Rani of Jhansi Regiment.',
      HI: 'मैरेम्बम कोइरेंग सिंह तथा रानी झाँसी रेजिमेंट की एम. रंधोनी देवी और ओ. केइना देवी सहित 17 मणिपुरी सेनानियों को समर्पित।',
      MEI: 'ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯂꯥꯟꯃꯤ ꯱꯷ ꯕꯨ ꯏꯀꯥꯏ ꯈꯨꯝꯅꯕ ꯐꯤꯖꯣꯜ ꯎꯠꯐꯝ꯫',
      JA: 'コイレン・シンやランドニ・デヴィ、ケイナ・デヴィを含む17名のマニプリ出身闘士を称える展示。',
    },
    position: [19.4, 1.75, 6.2],
    filmTitle: 'Women & Men of Moirang',
    filmDuration: '03:04',
  },
  {
    id: 'art-z2-tiger-mural',
    zoneId: 2,
    catalogCode: 'INA-Z2-004',
    dateLabel: '1944',
    title: {
      EN: 'Golden Leaping Tiger Relief Mural',
      HI: 'स्वर्ण बाघ भित्ति चित्र',
      MEI: 'ꯁꯅꯥꯒꯤ ꯀꯩ ꯆꯣꯡꯕ ꯃꯨꯔꯥꯜ',
      JA: '黄金の跳躍する虎レリーフ壁画',
    },
    story: {
      EN: 'Illuminated golden bronze mural marking the dramatic turn from Zone 2 (Heroes) into Zone 4 (Moirang 1944 Timeline).',
      HI: 'ज़ोन 2 (नायक दीर्घा) से ज़ोन 4 (मोइरांग 1944 समयरेखा) की ओर मुड़ने पर स्थित स्वर्ण बाघ भित्ति चित्र।',
      MEI: 'Z2 ꯗꯒꯤ Z4 ꯗꯥ ꯂꯩꯔꯛꯄꯗꯥ ꯎꯕ ꯁꯅꯥꯒꯤ ꯀꯩ ꯃꯨꯔꯥꯜ꯫',
      JA: 'ゾーン2（英雄）からゾーン4（年表）への転換点を飾る黄金の虎のレリーフ壁画。',
    },
    position: [18.6, 2.05, 1.1],
    filmTitle: 'Symbol of Freedom',
    filmDuration: '01:55',
  },

  // Z3 — Curved Immersive History Wall (NW-facing 1944 Arc) + South Diorama Booth
  {
    id: 'art-z3-curved-wall',
    zoneId: 3,
    catalogCode: 'INA-Z3-001',
    dateLabel: 'MAR–JUN 1944',
    title: {
      EN: 'Curved “1944” Short-Throw Projection Wall',
      HI: 'वक्राकार "1944" प्रोजेक्शन दीवार',
      MEI: '꯱꯹꯴꯴ ꯀꯔꯚ ꯄ꯭ꯔꯣꯖꯦꯛꯁꯟ ꯐꯛꯂꯥꯡ',
      JA: '曲面「1944」短焦点プロジェクション壁',
    },
    story: {
      EN: 'Outer convex “1944” facade curving toward the Timeline Corridor, illuminated by twin ceiling short-throw projectors to eliminate shadow blocking and edge defocus.',
      HI: 'दो छत-माउंटेड शॉर्ट-थ्रो प्रोजेक्टर द्वारा प्रकाशित वक्राकार "1944" दीवार।',
      MEI: 'ꯁꯣꯔ꯭ꯠ-ꯊ꯭ꯔꯣ ꯄ꯭ꯔꯣꯖꯦꯛꯇꯔ ꯑꯅꯤꯅ ꯃꯩ ꯊꯥꯔꯤꯕ ꯱꯹꯴꯴ ꯀꯔꯚ ꯐꯛꯂꯥꯡ꯫',
      JA: '影や歪みを抑える2台の短焦点プロジェクターが投影する、タイムライン回廊向きの曲面壁。',
    },
    position: [11.6, 2.0, 6.2],
    filmTitle: 'Operation U-Go: 1944 Panorama',
    filmDuration: '04:12',
  },
  {
    id: 'art-z3-diorama',
    zoneId: 3,
    catalogCode: 'INA-Z3-002',
    dateLabel: 'APR 1944',
    title: {
      EN: 'Loktak & Manipur Hills Diorama Alcove',
      HI: 'लोकटक एवं मणिपुर पहाड़ी डियोरामा कक्ष',
      MEI: 'ꯂꯣꯛꯇꯥꯛ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔ ꯆꯤꯡ ꯗꯥꯏꯑꯣꯔꯥꯃꯥ',
      JA: 'ロクタク湖・マニプリ丘陵ジオラマ',
    },
    story: {
      EN: 'Intimate viewing alcove just south of the curved wall featuring an atmospheric oil mural of the misty 1944 Manipur hills and Loktak basin at dusk.',
      HI: 'वक्राकार दीवार के दक्षिण में स्थित शांत डियोरामा कक्ष जहाँ 1944 की मणिपुर पहाड़ियों और लोकटक झील का भित्ति चित्र प्रदर्शित है।',
      MEI: 'ꯀꯔꯚ ꯐꯛꯂꯥꯡ ꯃꯈꯥꯗ ꯂꯩꯕ ꯂꯣꯛꯇꯥꯛ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔ ꯆꯤꯡ ꯎꯠꯄ ꯗꯥꯏꯑꯣꯔꯥꯃꯥ ꯀꯥ꯫',
      JA: '曲面壁の南側に併設された、1944年の霧に包まれたマニプリ丘陵とロクタク湖を描く鑑賞ブース。',
    },
    position: [11.6, 1.75, 9.6],
    filmTitle: 'Dusk Over Loktak',
    filmDuration: '03:10',
  },

  // Z4 — Moirang 1944 Timeline Gallery (Maroon Feature Wall)
  {
    id: 'art-z4-hoisting',
    zoneId: 4,
    catalogCode: 'INA-Z4-001',
    dateLabel: '14 APR 1944',
    title: {
      EN: 'Moirang Flag Hoisting Feature Mural',
      HI: 'मोइरांग ध्वजारोहण मुख्य भित्ति चित्र',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄ ꯃꯨꯔꯥꯜ',
      JA: 'モイラン旗掲揚メイン壁画',
    },
    story: {
      EN: 'Centered against the maroon North feature wall (C–D), this monumental archival mural commemorates the hoisting of the tricolour at Moirang Kangla above the timeline glass vitrine.',
      HI: 'मैरून उत्तरी दीवार (C–D) पर स्थित यह भित्ति चित्र 14 अप्रैल 1944 को मोइरांग कांग्ला में हुए ध्वजारोहण को समर्पित है।',
      MEI: 'C–D ꯐꯛꯂꯥꯡꯗꯥ ꯎꯠꯂꯤꯕ ꯱꯹꯴꯴ ꯒꯤ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯄꯒꯤ ꯄꯨꯋꯥꯔꯤ ꯃꯨꯔꯥꯜ꯫',
      JA: '北壁のえんじ色のメインウォール中央に掲げられた、モイラン・カングラ旗掲揚の大壁画。',
    },
    position: [14.1, 2.0, 0.72],
    filmTitle: 'Five O’Clock at Kangla',
    filmDuration: '03:20',
  },

  // Z5 — Artifact Discovery Hall (North Showcase, 3 West Cases, Overhead Banners)
  {
    id: 'art-z5-showcase',
    zoneId: 5,
    catalogCode: 'INA-Z5-001',
    dateLabel: '1942–1945',
    title: {
      EN: 'North Multi-Compartment Artifact Showcase',
      HI: 'उत्तरी बहु-कक्ष पुरावशेष शोकेस',
      MEI: 'ꯑꯋꯥꯡꯒꯤ ꯄꯣꯠꯂꯝ ꯚꯤꯇ꯭ꯔꯤꯟ',
      JA: '北壁マルチコンパートメント展示ケース',
    },
    story: {
      EN: 'Full-width illuminated showcase containing recovered Azad Hind Bank currency notes, provisional stamps (MOI-1944-014), officer badges, canteens, and personal letters.',
      HI: 'आज़ाद हिंद बैंक नोट, अंतरिम डाक टिकट (MOI-1944-014), पीतल के बिल्ले, कैंटीन और ऐतिहासिक पत्र।',
      MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯁꯦꯟ, ꯁ꯭ꯇꯦꯝꯞ (MOI-1944-014), ꯕꯦꯖ ꯑꯃꯁꯨꯡ ꯆꯤꯊꯤꯁꯤꯡ꯫',
      JA: '自由インド銀行券、暫定切手（MOI-1944-014）、徽章、水筒、手紙を収めた大型横長ケース。',
    },
    position: [3.6, 1.45, 1.6],
    filmTitle: 'Treasures of the Soil',
    filmDuration: '03:12',
  },
  {
    id: 'art-z5-overhead-flag',
    zoneId: 5,
    catalogCode: 'INA-Z5-002',
    dateLabel: '1944',
    title: {
      EN: 'Ceiling-Hung Campaign Banners',
      HI: 'छत से लटके अभियान ध्वज',
      MEI: 'ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯄ ꯐꯤꯔꯥꯜ',
      JA: '天井吊り作戦旗',
    },
    story: {
      EN: 'Suspended above eye level at 3.2m on steel cables — look up while passing through Zone 5 to experience the soaring campaign banners.',
      HI: '3.2 मीटर की ऊँचाई पर लटके अभियान ध्वज — ज़ोन 5 में चलते समय ऊपर अवश्य देखें।',
      MEI: '꯳.꯲m ꯃꯊꯛꯇ ꯊꯥꯡꯒꯠꯂꯤꯕ ꯐꯤꯔꯥꯜ — ꯃꯊꯛꯇ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      JA: '高さ3.2mにワイヤーで吊り下げられた作戦旗。ぜひ頭上を見上げてご覧ください。',
    },
    position: [2.8, 2.95, 5.4],
    isOverhead: true,
    filmTitle: 'Suspended Emblems',
    filmDuration: '01:55',
  },

  // Z6 — Elongated Teal Blue Glass Special Display
  {
    id: 'art-z6-blue-glass',
    zoneId: 6,
    catalogCode: 'INA-Z6-001',
    dateLabel: 'SIGNATURE RELIC',
    title: {
      EN: 'Blue Glass Special Artifact Display',
      HI: 'नीला काँच विशेष प्रदर्शनी धरोहर',
      MEI: 'ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯑꯈꯟꯅꯕ ꯎꯠꯐꯝ',
      JA: 'ブルーガラス特別遺品展示ケース',
    },
    story: {
      EN: 'Elongated North–South translucent teal-blue glass enclosure framing the museum’s signature ceremonial relic pedestal under cool optical uplighting.',
      HI: 'उत्तर–दक्षिण दिशा में फैला चमकदार नीले काँच का केस, जिसमें मुख्य धरोहर 360° सुरक्षित है।',
      MEI: 'ꯇꯤꯜ ꯕ꯭ꯂꯨ ꯒ꯭ꯂꯥꯁ ꯀꯦꯁ ꯃꯅꯨꯡꯗꯥ ꯎꯠꯂꯤꯕ ꯃꯔꯨꯑꯣꯏꯕ ꯄꯣꯠꯂꯝ꯫',
      JA: '南北に延びる発光ティールブルーガラスの特別ケース。象徴的な遺品を360°から鑑賞できます。',
    },
    position: [5.6, 1.75, 6.8],
    filmTitle: 'Inside the Teal Glass Sanctuary',
    filmDuration: '02:20',
  },

  // Z7 — Freedom Theatre / AV Room
  {
    id: 'art-z7-screen',
    zoneId: 7,
    catalogCode: 'INA-Z7-001',
    dateLabel: '18 MIN FILM',
    title: {
      EN: 'Freedom Theatre Documentary Screen',
      HI: 'स्वतंत्रता थियेटर मुख्य स्क्रीन (36 सीटें)',
      MEI: 'ꯐ꯭ꯔꯤꯗꯝ ꯊꯤꯌꯦꯇꯔ ꯁ꯭ꯀ꯭ꯔꯤꯟ',
      JA: 'フリーダムシアター上映スクリーン（36席）',
    },
    story: {
      EN: '36-seat auditorium facing the West documentary screen. Exit directly via the far-left door EXIT (from AV) or return North-East toward Z6/Z4 and the Main Entrance.',
      HI: '36 सीटों वाला सभागार। बाएँ EXIT (from AV) से बाहर जाएँ या उत्तर-पूर्व होकर मुख्य प्रवेश पर लौटें।',
      MEI: 'ꯐꯝꯐꯝ ꯳꯶ ꯂꯩꯕ ꯊꯤꯌꯦꯇꯔ꯫ EXIT (from AV) ꯗꯒꯤ ꯊꯣꯛꯄ ꯌꯥꯏ ꯅꯠꯇ꯭ꯔꯒ ꯃꯦꯟ ꯑꯦꯟꯇ꯭ꯔꯦꯟꯁꯇꯥ ꯍꯟꯕ ꯌꯥꯏ꯫',
      JA: '西向きスクリーンを備えた36席の上映室。左端のEXIT (from AV)から退出するか、正面玄関へ戻れます。',
    },
    position: [0.65, 1.9, 13.0],
    filmTitle: 'Moirang 1944 — Full Feature',
    filmDuration: '18:00',
  },
];

export const getArtifactsByZone = (zoneId: ZoneId): InteractiveArtifact[] =>
  INTERACTIVE_ARTIFACTS.filter((a) => a.zoneId === zoneId);
