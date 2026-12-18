import type { LocalizedText } from './museumManifest';

export interface CollectionRelic {
  id: string;
  accessionCode: string;
  zoneCode: string;
  dateLabel: string;
  material: string;
  title: LocalizedText;
  shortCaption: LocalizedText;
  provenance: LocalizedText;
  dimensions: string;
  condition: string;
  filmTitle: string;
  filmDuration: string;
  /** Optional real media drop-in */
  photoUrl: string | null;
  videoUrl: string | null;
}

export const COLLECTION_RELICS: CollectionRelic[] = [
  {
    id: 'azad-hind-stamps',
    accessionCode: 'MOI-1944-014',
    zoneCode: 'Z5',
    dateLabel: 'APR 1944',
    material: 'Lithographed Archival Paper · Perforated Sheet',
    title: {
      EN: 'Azad Hind Provisional Stamps',
      MEI: 'ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯄ꯭ꯔꯣꯚꯤꯖꯅꯦꯜ ꯁ꯭ꯇꯦꯝꯞ',
      HI: 'आज़ाद हिंद अंतरिम डाक टिकट',
      JA: '自由インド仮政府 暫定切手',
    },
    shortCaption: {
      EN: 'Commemorative "Chalo Delhi" issue preserved from the Moirang field post office.',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯐꯤꯜ꯭ꯗ ꯄꯣꯁ꯭ꯠ ꯑꯣꯐꯤꯁꯇꯒꯤ ꯉꯥꯛꯇꯨꯅ ꯊꯝꯂꯕ "ꯆꯂꯣ ꯗꯦꯜꯍꯤ" ꯁ꯭ꯇꯦꯝꯞ꯫',
      HI: 'मोइरांग फ़ील्ड डाकघर से संरक्षित "चलो दिल्ली" स्मारक डाक टिकट।',
      JA: 'モイラン野戦郵便局に保存されていた「チャロ・デリー」記念切手。',
    },
    provenance: {
      EN: 'Issued under the Provisional Government of Azad Hind (Arzi Hukumat-e-Azad Hind) for circulation across liberated sectors of Manipur. Donated by the Moirang Heritage Preservation Committee in 1968 from private family trunks kept concealed during the 1944 monsoon.',
      MEI: '꯱꯹꯴꯴ ꯒꯤ ꯅꯣꯡꯖꯨ ꯃꯇꯝꯗꯥ ꯃꯣꯏꯔꯥꯡꯒꯤ ꯏꯃꯨꯡꯁꯤꯡꯅ ꯂꯣꯠꯇꯨꯅ ꯊꯝꯂꯝꯕ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯂꯩꯉꯥꯛꯀꯤ ꯁ꯭ꯇꯦꯝꯞꯁꯤꯡ꯫',
      HI: 'मणिपुर के मुक्त क्षेत्रों में प्रचलन हेतु अर्ज़ी हुकूमत-ए-आज़ाद हिंद द्वारा जारी। 1944 के मानसून में स्थानीय परिवारों द्वारा संभाल कर रखे गए ये टिकट 1968 में संग्रहालय को भेंट किए गए।',
      JA: 'マニプリの解放区で発行された自由インド仮政府の暫定切手。1944年のモンスーン期に地元の家族が保管し、1968年に寄贈された。',
    },
    dimensions: '11.4 cm × 8.2 cm (partial block)',
    condition: 'Archival · Encapsulated in UV-filtered sleeve',
    filmTitle: 'Letters from the Free Soil',
    filmDuration: '02:45',
    photoUrl: null,
    videoUrl: null,
  },
  {
    id: 'springing-tiger-badge',
    accessionCode: 'MOI-1944-027',
    zoneCode: 'Z5',
    dateLabel: '1943–1944',
    material: 'Cast Brass · Hand-Stamped Relief',
    title: {
      EN: 'Brass Springing Tiger Badge',
      MEI: 'ꯀꯣꯔꯤꯒꯤ ꯀꯩ ꯆꯣꯡꯕ ꯕꯦꯖ',
      HI: 'पीतल का छलांग लगाता बाघ बिल्ला',
      JA: '真鍮製・跳躍する虎の徽章',
    },
    shortCaption: {
      EN: 'Bahadur Group lapel emblem carried by advance scouts entering Moirang.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯗꯥ ꯆꯪꯂꯛꯈꯤꯕ ꯕꯍꯥꯗꯨꯔ ꯒ꯭ꯔꯨꯞꯀꯤ ꯂꯥꯟꯃꯤꯁꯤꯡꯅ ꯁꯤꯖꯤꯟꯅꯈꯤꯕ ꯕꯦꯖ꯫',
      HI: 'मोइरांग में प्रवेश करने वाले बहादुर ग्रुप के अग्रिम दस्ते का प्रतीक चिह्न।',
      JA: 'モイランへ進駐したバハドゥール隊の先遣隊員が着用した徽章。',
    },
    provenance: {
      EN: 'Recovered near the Kangla command grounds along the Bishnupur–Moirang road in 1947. The springing tiger motif symbolizes the Azad Hind Fauj’s resolve to march eastward into British-held Imphal and onward to Delhi.',
      MEI: '꯱꯹꯴꯷ ꯗꯥ ꯕꯤꯁ꯭ꯅꯨꯄꯨꯔ-ꯃꯣꯏꯔꯥꯡ ꯂꯝꯕꯤꯒꯤ ꯀꯪꯂꯥ ꯃꯐꯝꯗꯒꯤ ꯐꯪꯂꯕ ꯕꯦꯖ꯫',
      HI: '1947 में विष्णुपुर–मोइरांग मार्ग पर कांग्ला मुख्यालय परिसर के पास प्राप्त। छलांग लगाता बाघ आज़ाद हिंद फ़ौज के अदम्य साहस और दिल्ली चलो अभियान का प्रतीक है।',
      JA: '1947年にビシュヌプル〜モイラン道路沿いのカングラ司令部跡付近で発見。跳躍する虎は自由インド国民軍の象徴。',
    },
    dimensions: '4.6 cm × 3.8 cm · 18.4 g',
    condition: 'Intact patina · Pin clasp preserved',
    filmTitle: 'Emblems of the Bahadur Group',
    filmDuration: '03:10',
    photoUrl: null,
    videoUrl: null,
  },
  {
    id: 'malik-field-dispatch',
    accessionCode: 'MOI-1944-041',
    zoneCode: 'Z4',
    dateLabel: '14 APR 1944',
    material: 'Carbon-Copy Typewritten Foolscap',
    title: {
      EN: 'Col. Shaukat Ali Malik’s Field Dispatch',
      MEI: 'ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛꯀꯤ ꯂꯥꯟꯒꯤ ꯆꯤꯊꯤ',
      HI: 'कर्नल शौकत अली मलिक का युद्ध संदेश',
      JA: 'シャウカット・アリ・マリク大佐の戦場電報',
    },
    shortCaption: {
      EN: 'Operational entry recording the hoisting of the tricolour at Moirang Kangla.',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯀꯪꯂꯥꯗꯥ ꯐꯤꯔꯥꯜ ꯊꯥꯡꯒꯠꯈꯤꯕꯒꯤ ꯑꯣꯄꯔꯦꯁꯅꯦꯜ ꯔꯦꯀꯣꯔ꯭ꯗ꯫',
      HI: 'मोइरांग कांग्ला में तिरंगा फहराए जाने की आधिकारिक सैन्य प्रविष्टि।',
      JA: 'モイラン・カングラでの三色旗掲揚を記録した作戦日誌。',
    },
    provenance: {
      EN: 'Logbook dispatch confirming the establishment of the INA forward headquarters at Mairembam Koireng Singh’s residence in Moirang. Transferred to the museum archive by veteran records officers in 1972.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯗꯥ ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍꯒꯤ ꯌꯨꯝꯗꯥ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯍꯦꯗꯀ꯭ꯋꯥꯔꯇꯔ ꯂꯤꯡꯈꯠꯈꯤꯕꯒꯤ ꯔꯦꯀꯣꯔ꯭ꯗ꯫',
      HI: 'मोइरांग में मैरेम्बम कोइरेंग सिंह के निवास पर आईएनए के अग्रिम मुख्यालय की स्थापना की पुष्टि करने वाला संदेश। 1972 में वयोवृद्ध अधिकारियों द्वारा अभिलेखागार को सौंपा गया।',
      JA: 'マイレンバム・コイレン・シンの邸宅にINA前方司令部が設置されたことを確認する記録。1972年に博物館へ移管。',
    },
    dimensions: '33.0 cm × 21.0 cm',
    condition: 'Fragile edges · Acid-free mount',
    filmTitle: 'Five O’Clock at Moirang Kangla',
    filmDuration: '04:05',
    photoUrl: null,
    videoUrl: null,
  },
  {
    id: 'local-manipuri-roster',
    accessionCode: 'MOI-1944-058',
    zoneCode: 'Z2',
    dateLabel: 'APR–JUL 1944',
    material: 'Bound Ledger · Iron-Gall Ink on Rag Paper',
    title: {
      EN: 'Local Manipuri Volunteer Roster',
      MEI: 'ꯃꯅꯤꯄꯨꯔꯒꯤ ꯚꯣꯂꯦꯟꯇꯤꯌꯔ ꯃꯤꯡ ꯄꯔꯤꯡ',
      HI: 'स्थानीय मणिपुरी स्वयंसेवक नामावली',
      JA: 'マニプリ地元志願者名簿',
    },
    shortCaption: {
      EN: 'Hand-written register of scouts, nurses, and couriers from Moirang and Loktak.',
      MEI: 'ꯃꯣꯏꯔꯥꯡ ꯑꯃꯁꯨꯡ ꯂꯣꯛꯇꯥꯛꯀꯤ ꯁ꯭ꯀꯥꯎꯠ, ꯅꯔ꯭ꯁ ꯑꯃꯁꯨꯡ ꯃꯇꯦꯡ ꯄꯥꯡꯕꯁꯤꯡꯒꯤ ꯃꯤꯡ ꯄꯔꯤꯡ꯫',
      HI: 'मोइरांग और लोकटक के मार्गदर्शकों, नर्सों और संदेशवाहकों का हस्तलिखित रजिस्टर।',
      JA: 'モイランおよびロクタク周辺の案内人・看護師・伝令の手書き名簿。',
    },
    provenance: {
      EN: 'Maintained during the three-month Azad Hind civil administration in Moirang. Documents ration volunteers, guides familiar with the Loktak lake channels, and members of the Rani of Jhansi Regiment detachment.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯗꯥ ꯑꯥꯖꯥꯗ ꯍꯤꯟꯗ ꯂꯩꯉꯥꯛ ꯂꯩꯔꯤꯉꯩ ꯊꯥ ꯑꯍꯨꯝꯒꯤ ꯃꯅꯨꯡꯗꯥ ꯏꯔꯝꯕ ꯃꯤꯡ ꯄꯔꯤꯡ꯫',
      HI: 'मोइरांग में तीन माह के आज़ाद हिंद नागरिक प्रशासन के दौरान संधारित। इसमें लोकटक झील के रास्तों के जानकार मार्गदर्शकों तथा रानी झाँसी रेजिमेंट की स्थानीय सदस्यों के नाम दर्ज हैं।',
      JA: 'モイランでの3か月間の自由インド民政期に記録された名簿。ロクタク湖の案内人やラーニー・オブ・ジャーンシー連隊員も記載。',
    },
    dimensions: '28.5 cm × 19.5 cm · 44 folios',
    condition: 'Stabilized binding · Digitized',
    filmTitle: 'Names on the Riverbank',
    filmDuration: '03:32',
    photoUrl: null,
    videoUrl: null,
  },
];

