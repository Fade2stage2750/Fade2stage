// The desert film set behind the hero and the sign-up page. It's drawn here, so it always shows.
// To use a real photo, save it as public/site/hero.jpg: next.config.mjs notices it on the next build and lays it over the drawing.
type P = { x: number; y: number; s?: number; top?: string; legs?: string; children?: React.ReactNode };

/** A crew member seen from behind or the side, 200 units tall with their feet at (x, y). Children are the arms and props. */
const Person = ({ x, y, s = 1, top = '#26211f', legs = '#1d1918', children }: P) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-19-98 -23-6h17L-1-74 7-6h17L19-98Z" fill={legs} />
    <path d="M-25-8h20v8h-20ZM5-8h22v8H5Z" fill="#120f0e" />
    <path d="M-9-160C-24-157-29-148-29-132L-24-92H24L29-132C29-148 24-157 9-160Z" fill={top} />
    <path d="M9-160C24-157 29-148 29-132L24-92H18C22-120 22-142 9-160Z" fill="#f2a45c" opacity=".35" />
    <path d="M-6-170h12v14H-6Z" fill="#8a5a42" /><circle cy="-182" r="15" fill="#8a5a42" /><path d="M-16-182a16 16.500 0 0 1 32 0l-3-1C6-188-6-188-13-183Z" fill="#171312" />
    {children}
  </g>
);

const Shrub = ({ x, y, s = 1, c = '#5b4a35' }: { x: number; y: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 0C-10-6-22-6-28-16-18-14-14-14-10-10-16-20-18-26-14-34-9-26-6-22-4-14-4-24-2-34 5-40 6-30 6-22 5-14 10-22 16-26 24-26 20-18 16-12 11-8 18-10 24-10 32-6 22 0 12 2 0 0Z" fill={c} />
);
const Joshua = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="none" stroke="#4d3f36" strokeWidth="7" strokeLinecap="round">
    <path d="M0 0V-46M0-30C-14-34-20-44-20-58M0-42C10-48 16-56 16-72M0-46C-4-58-4-66-6-78" />
    <g strokeWidth="2.500">{[[-20, -58], [16, -72], [-6, -78]].map(([a, b]) => [-60, -30, 0, 30, 60].map((r) => <path key={`${a}${r}`} d={`M${a} ${b}l0-17`} transform={`rotate(${r} ${a} ${b})`} />))}</g>
  </g>
);

