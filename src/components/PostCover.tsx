// The picture for each blog post. They're drawn here, in the same desert dusk as the home page.
// To use a real photo instead, save it as public/site/blog/<post address>.jpg and rebuild.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { Post } from '@/lib/posts';

const Defs = ({ id }: { id: string }) => (
  <defs>
    <linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="#5d7092" /><stop offset=".5" stopColor="#b3a3ab" /><stop offset="1" stopColor="#f8c48a" /></linearGradient>
    <linearGradient id={`${id}-night`} x2="0" y2="1"><stop stopColor="#262a45" /><stop offset=".6" stopColor="#6a4f6e" /><stop offset="1" stopColor="#d98b66" /></linearGradient>
    <linearGradient id={`${id}-far`} x2="0" y2="1"><stop stopColor="#85768f" /><stop offset="1" stopColor="#b99a98" /></linearGradient>
    <linearGradient id={`${id}-dirt`} x2="0" y2="1"><stop stopColor="#bd8b64" /><stop offset="1" stopColor="#5a3d33" /></linearGradient>
    <linearGradient id={`${id}-wood`} x2="0" y2="1"><stop stopColor="#a9704a" /><stop offset="1" stopColor="#603a2a" /></linearGradient>
    <linearGradient id={`${id}-black`} x2="1" y2="1"><stop stopColor="#4b4643" /><stop offset="1" stopColor="#1c1917" /></linearGradient>
    <linearGradient id={`${id}-gold`}><stop stopColor="#d18a12" /><stop offset=".4" stopColor="#ffd37a" /><stop offset="1" stopColor="#b87408" /></linearGradient>
    <linearGradient id={`${id}-paper`} x2="0" y2="1"><stop stopColor="#fffdf7" /><stop offset="1" stopColor="#e9dfcf" /></linearGradient>
    <radialGradient id={`${id}-sun`}><stop stopColor="#fff0c8" /><stop offset=".18" stopColor="#ffdf9f" stopOpacity=".9" /><stop offset="1" stopColor="#ffc77a" stopOpacity="0" /></radialGradient>
  </defs>
);
const Hills = ({ id, y = 0 }: { id: string; y?: number }) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M0 440 90 392 170 414 280 340 390 408 480 372 590 420 700 332 800 396 900 360 1010 414 1110 366 1200 400V620H0Z" fill={`url(#${id}-far)`} />
    <path d="M0 496 130 452 260 486 400 436 540 492 680 456 820 498 960 440 1080 482 1200 452V640H0Z" fill="#74606a" />
  </g>
);
const Coins = ({ id, x, y, n }: { id: string; x: number; y: number; n: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx="14" cy="12" rx="84" ry="22" fill="#2a1a14" opacity=".35" />
    {Array.from({ length: n }, (_, i) => <g key={i} transform={`translate(${(i * 7) % 5 - 2} ${-i * 19})`}><path d="M-66 0V-14H66V0A66 18 0 0 1-66 0Z" fill={`url(#${id}-gold)`} /><path d="M-66 0A66 18 0 0 0 66 0" fill="none" stroke="#8f5a08" strokeWidth="2" opacity=".6" /><ellipse cy="-14" rx="66" ry="18" fill="#f6bd55" stroke="#c98411" strokeWidth="2" /></g>)}
    <ellipse cy={-14 - (n - 1) * 19} cx={((n - 1) * 7) % 5 - 2} rx="46" ry="11" fill="none" stroke="#c98411" strokeWidth="3" />
  </g>
);

/** A clapperboard and coins on a desk, with the desert through the window. */
const Credit = ({ id }: { id: string }) => (
  <>
    <rect width="1200" height="800" fill={`url(#${id}-sky)`} /><circle cx="820" cy="400" r="380" fill={`url(#${id}-sun)`} /><Hills id={id} y={20} />
    <path d="M0 560H1200V640H0Z" fill="#a97a5b" />
    <path d="M0 0H1200V34H0ZM0 0H34V620H0ZM1166 0H1200V620H1166ZM584 0H610V620H584Z" fill="#33261f" /><path d="M34 34H584V42H34ZM610 34H1166V42H610Z" fill="#000" opacity=".25" />
    <path d="M0 596H1200V800H0Z" fill={`url(#${id}-wood)`} /><path d="M0 596H1200V606H0Z" fill="#d9a374" /><path d="M0 660C300 648 700 676 1200 654M0 724C420 744 800 706 1200 730" stroke="#4e2e20" strokeWidth="3" opacity=".35" fill="none" />
    <path d="M250 712 760 700 860 742 300 762Z" fill="#2a1a14" opacity=".4" />
    <g transform="rotate(-5 500 520)">
      <rect x="276" y="348" width="470" height="366" rx="12" fill={`url(#${id}-black)`} /><path d="M288 360H734" stroke="#fff" opacity=".15" strokeWidth="3" />
      <g stroke="#e9e2d6" strokeWidth="4" opacity=".85" fill="none"><path d="M300 456H722M300 548H722M440 456V548M582 456V548M300 640H722" /></g>
      <g fill="#e9e2d6" opacity=".75"><rect x="304" y="402" width="190" height="16" rx="8" /><rect x="304" y="428" width="110" height="10" rx="5" opacity=".6" /><rect x="318" y="478" width="60" height="44" rx="8" /><rect x="458" y="478" width="76" height="44" rx="8" /><rect x="602" y="478" width="66" height="44" rx="8" /><rect x="304" y="576" width="240" height="14" rx="7" /><rect x="304" y="604" width="160" height="10" rx="5" opacity=".6" /><rect x="304" y="664" width="130" height="14" rx="7" /></g>
      <clipPath id={`${id}-bar`}><path d="M276 296H746V350H276Z" /></clipPath><g clipPath={`url(#${id}-bar)`}><path d="M276 296H746V350H276Z" fill="#fffaf0" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${262 + i * 92} 350 ${302 + i * 92} 296H${348 + i * 92}L${308 + i * 92} 350Z`} fill="#1c1917" />)}</g>
      <g transform="rotate(-15 288 292)"><clipPath id={`${id}-arm`}><path d="M276 236H746V290H276Z" /></clipPath><g clipPath={`url(#${id}-arm)`}><path d="M276 236H746V290H276Z" fill="#fffaf0" />{[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${302 + i * 92} 290 ${262 + i * 92} 236H${308 + i * 92}L${348 + i * 92} 290Z`} fill="#1c1917" />)}</g></g>
      <circle cx="294" cy="294" r="9" fill="#d18a12" />
    </g>
    <Coins id={id} x={870} y={722} n={9} /><Coins id={id} x={1010} y={736} n={6} /><Coins id={id} x={930} y={770} n={3} />
  </>
);

/** A card, a reader and a receipt on a rental counter, with the neon city outside. */
const Purchase = ({ id }: { id: string }) => (
  <>
    <rect width="1200" height="800" fill={`url(#${id}-night)`} /><Hills id={id} y={40} />
    <g fill="#2b2438">{[[60, 330, 90], [160, 250, 70], [240, 380, 110], [360, 290, 80], [450, 400, 100], [640, 350, 90], [740, 230, 64], [814, 370, 120], [944, 300, 84], [1040, 390, 110]].map(([x, y, w]) => <rect key={x} x={x} y={y} width={w} height={600 - y} rx="4" />)}<path d="M572 180h16v420h-16zM548 236h64l-10 30h-44z" /></g>
    <g fill="#ffc86e">{[...Array(74)].map((_, i) => { const [x, y, w] = [[60, 330, 90], [160, 250, 70], [240, 380, 110], [360, 290, 80], [450, 400, 100], [640, 350, 90], [740, 230, 64], [814, 370, 120], [944, 300, 84], [1040, 390, 110]][i % 10]; const r = Math.floor(i / 10); return <rect key={i} x={x + 12 + ((i * 23) % (w - 30))} y={y + 18 + r * 26} width="9" height="12" opacity={0.4 + ((i * 7) % 6) / 10} />; })}</g>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M880 96H1096L1140 150 1096 204H880Z" stroke="#f59e0b" strokeWidth="22" opacity=".22" /><path d="M880 96H1096L1140 150 1096 204H880Z" stroke="#ffc15c" strokeWidth="8" /><path d="M922 150H1066M1034 122 1066 150 1034 178" stroke="#5eead4" strokeWidth="18" opacity=".25" /><path d="M922 150H1066M1034 122 1066 150 1034 178" stroke="#8af3e2" strokeWidth="8" /><path d="M930 204V300M1050 204V300" stroke="#1a1626" strokeWidth="12" /></g>
    <path d="M0 560H1200V800H0Z" fill={`url(#${id}-wood)`} /><path d="M0 560H1200V572H0Z" fill="#dba26f" /><path d="M0 640C400 626 800 660 1200 634M0 716C300 734 800 700 1200 722" stroke="#4e2e20" strokeWidth="3" opacity=".35" fill="none" />
    <path d="M500 720 790 700 880 740 560 770Z" fill="#2a1a14" opacity=".45" />
    <path d="M540 214C590 206 650 222 750 210V430H540Z" fill={`url(#${id}-paper)`} /><path d="M540 214C590 206 650 222 750 210V226C650 238 590 222 540 230Z" fill="#cdbfa9" /><g fill="#a99f92"><rect x="572" y="256" width="92" height="10" rx="5" /><rect x="572" y="290" width="70" height="8" rx="4" opacity=".7" /><rect x="690" y="290" width="34" height="8" rx="4" /><rect x="572" y="316" width="84" height="8" rx="4" opacity=".7" /><rect x="684" y="316" width="40" height="8" rx="4" /><rect x="572" y="342" width="60" height="8" rx="4" opacity=".7" /><rect x="694" y="342" width="30" height="8" rx="4" /></g>
    <path d="M500 420Q500 392 528 392H762Q790 392 790 420L812 720Q812 748 784 748H506Q478 748 478 720Z" fill={`url(#${id}-black)`} /><path d="M528 392H762" stroke="#0c0a09" strokeWidth="10" /><rect x="524" y="424" width="242" height="112" rx="10" fill="#d8efe9" /><circle cx="574" cy="480" r="26" fill="#f59e0b" /><path d="M574 466V484M574 494V495" stroke="#fff" strokeWidth="7" strokeLinecap="round" /><rect x="616" y="462" width="118" height="12" rx="6" fill="#0f766e" /><rect x="616" y="486" width="80" height="10" rx="5" fill="#0f766e" opacity=".5" />
    <g fill="#d9d2c8">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={536 + (i % 3) * 78} y={560 + Math.floor(i / 3) * 42} width="62" height="28" rx="8" />)}</g><rect x="536" y="692" width="100" height="30" rx="8" fill="#d8503f" /><rect x="654" y="692" width="100" height="30" rx="8" fill="#0d9488" />
    <g transform="rotate(-14 280 640)"><rect x="112" y="560" width="336" height="208" rx="18" fill="#2a1a14" opacity=".35" /><clipPath id={`${id}-card`}><rect x="104" y="540" width="336" height="208" rx="18" /></clipPath><g clipPath={`url(#${id}-card)`}><rect x="104" y="540" width="336" height="208" fill={`url(#${id}-black)`} /><path d="M330 540H440V700Z" fill={`url(#${id}-gold)`} /></g><rect x="130" y="612" width="50" height="38" rx="7" fill="#eab04a" /><path d="M130 631H180M155 612V650" stroke="#a86d0c" strokeWidth="3" /><g fill="#e9e2d6"><rect x="130" y="568" width="112" height="14" rx="7" /><rect x="130" y="676" width="150" height="12" rx="6" opacity=".8" /><rect x="130" y="704" width="96" height="12" rx="6" opacity=".5" /></g></g>
    <g transform="translate(940 610)"><ellipse cx="80" cy="132" rx="120" ry="20" fill="#2a1a14" opacity=".4" /><rect x="-10" y="26" width="180" height="104" rx="12" fill={`url(#${id}-black)`} /><path d="M30 26 46-4H112L128 26Z" fill="#2b2624" /><circle cx="80" cy="78" r="44" fill="#0f0d0c" stroke="#6b6460" strokeWidth="5" /><circle cx="80" cy="78" r="26" fill="#41607d" /><circle cx="70" cy="68" r="8" fill="#cfe4f3" /><circle cx="150" cy="44" r="5" fill="#ff5a48" /></g>
  </>
);

