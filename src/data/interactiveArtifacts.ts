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

type Translation = [string, string, string, string];
function caption([EN, HI, MEI, JA]: Translation) {
  return { EN, HI, MEI, JA };
}
function exhibit(
  zoneId: 4 | 5,
  number: number,
  id: string,
  position: InteractiveArtifact['position'],
  name: Translation,
  text: Translation,
): InteractiveArtifact {
  return {
    zoneId,
    catalogCode: 'INA-Z' + zoneId + '-00' + number,
    id: 'art-z' + zoneId + '-' + id,
    position,
    title: caption(name),
    story: caption(text),
    dateLabel: '1944',
    filmTitle: 'Moirang 1944',
    filmDuration: '00:24',
  };
}
export const timeline = [
  exhibit(
    4,
    2,
    'route',
    [13.13, 1.29, 1.55],
    ['The campaign route', 'अभियान का मार्ग', 'ꯂꯥꯟꯒꯤ ꯂꯝꯕꯤ', '進軍経路'],
    [
      'Follow the line from the hills to Moirang. The passes and river valleys shaped the movement of troops and supplies.',
      'पहाड़ियों से मोइरांग तक का मार्ग देखिए। दर्रों और नदी घाटियों ने सैनिकों और रसद की आवाजाही तय की।',
      'ꯆꯤꯡꯗꯒꯤ ꯃꯣꯏꯔꯥꯡ ꯐꯥꯎꯕꯒꯤ ꯂꯝꯕꯤ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '丘陵からモイランへ続く道です。峠と川の谷が兵士や物資の移動を左右しました。',
    ],
  ),
  exhibit(
    4,
    3,
    'dispatch',
    [14.38, 1.29, 1.55],
    ['Field dispatch', 'मैदानी संदेश', 'ꯂꯥꯟꯐꯝꯒꯤ ꯄꯥꯎ', '野戦通信'],
    [
      'A dispatch records an event for people far from the front. Look for the date of the Moirang flag raising on this illustrated sheet.',
      'मैदानी संदेश दूर बैठे लोगों तक घटनाओं की खबर पहुँचाते थे। इस चित्र में मोइरांग में झंडा फहराने की तारीख देखिए।',
      'ꯃꯣꯏꯔꯥꯡꯗ ꯐꯤꯔꯥꯜ ꯄꯥꯏꯈꯠꯈꯤꯕ ꯇꯥꯡ ꯑꯗꯨ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '前線の出来事を遠くに伝える通信です。図の中でモイランの旗が掲げられた日を探してください。',
    ],
  ),
  exhibit(
    4,
    4,
    'tricolour',
    [15.63, 1.29, 1.55],
    ['The tricolour', 'तिरंगा', 'ꯃꯆꯨ ꯑꯍꯨꯝꯒꯤ ꯐꯤꯔꯥꯜ', '三色旗'],
    [
      'Compare the three bands with the flag in the mural above. The leaping tiger also appears on the sculpture in the lobby.',
      'इन तीन रंगों की तुलना ऊपर के चित्र के झंडे से कीजिए। छलांग लगाता बाघ प्रवेश कक्ष की मूर्ति में भी दिखाई देता है।',
      'ꯂꯣꯕꯤꯒꯤ ꯀꯩ ꯑꯃꯁꯨꯡ ꯐꯤꯔꯥꯜꯒꯤ ꯀꯩ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '上の壁画の旗と三色の帯を見比べてください。跳ぶ虎はロビーの彫刻にも登場します。',
    ],
  ),
];
export const cabinet = [
  exhibit(
    5,
    1,
    'showcase',
    [1.75, 1.49, 1.55],
    ['Azad Hind currency', 'आज़ाद हिंद मुद्रा', 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯁꯦꯜ', '自由インドの紙幣'],
    [
      'On this illustrated note, the border frames a denomination. Currency designs can tell us how a movement imagined its future.',
      'इस चित्रित नोट के बीच में उसका मूल्य है। मुद्रा की बनावट बताती है कि एक आंदोलन ने अपने भविष्य की कल्पना कैसे की।',
      'ꯃꯁꯤ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗꯒꯤ ꯁꯦꯜꯒꯤ ꯃꯃꯤꯅꯤ꯫',
      'この紙幣の図では額面が枠で囲まれています。意匠には運動が思い描いた未来が表れています。',
    ],
  ),
  exhibit(
    5,
    3,
    'stamps',
    [3.19, 1.49, 1.55],
    ['Provisional stamps', 'अस्थायी डाक टिकट', 'ꯗꯥꯛ ꯇꯤꯀꯦꯠ', '暫定切手'],
    [
      'Notice the repeating pattern and the tiny perforations. A stamp could carry a political message in the space of a fingertip.',
      'बार बार दोहराए गए चित्र और छोटे छोटे छेद देखिए। एक छोटा सा डाक टिकट भी राजनीतिक संदेश पहुँचा सकता था।',
      'ꯗꯥꯛ ꯇꯤꯀꯦꯠ ꯑꯁꯤꯒꯤ ꯃꯃꯤ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '繰り返す模様と小さな目打ちを見てください。指先ほどの切手でも政治的なメッセージを伝えられました。',
    ],
  ),
  exhibit(
    5,
    4,
    'badge',
    [4.63, 1.49, 1.55],
    ['Tiger badge', 'बाघ का बिल्ला', 'ꯀꯩꯒꯤ ꯈꯨꯗꯝ', '虎の徽章'],
    [
      'The leaping tiger links this badge to the flag and the bronze figure at the entrance. A uniform badge made that shared identity visible.',
      'इस बिल्ले पर छलांग लगाता बाघ झंडे और प्रवेश द्वार की कांस्य मूर्ति से जुड़ा है। यह वर्दी पर एक साझा पहचान थी।',
      'ꯀꯩꯒꯤ ꯈꯨꯗꯝ ꯑꯁꯤ ꯐꯤꯔꯥꯜꯗꯁꯨ ꯎꯕ ꯐꯪꯏ꯫',
      '跳ぶ虎は旗や入口のブロンズ像にも見られます。制服の徽章は仲間のしるしでした。',
    ],
  ),
  exhibit(
    5,
    5,
    'letter',
    [6.07, 1.49, 1.55],
    ['Letters home', 'घर को लिखे पत्र', 'ꯌꯨꯝꯗ ꯊꯥꯈꯤꯕ ꯆꯤꯊꯤ', '家族への手紙'],
    [
      'The folds in this illustrated letter suggest a long journey. Personal letters tell a different story from a military report.',
      'इस पत्र की तहें एक लंबी यात्रा का संकेत देती हैं। निजी पत्र सैनिक रिपोर्ट से अलग कहानी बताते हैं।',
      'ꯌꯨꯝꯗ ꯊꯥꯈꯤꯕ ꯆꯤꯊꯤꯒꯤ ꯃꯃꯤ ꯑꯁꯤ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '手紙の折り目から長い旅が想像できます。私信には軍の報告と異なる物語があります。',
    ],
  ),
];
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
    position: [14.72, 1.29, 12.32],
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
    position: [17.66, 1.91, 12.18],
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
    position: [23.59, 2.42, 7.96],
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
    position: [23.59, 2.42, 9.96],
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
    position: [23.59, 2.42, 11.96],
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
    position: [19.84, 2.59, 0.41],
    filmTitle: 'Symbol of Freedom',
    filmDuration: '01:55',
  },

  // Z3 — Curved Immersive History Wall (Inside 1944 Arc) + South Diorama Booth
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
      EN: 'Two short-throw projectors cast overlapping images onto the concave face of this wall. The panorama blends illustrations of the Manipur hills and the flag raising at Moirang.',
      HI: 'दो छत-माउंटेड शॉर्ट-थ्रो प्रोजेक्टर द्वारा प्रकाशित वक्राकार "1944" दीवार।',
      MEI: 'ꯁꯣꯔ꯭ꯠ-ꯊ꯭ꯔꯣ ꯄ꯭ꯔꯣꯖꯦꯛꯇꯔ ꯑꯅꯤꯅ ꯃꯩ ꯊꯥꯔꯤꯕ ꯱꯹꯴꯴ ꯀꯔꯚ ꯐꯛꯂꯥꯡ꯫',
      JA: '影や歪みを抑える2台の短焦点プロジェクターが投影する、タイムライン回廊向きの曲面壁。',
    },
    position: [11.22, 2.86, 7.14],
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
    position: [15.87, 2.92, 0.44],
    filmTitle: 'Five O’Clock at Kangla',
    filmDuration: '03:20',
  },

  ...timeline,
  ...cabinet,
  exhibit(
    4,
    5,
    'map',
    [11.99, 2.44, 0.44],
    ['Map of the approach', 'मार्ग का नक्शा', 'ꯂꯝꯕꯤꯒꯤ ꯃꯦꯞ', '進軍路の図'],
    [
      'This schematic map traces the approach through the hills to Moirang. Compare the marked route with the first panel in the cabinet.',
      'यह सांकेतिक नक्शा पहाड़ियों से मोइरांग तक का मार्ग दिखाता है। इसकी तुलना अलमारी के पहले चित्र से कीजिए।',
      'ꯃꯣꯏꯔꯥꯡ ꯐꯥꯎꯕꯒꯤ ꯂꯝꯕꯤ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      '丘陵を越えてモイランに至る模式図です。展示ケースの最初の図と比べてください。',
    ],
  ),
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
      EN: 'The Springing Tiger',
      HI: 'छलांग लगाता बाघ',
      MEI: 'ꯆꯣꯡꯂꯤꯕ ꯀꯩ',
      JA: '跳躍する虎',
    },
    story: {
      EN: 'Look at the outstretched paws and the tail held straight behind the body. As the bronze tiger turns, compare its pose with the tiger on the flag and the badge in the field archive.',
      HI: 'आगे बढ़े पंजों और पीछे फैली पूँछ को देखिए। जब कांसे का बाघ घूमता है, तो उसकी मुद्रा की तुलना झंडे और बिल्ले पर बने बाघ से कीजिए।',
      MEI: 'ꯐꯤꯔꯥꯜꯒꯤ ꯀꯩ ꯑꯃꯁꯨꯡ ꯆꯣꯡꯂꯤꯕ ꯀꯩ ꯑꯁꯤ ꯌꯦꯡꯕꯤꯌꯨ꯫',
      JA: '前に伸ばした足と後ろに伸びた尾に注目してください。回転する銅像と旗や徽章に描かれた虎の姿を見比べてみましょう。',
    },
    position: [4.46, 1.77, 6.11],
    filmTitle: 'The Springing Tiger',
    filmDuration: '02:20',
  },

  // Z7 — Freedom Theatre / AV Room
  {
    id: 'art-z7-screen',
    zoneId: 7,
    catalogCode: 'INA-Z7-001',
    dateLabel: 'FREEDOM THEATRE',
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
    position: [0.32, 2.87, 11.04],
    filmTitle: 'Moirang 1944 — Full Feature',
    filmDuration: '18:00',
  },
];

export const getArtifactsByZone = (zoneId: ZoneId): InteractiveArtifact[] =>
  INTERACTIVE_ARTIFACTS.filter((a) => a.zoneId === zoneId);