function Drawing() {
  return (
    <svg viewBox="0 0 1000 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="hs-sky" x2="0" y2="1"><stop stopColor="#64799a" /><stop offset=".42" stopColor="#a9a4ae" /><stop offset=".74" stopColor="#eab98f" /><stop offset="1" stopColor="#f8c98c" /></linearGradient>
        <linearGradient id="hs-dirt" x2="0" y2="1"><stop stopColor="#b98863" /><stop offset=".35" stopColor="#8d6246" /><stop offset="1" stopColor="#46302a" /></linearGradient>
        <linearGradient id="hs-far" x2="0" y2="1"><stop stopColor="#8d7f95" /><stop offset="1" stopColor="#b99a98" /></linearGradient>
        <linearGradient id="hs-near" x2="0" y2="1"><stop stopColor="#6b5966" /><stop offset="1" stopColor="#927168" /></linearGradient>
        <radialGradient id="hs-sun"><stop stopColor="#ffe3ae" stopOpacity=".95" /><stop offset="1" stopColor="#ffd08a" stopOpacity="0" /></radialGradient>
        <radialGradient id="hs-glow"><stop stopColor="#fff3d8" stopOpacity=".85" /><stop offset="1" stopColor="#ffe2ad" stopOpacity="0" /></radialGradient>
        <radialGradient id="hs-box"><stop stopColor="#fffdf5" /><stop offset="1" stopColor="#fbdfae" /></radialGradient>
        <linearGradient id="hs-arm" x2="0" y2="1"><stop stopColor="#4c4745" /><stop offset="1" stopColor="#1b1817" /></linearGradient>
      </defs>
      <rect width="1000" height="900" fill="url(#hs-sky)" />
      <g fill="#fbe3cb" opacity=".5"><path d="M40 250C150 236 230 246 330 238 250 254 140 262 40 250ZM610 196C720 182 840 190 960 178 850 202 720 210 610 196ZM420 316C540 302 650 312 770 304 660 322 540 330 420 316Z" /></g>
      <circle cx="660" cy="452" r="330" fill="url(#hs-sun)" />
      <path d="M0 440 62 404 110 418 170 372 236 412 300 384 352 408 430 362 486 400 548 378 610 410 690 356 748 394 806 372 872 408 930 380 1000 412V520H0Z" fill="url(#hs-far)" />
      <path d="M0 474 80 448 150 466 226 434 318 472 400 452 498 478 590 450 676 474 770 440 846 466 922 446 1000 470V540H0Z" fill="url(#hs-near)" />
      <path d="M0 512C200 496 420 506 620 500 780 496 900 506 1000 502V900H0Z" fill="url(#hs-dirt)" />
      <path d="M0 560C220 536 520 552 1000 530V544C640 560 300 556 0 580ZM0 690C300 650 640 676 1000 640V664C640 700 300 690 0 730Z" fill="#fbd3a0" opacity=".13" />
      <g opacity=".75"><Joshua x={742} y={522} s={.8} /><Joshua x={470} y={518} s={.55} /><Joshua x={28} y={536} s={1} /></g>
      {[[90, 548, .7], [262, 534, .6], [436, 542, .6], [690, 540, .7], [948, 560, .9], [520, 604, .8], [300, 640, 1], [664, 640, .9], [900, 700, 1.200]].map(([x, y, s]) => <Shrub key={`${x}`} x={x} y={y} s={s} />)}

      {/* Lights */}
      <circle cx="330" cy="396" r="170" fill="url(#hs-glow)" opacity=".7" /><circle cx="822" cy="376" r="180" fill="url(#hs-glow)" opacity=".7" />
      <g stroke="#1d1918" strokeWidth="6" fill="none" strokeLinecap="round"><path d="M324 470V642M324 574 284 648M324 574 364 648M826 458V652M826 580 784 658M826 580 868 658" /></g>
      <path d="M268 306 396 322 386 478 264 462Z" fill="url(#hs-box)" stroke="#231e1c" strokeWidth="7" strokeLinejoin="round" />
      <path d="M764 300 890 284 900 446 770 456Z" fill="url(#hs-box)" stroke="#231e1c" strokeWidth="7" strokeLinejoin="round" />

      {/* Actors in the light */}
      <Person x={566} y={634} s={.8} top="#7b5a3c" legs="#4b3a2e"><path d="M26-146C40-130 44-116 58-114" stroke="#6c4e34" strokeWidth="13" fill="none" strokeLinecap="round" /></Person>
      <g transform="translate(652 636) scale(.76)"><path d="M-9-160C-26-156-28-146-27-130L-20-98-32-22H32L20-98 27-130C28-146 26-156 9-160Z" fill="#d9b48c" /><path d="M-14-22h10v20h-10ZM6-22h10v20H6Z" fill="#8a5a42" /><path d="M-6-170H6v14H-6Z" fill="#9c6a4e" /><circle cy="-182" r="14" fill="#9c6a4e" /><path d="M-15-176C-19-206 19-206 16-170 20-160 18-150 14-146 10-160 14-184 2-190-8-190-12-184-15-176Z" fill="#3a2620" /><path d="M-26-146C-38-128-42-118-54-120" stroke="#caa37a" strokeWidth="12" fill="none" strokeLinecap="round" /></g>

      {/* Camera crane */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M178 470V640M178 548 108 690M178 548 250 690M178 590 176 700M128 652H232" stroke="#1b1817" strokeWidth="11" fill="none" />
        <path d="M54 556 60 520 178 430 520 196 548 214 540 238 196 474 74 560Z" fill="url(#hs-arm)" />
        {[[232, 424], [280, 391], [328, 358], [376, 325], [424, 292], [472, 259]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="10" fill="#a9a4ae" stroke="#5d5755" strokeWidth="2" />)}
        <path d="M58 526 178 386 524 194M178 386V470" stroke="#231f1d" strokeWidth="4" fill="none" />
        <path d="M196 440 520 214" stroke="#8b8380" strokeWidth="2" opacity=".6" />
        <rect x="34" y="512" width="50" height="62" rx="6" fill="#1b1817" /><path d="M42 532H76M42 550H76" stroke="#5d5755" strokeWidth="3" />
        <path d="M534 214C580 208 606 232 600 280M600 280H560M560 280V304M600 280V322" stroke="#211d1b" strokeWidth="13" fill="none" />
        <rect x="528" y="298" width="72" height="42" rx="6" fill="#1b1817" /><path d="M528 306 498 298V340L528 332Z" fill="#2b2624" /><rect x="556" y="282" width="38" height="18" rx="4" fill="#2b2624" /><circle cx="590" cy="310" r="3" fill="#ff5a48" /><path d="M498 300V338" stroke="#a8c7e0" strokeWidth="3" />
      </g>
      <Person x={104} y={716} s={.98}><path d="M24-146C40-160 32-184 40-204" stroke="#26211f" strokeWidth="14" fill="none" strokeLinecap="round" /></Person>

      {/* Director's chair */}
      <g stroke="#a87445" strokeWidth="9" fill="none" strokeLinecap="round"><path d="M652 628V738M738 628V738M656 738 734 820M734 738 656 820M650 696H662M728 696H742M644 822H668M722 822H746" /></g>
      <path d="M646 624H744V662H646ZM650 732H740V748H650Z" fill="#1b1817" /><path d="M646 624H744V630H646Z" fill="#f2a45c" opacity=".4" />

      {/* Camera operator */}
      <g strokeLinecap="round" strokeLinejoin="round">
        <path d="M500 594V690M500 640 430 852M500 640 574 852M500 640 506 862M452 790H552" stroke="#141110" strokeWidth="12" fill="none" />
        <rect x="444" y="502" width="112" height="72" rx="8" fill="#191615" /><rect x="462" y="474" width="66" height="26" rx="5" fill="#2b2624" /><path d="M556 512 606 498V582L556 566Z" fill="#231f1d" /><path d="M606 500V580" stroke="#9fbfd8" strokeWidth="4" /><rect x="420" y="518" width="26" height="44" rx="4" fill="#2b2624" /><path d="M470 474V452H520" stroke="#191615" strokeWidth="7" fill="none" />
        <rect x="498" y="430" width="50" height="34" rx="4" fill="#191615" /><rect x="503" y="435" width="40" height="24" fill="#d99a66" /><path d="M503 451 516 443 528 450 543 442V459H503Z" fill="#5e4a4a" /><rect x="466" y="576" width="68" height="18" rx="4" fill="#2b2624" /><circle cx="456" cy="514" r="3" fill="#ff5a48" />
      </g>
      <Person x={394} y={866} s={1.900} top="#1f1b1a" legs="#4a3d31">
        <path d="M22-146C32-128 36-124 40-138" stroke="#1f1b1a" strokeWidth="15" fill="none" strokeLinecap="round" /><path d="M36-134 44-150" stroke="#8a5a42" strokeWidth="10" strokeLinecap="round" />
        <path d="M-15-190C-14-206 14-206 15-190" stroke="#0f0d0c" strokeWidth="4" fill="none" /><rect x="-19" y="-190" width="9" height="16" rx="4" fill="#0f0d0c" /><rect x="8" y="-100" width="12" height="20" rx="2" fill="#0f0d0c" /><path d="M-24-98H24V-91H-24Z" fill="#14100f" />
      </Person>

      {/* Monitor, with the shot on it */}
      <path d="M838 660V884M838 800 786 886M838 800 892 886" stroke="#1b1817" strokeWidth="10" fill="none" strokeLinecap="round" />
      <path d="M764 536H918V664H764Z" fill="#161312" stroke="#2f2a28" strokeWidth="4" strokeLinejoin="round" /><rect x="776" y="548" width="130" height="92" fill="url(#hs-sky)" /><path d="M776 612 806 596 836 608 872 592 906 606V640H776Z" fill="#80594a" />
      <path d="M822 640V612a7 7 0 1 1 10 0V640ZM850 640V614a7 7 0 1 1 10 0V640Z" fill="#2b2220" /><path d="M784 556H796M784 556V566M898 556H886M898 556V566" stroke="#fff" strokeWidth="2" fill="none" opacity=".8" /><circle cx="846" cy="652" r="3" fill="#ff5a48" />

      {/* First AD with a clipboard */}
      <Person x={972} y={960} s={2.300} top="#201c1b" legs="#5d4a37">
        <path d="M-24-140C-40-122-42-112-30-104" stroke="#201c1b" strokeWidth="16" fill="none" strokeLinecap="round" /><path d="M-62-122-26-132-20-98-56-88Z" fill="#6b4a30" /><path d="M-58-120-28-128-24-101-53-93Z" fill="#f7f1e6" /><path d="M-52-114-34-119M-51-108-33-113M-49-102-36-106" stroke="#9a9087" strokeWidth="2" /><path d="M-36-100-26-106" stroke="#8a5a42" strokeWidth="9" strokeLinecap="round" />
      </Person>
      <rect width="1000" height="900" fill="#f0a35e" opacity=".07" />
    </svg>
  );
}

export default function HeroScene() {
  return (
    <div className="scene" aria-hidden="true">
      <Drawing />
      {/* A photo is optional, so it sits on top as a background: if it ever fails to load, the drawing is still there. */}
      {process.env.NEXT_PUBLIC_HERO_PHOTO && <div style={{ position: 'absolute', inset: 0, background: 'url(/site/hero.jpg) center/cover' }} />}
    </div>
  );
}

export const LocationBadge = () => <span className="glass">Production: Desert Bloom — Nye County, NV</span>;