/** The last evening of a shoot: truck open, cases stacked, checklist done. */
const Wrap = ({ id }: { id: string }) => (
  <>
    <rect width="1200" height="800" fill={`url(#${id}-sky)`} /><circle cx="330" cy="430" r="420" fill={`url(#${id}-sun)`} /><circle cx="330" cy="430" r="46" fill="#fff3d3" /><Hills id={id} y={20} />
    <path d="M0 540C400 522 800 548 1200 530V800H0Z" fill={`url(#${id}-dirt)`} /><path d="M0 610C400 588 800 616 1200 592V604C800 630 400 604 0 628Z" fill="#fbd3a0" opacity=".2" />
    <path d="M590 690 1200 670V740L520 760Z" fill="#2a1a14" opacity=".35" />
    <path d="M640 250H1090V640H640Z" fill="#efe7da" /><path d="M640 250H1090V276H640Z" fill="#fffaf0" /><path d="M668 296H930V640H668Z" fill="#2b2220" /><path d="M668 296H930V322H668Z" fill="#57493f" /><path d="M1090 350H1172L1200 440V640H1090Z" fill="#d18a12" /><path d="M1112 372H1160L1186 440H1112Z" fill="#cfdde6" /><path d="M640 628H1200V660H640Z" fill="#1c1917" />
    {[740, 1130].map((x) => <g key={x}><circle cx={x} cy="664" r="50" fill="#171312" /><circle cx={x} cy="664" r="22" fill="#a9a099" /></g>)}
    <g fill={`url(#${id}-black)`} stroke="#8b8380" strokeWidth="4"><rect x="690" y="528" width="110" height="98" rx="6" /><rect x="808" y="500" width="106" height="126" rx="6" /><rect x="700" y="444" width="92" height="80" rx="6" /></g>
    <path d="M668 640 540 752H820L930 640Z" fill="#8b8380" /><path d="M668 640 540 752H556L684 640Z" fill="#d6cfc6" />
    <g stroke="#a87445" strokeWidth="10" strokeLinecap="round" fill="none"><path d="M96 480V600M196 480V600M100 604 192 706M192 604 100 706" /></g><path d="M88 474H204V520H88ZM92 594H200V612H92Z" fill="#1b1817" />
    <path d="M250 742H640L670 770H230Z" fill="#2a1a14" opacity=".4" />
    <g><rect x="270" y="590" width="330" height="164" rx="10" fill={`url(#${id}-black)`} /><path d="M270 640H600" stroke="#8b8380" strokeWidth="6" /><g fill="#c9c1b8"><rect x="318" y="626" width="34" height="30" rx="4" /><rect x="518" y="626" width="34" height="30" rx="4" /><path d="M270 590h28v10h-18v18h-10zM600 590h-28v10h18v18h10zM270 754h28v-10h-18v-18h-10zM600 754h-28v-10h18v-18h10z" /></g><rect x="396" y="676" width="78" height="16" rx="8" fill="#0f0d0c" /></g>
    <g transform="rotate(5 440 480)"><rect x="336" y="352" width="200" height="248" rx="10" fill="#7a4d2e" /><rect x="350" y="372" width="172" height="214" fill={`url(#${id}-paper)`} /><rect x="398" y="338" width="76" height="28" rx="6" fill="#a9a099" />{[0, 1, 2, 3, 4].map((i) => <g key={i}><rect x="364" y={392 + i * 37} width="22" height="22" rx="5" fill="#0d9488" /><path d={`M369 ${403 + i * 37}l5 6 8-11`} stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /><rect x="398" y={398 + i * 37} width={[104, 84, 98, 72, 92][i]} height="9" rx="4.500" fill="#a99f92" /></g>)}</g>
    <g fill="none" stroke="#1b1817" strokeWidth="11"><ellipse cx="120" cy="742" rx="84" ry="24" /><ellipse cx="120" cy="730" rx="80" ry="23" /><ellipse cx="120" cy="718" rx="76" ry="22" /></g><path d="M190 748C220 770 240 764 262 756" stroke="#1b1817" strokeWidth="9" fill="none" strokeLinecap="round" />
  </>
);

const ART = { credit: Credit, purchase: Purchase, wrap: Wrap };

export default function PostCover({ post }: { post: Post }) {
  const file = `site/blog/${post.slug}.jpg`, Art = ART[post.art];
  return (
    <div className="cover" aria-hidden="true">
      {existsSync(join(process.cwd(), 'public', file))
        // eslint-disable-next-line @next/next/no-img-element
        ? <img src={`/${file}`} alt="" />
        : <svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><Defs id={post.art} /><Art id={post.art} /></svg>}
    </div>
  );
}
