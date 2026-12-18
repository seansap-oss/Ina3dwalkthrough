import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useMuseumStore } from '../store/useMuseumStore';

interface BookSpread {
  id: string;
  folioLeft: string;
  folioRight: string;
  dateStamp: string;
  title: { EN: string; MEI: string; HI: string; JA: string };
  leftBody: { EN: string; MEI: string; HI: string; JA: string };
  dispatchQuote: string;
  rightKind: 'tactical-map' | 'dispatch-ledger' | 'video-slot';
  filmTitle?: string;
  filmDuration?: string;
  videoUrl?: string | null;
}

const BOOK_SPREADS: BookSpread[] = [
  {
    id: 'spread-1',
    folioLeft: 'FOLIO 01',
    folioRight: 'FOLIO 02',
    dateStamp: '18 MAR – 14 APR 1944',
    title: {
      EN: 'Operation U-Go: Advance to Moirang',
      MEI: 'ꯑꯣꯄꯔꯦꯁꯟ ꯌꯨ-ꯒꯣ: ꯃꯣꯏꯔꯥꯡ ꯈꯣꯡꯆꯠ',
      HI: 'ऑपरेशन यू-गो: मोइरांग की ओर अभियान',
      JA: 'ウ号作戦：モイランへの進軍',
    },
    leftBody: {
      EN: 'Moving from Rangoon through the Chin Hills along the Tiddim corridor, the Bahadur Group of the Indian National Army crossed into Manipur and reached the plains of Moirang beside Loktak Lake.',
      MEI: 'ꯔꯦꯡꯒꯨꯟꯗꯒꯤ ꯇꯤꯗꯤꯝ ꯂꯝꯕꯤ ꯐꯥꯎꯗꯨꯅ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯕꯍꯥꯗꯨꯔ ꯒ꯭ꯔꯨꯞꯅ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯃꯣꯏꯔꯥꯡ ꯇꯝꯄꯥꯛꯇꯥ ꯌꯧꯔꯛꯈꯤ꯫',
      HI: 'रंगून से चिन पहाड़ियों और टिड्डिम मार्ग से आगे बढ़ते हुए आज़ाद हिंद फ़ौज के बहादुर ग्रुप ने मणिपुर में प्रवेश किया और लोकटक झील के तट पर स्थित मोइरांग के मैदानों तक पहुँचा।',
      JA: 'ラングーンからチン丘陵・ティディム街道を越えて進軍したINAバハドゥール隊はマニプリに入り、ロクタク湖畔のモイラン平原に到達した。',
    },
    dispatchQuote:
      '“14 April 1944, 17:00 hrs — Tricolour hoisted over the Moirang Kangla headquarters. Local volunteers securing the perimeter.”',
    rightKind: 'tactical-map',
  },
  {
    id: 'spread-2',
    folioLeft: 'FOLIO 03',
    folioRight: 'FOLIO 04',
    dateStamp: '14 APR 1944',
    title: {
      EN: 'Col. Shaukat Ali Malik’s Field Dispatch',
      MEI: 'ꯀꯔꯅꯦꯜ ꯁꯧꯀꯠ ꯑꯂꯤ ꯃꯂꯤꯛꯀꯤ ꯂꯥꯟꯒꯤ ꯆꯤꯊꯤ',
      HI: 'कर्नल शौकत अली मलिक का युद्ध संदेश',
      JA: 'シャウカット・アリ・マリク大佐の戦場電報',
    },
    leftBody: {
      EN: 'Mairembam Koireng Singh placed his Moirang residence at the disposal of the INA as the forward command headquarters. Ration depots, field post stamps (MOI-1944-014), and courier channels across Loktak were immediately established.',
      MEI: 'ꯃꯩꯔꯦꯝꯕꯝ ꯀꯣꯏꯔꯦꯡ ꯁꯤꯡꯍꯒꯤ ꯌꯨꯝꯗꯥ ꯑꯥꯏ ꯑꯦꯟ ꯑꯦ ꯒꯤ ꯍꯦꯗꯀ꯭ꯋꯥꯔꯇꯔ ꯂꯤꯡꯈꯠꯇꯨꯅ ꯆꯥꯛ-ꯊꯨꯝ ꯑꯃꯁꯨꯡ ꯆꯤꯊꯤ-ꯄꯥꯎꯒꯤ ꯊꯧꯔꯥꯡ ꯇꯧꯈꯤ꯫',
      HI: 'मैरेम्बम कोइरेंग सिंह ने अपना निवास आईएनए के अग्रिम मुख्यालय के रूप में समर्पित किया। राशन डिपो, अंतरिम डाक टिकट (MOI-1944-014) और लोकटक के पार संदेशवाहक मार्ग तुरंत स्थापित किए गए।',
      JA: 'コイレン・シンは自宅をINA前方司令部として提供し、糧食倉庫、暫定切手（MOI-1944-014）、ロクタク湖の連絡網が整えられた。',
    },
    dispatchQuote:
      '“Provisional Government authority established in Moirang sector. Civilian cooperation exemplary.” — Ref. MOI-1944-041',
    rightKind: 'dispatch-ledger',
  },
  {
    id: 'spread-3',
    folioLeft: 'FOLIO 05',
    folioRight: 'FOLIO 06',
    dateStamp: 'APR – JUL 1944',
    title: {
      EN: 'Voices from the First Free Soil',
      MEI: 'ꯑꯍꯥꯟꯕ ꯅꯤꯡꯇꯝꯕ ꯂꯩꯄꯥꯛꯀꯤ ꯋꯥꯔꯤ',
      HI: 'प्रथम मुक्त भूमि के स्वर',
      JA: '最初の自由の地からの声',
    },
    leftBody: {
      EN: 'Oral testimonies preserved from Moirang families and the 17 Manipuri INA freedom fighters — including M. Randhoni Devi and O. Keina Devi of the Rani of Jhansi Regiment — anchor this final chapter of the lobby projection folio.',
      MEI: 'ꯃꯣꯏꯔꯥꯡꯒꯤ ꯏꯃꯨꯡꯁꯤꯡ ꯑꯃꯁꯨꯡ ꯃꯅꯤꯄꯨꯔꯒꯤ ꯂꯥꯟꯃꯤ ꯱꯷ ꯒꯤ ꯋꯥꯔꯤꯁꯤꯡ ꯂꯥꯏꯔꯤꯛ ꯑꯁꯤꯗꯥ ꯉꯥꯛꯇꯨꯅ ꯊꯝꯂꯤ꯫',
      HI: 'मोइरांग के परिवारों और 17 मणिपुरी आईएनए सेनानियों — जिनमें रानी झाँसी रेजिमेंट की एम. रंधोनी देवी और ओ. केइना देवी शामिल हैं — के संस्मरण इस अध्याय में संरक्षित हैं।',
      JA: 'モイランの家族や17名のマニプリ出身INA闘士（ランドニ・デヴィ、ケイナ・デヴィを含む）の証言が本章に収められている。',
    },
    dispatchQuote:
      '“We hid the badges and the stamps beneath the hearth until the morning of freedom.”',
    rightKind: 'video-slot',
    filmTitle: 'Five O’Clock at Moirang Kangla',
    filmDuration: '04:05',
    videoUrl: null,
  },
];