export interface FreedomFighterRecord {
  id: string;
  name: string;
  role: string;
  note?: string;
}

/** Honoring the 17 documented Manipuri INA freedom fighters associated with Moirang */
export const MANIPURI_FIGHTERS: FreedomFighterRecord[] = [
  { id: '01', name: 'Mairembam Koireng Singh', role: 'Local Commander & Former CM' },
  { id: '02', name: 'M. Randhoni Devi', role: 'Rani of Jhansi Regiment', note: 'Highlighted' },
  { id: '03', name: 'O. Keina Devi', role: 'Rani of Jhansi Regiment', note: 'Highlighted' },
  { id: '04', name: 'L. Bira Singh', role: 'Intelligence & Courier' },
  { id: '05', name: 'H. Nilamani Singh', role: 'Moirang HQ Logistics' },
  { id: '06', name: 'K. Manikchand Singh', role: 'Field Operations' },
  { id: '07', name: 'M. Kala Singh', role: 'Loktak Guide Corps' },
  { id: '08', name: 'S. Tomba Singh', role: 'Supply & Transport' },
  { id: '09', name: 'L. Jugeshwor Singh', role: 'Radio & Dispatch' },
  { id: '10', name: 'K. Ibohal Singh', role: 'Reconnaissance' },
  { id: '11', name: 'T. Angou Singh', role: 'Civil Liaison' },
  { id: '12', name: 'N. Chaoba Singh', role: 'Guard Detachment' },
  { id: '13', name: 'P. Gulamjat Singh', role: 'Medical Aid' },
  { id: '14', name: 'M. Gokul Singh', role: 'Boat Transport · Loktak' },
  { id: '15', name: 'H. Ibungohal Singh', role: 'Archival Courier' },
  { id: '16', name: 'O. Manglem Singh', role: 'Field Volunteer' },
  { id: '17', name: 'W. Ibobi Singh', role: 'Moirang Sector Support' },
];