export function BookPage() {
  const navigate = useNavigate();
  const language = useMuseumStore((s) => s.language);

  const [spreadIndex, setSpreadIndex] = useState(0);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);
  const [isFlipping, setIsFlipping] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const spread = BOOK_SPREADS[spreadIndex];

  const turnPage = (dir: 'next' | 'prev') => {
    if (isFlipping) return;
    if (dir === 'next' && spreadIndex >= BOOK_SPREADS.length - 1) return;
    if (dir === 'prev' && spreadIndex <= 0) return;

    setFlipDirection(dir);
    setIsFlipping(true);
    window.setTimeout(() => {
      setSpreadIndex((prev) => (dir === 'next' ? prev + 1 : prev - 1));
    }, 260);
    window.setTimeout(() => {
      setIsFlipping(false);
      setFlipDirection(null);
    }, 560);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') turnPage('next');
      else if (e.key === 'ArrowLeft') turnPage('prev');
      else if (e.key === 'Escape') navigate('/');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -45) turnPage('next');
    else if (dx > 45) turnPage('prev');
  };

  return (
    <div
      className="fixed inset-0 bg-[#000000] text-[#EDEAE1] flex flex-col items-center justify-center p-4 sm:p-8 overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Subtle overhead projection datum */}
      <div className="fixed top-5 left-6 right-6 flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.2em] text-[#EDEAE1]/40 pointer-events-none">
        <span>Zone Z1 · Overhead Projection Folio</span>
        <span>
          Spread {spreadIndex + 1} / {BOOK_SPREADS.length} · ESC Home
        </span>
      </div>

      {/* 3D Perspective Book Container */}
      <div
        className="w-full max-w-5xl aspect-[16/10] relative"
        style={{ perspective: '1800px' }}
      >
        <div
          className="w-full h-full grid grid-cols-1 md:grid-cols-2 bg-[#EDEAE1] text-[#0A0A09] border border-[#EDEAE1]/30 relative shadow-2xl transition-transform duration-500"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {/* Animated 3D flipping page leaf */}
          {isFlipping && (
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 bottom-0 w-1/2 bg-[#E3DFD4] border-[#0A0A09]/30 z-20 pointer-events-none"
              style={{
                left: flipDirection === 'next' ? '50%' : '0%',
                transformOrigin: flipDirection === 'next' ? 'left center' : 'right center',
                borderLeftWidth: flipDirection === 'next' ? 1 : 0,
                borderRightWidth: flipDirection === 'prev' ? 1 : 0,
                transform:
                  flipDirection === 'next'
                    ? 'rotateY(-165deg)'
                    : 'rotateY(165deg)',
                transition: 'transform 520ms cubic-bezier(0.45, 0.05, 0.25, 1)',
                boxShadow: '0 20px 50px rgba(0,0,0,0.45)',
              }}
            />
          )}

          {/* Left page */}
          <div className="p-6 sm:p-10 md:p-12 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#0A0A09]/25 relative">
            {/* Subtle spine gutter shadow */}
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 right-0 bottom-0 w-8 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to left, rgba(10,10,9,0.12), rgba(10,10,9,0))',
              }}
            />

            <div>
              <div className="flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.18em] text-[#4A4944] mb-6">
                <span>{spread.folioLeft}</span>
                <span>{spread.dateStamp}</span>
              </div>
              <h1 className="font-editorial text-2xl sm:text-3xl md:text-4xl font-normal leading-[1.12] tracking-tight mb-5">
                {spread.title[language]}
              </h1>
              <p className="font-ui text-sm sm:text-[15px] leading-relaxed text-[#262522]">
                {spread.leftBody[language]}
              </p>
            </div>

            <blockquote className="mt-6 pt-4 border-t border-[#0A0A09]/30 font-editorial italic text-sm sm:text-base leading-snug text-[#4A4944]">
              {spread.dispatchQuote}
            </blockquote>
          </div>

          {/* Right page */}
          <div className="p-6 sm:p-10 md:p-12 flex flex-col justify-between relative">
            <div
              aria-hidden="true"
              className="hidden md:block absolute top-0 left-0 bottom-0 w-8 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to right, rgba(10,10,9,0.1), rgba(10,10,9,0))',
              }}
            />

            <div className="flex items-center justify-between font-archival text-[10px] uppercase tracking-[0.18em] text-[#4A4944] mb-4">
              <span>{spread.folioRight}</span>
              <span>MOIRANG ARCHIVE</span>
            </div>

            {spread.rightKind === 'tactical-map' && (
              <div className="flex-1 flex flex-col justify-center">
                <div className="border border-[#0A0A09] bg-[#E3DFD4] p-4 aspect-[4/3] relative">
                  <svg viewBox="0 0 420 300" className="w-full h-full">
                    {/* Topographic contour lines */}
                    <g fill="none" stroke="#0A0A09" strokeOpacity="0.14" strokeWidth="1">
                      <path d="M0,210 Q110,165 210,185 T420,145" />
                      <path d="M0,245 Q130,205 240,225 T420,185" />
                      <path d="M0,120 Q120,90 250,110 T420,75" />
                    </g>
                    {/* Animated 1944 advance vector */}
                    <path
                      d="M52,250 C120,215 160,155 218,132 C275,110 310,92 346,74"
                      fill="none"
                      stroke="#8B1A1A"
                      strokeWidth="3"
                      strokeDasharray="8 6"
                    >
                      <animate
                        attributeName="stroke-dashoffset"
                        from="28"
                        to="0"
                        dur="1.6s"
                        repeatCount="indefinite"
                      />
                    </path>
                    {/* Sector nodes */}
                    {[
                      { x: 52, y: 250, label: 'RANGOON' },
                      { x: 162, y: 162, label: 'TIDDIM' },
                      { x: 256, y: 118, label: 'BISHNUPUR' },
                      { x: 346, y: 74, label: 'MOIRANG · 14 APR' },
                    ].map((pt, i) => (
                      <g key={i}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={i === 3 ? 7 : 5}
                          fill={i === 3 ? '#8B1A1A' : '#0A0A09'}
                        />
                        {i === 3 && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="12"
                            fill="none"
                            stroke="#8B1A1A"
                            strokeWidth="1.5"
                          >
                            <animate
                              attributeName="r"
                              values="8;20;8"
                              dur="2.2s"
                              repeatCount="indefinite"
                            />
                            <animate
                              attributeName="opacity"
                              values="0.9;0.1;0.9"
                              dur="2.2s"
                              repeatCount="indefinite"
                            />
                          </circle>
                        )}
                        <text
                          x={pt.x - (i === 3 ? 88 : 22)}
                          y={pt.y - 12}
                          fill="#0A0A09"
                          fontSize="10"
                          fontFamily="Courier Prime, monospace"
                          fontWeight={i === 3 ? '700' : '400'}
                        >
                          {pt.label}
                        </text>
                      </g>
                    ))}
                  </svg>
                </div>
                <div className="font-archival text-[10px] uppercase tracking-[0.14em] text-[#4A4944] mt-3">
                  Fig. 01 — Animated 1944 Operation U-Go Sector Corridor
                </div>
              </div>
            )}

            {spread.rightKind === 'dispatch-ledger' && (
              <div className="flex-1 border border-[#0A0A09] p-5 bg-[#E3DFD4] flex flex-col justify-between font-archival text-xs">
                <div className="space-y-3">
                  <div className="flex justify-between border-b border-[#0A0A09]/30 pb-2">
                    <span className="font-bold">DISPATCH LOG</span>
                    <span>MOI-1944-041</span>
                  </div>
                  <div className="leading-relaxed">
                    <div>DATE: 14 APRIL 1944 · 17:00 IST</div>
                    <div>UNIT: BAHADUR GROUP / AZAD HIND FAUJ</div>
                    <div>SITE: MOIRANG KANGLA, MANIPUR</div>
                  </div>
                  <div className="pt-2 border-t border-[#0A0A09]/20 space-y-1.5 text-[11px] text-[#4A4944]">
                    <div>01. Tricolour raised over forward HQ.</div>
                    <div>02. Local liaison: M. Koireng Singh.</div>
                    <div>03. Provisional stamps MOI-1944-014 issued.</div>
                    <div>04. Loktak boat couriers placed on standby.</div>
                  </div>
                </div>
                <div className="text-[10px] uppercase tracking-[0.14em] pt-3 border-t border-[#0A0A09]/30">
                  Signed · Col. Shaukat Ali Malik
                </div>
              </div>
            )}

            {spread.rightKind === 'video-slot' && (
              <div className="flex-1 flex flex-col justify-center">
                <div className="aspect-video border border-[#0A0A09] bg-[#000000] text-[#EDEAE1] flex flex-col items-center justify-center p-6 text-center">
                  {spread.videoUrl ? (
                    <video src={spread.videoUrl} controls className="w-full h-full object-contain" />
                  ) : (
                    <>
                      <Play className="w-9 h-9 mb-3 opacity-70" />
                      <div className="font-archival text-[11px] uppercase tracking-[0.16em]">
                        {spread.filmTitle}
                      </div>
                      <div className="font-archival text-[10px] opacity-55 mt-1">
                        Embedded Video Slot · {spread.filmDuration}
                      </div>
                    </>
                  )}
                </div>
                <div className="font-archival text-[10px] uppercase tracking-[0.14em] text-[#4A4944] mt-3">
                  Drop-in documentary loop via videoUrl in BookPage.tsx
                </div>
              </div>
            )}

            {/* Discrete page turn controls */}
            <div className="mt-5 flex items-center justify-between">
              <button
                type="button"
                onClick={() => turnPage('prev')}
                disabled={spreadIndex === 0}
                className="inline-flex items-center gap-1 font-archival text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-[#0A0A09] disabled:opacity-25 hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors cursor-pointer disabled:cursor-default"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Prev
              </button>
              <button
                type="button"
                onClick={() => turnPage('next')}
                disabled={spreadIndex === BOOK_SPREADS.length - 1}
                className="inline-flex items-center gap-1 font-archival text-[11px] uppercase tracking-[0.14em] px-2.5 py-1 border border-[#0A0A09] disabled:opacity-25 hover:bg-[#0A0A09] hover:text-[#EDEAE1] transition-colors cursor-pointer disabled:cursor-default"
              >
                Next
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Minimal bottom hint */}
      <div className="fixed bottom-5 font-archival text-[10px] uppercase tracking-[0.18em] text-[#EDEAE1]/40">
        Click Prev / Next, Swipe, or Use Arrow Keys · ESC to Return
      </div>
    </div>
  );
}
