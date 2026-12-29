/* EveryGame Offline — one shop for the whole app: chips wallet, catalogue, equipping and the in-game shop button. */
(function(){
if(window.EGS)return;
const AVATARS=[
  {id:"rookie",name:"The Rookie",price:0,skin:"#f1c7a3",hair:"#5a3825",hs:"short",shirt:"#2f6fd8",bg:"#24305a"},
  {id:"sharp",name:"Card Sharp",price:750,skin:"#c98b62",hair:"#1e1e24",hs:"short",hat:"visor",acc:"shades",shirt:"#1f9a5b",bg:"#123b2e"},
  {id:"lady",name:"Lady Luck",price:1500,skin:"#f6d2b8",hair:"#b2341f",hs:"long",acc:"earrings",shirt:"#c8323f",bg:"#4a1621"},
  {id:"tex",name:"Tex",price:2000,skin:"#e3a77c",hair:"#7a4a22",hs:"short",hat:"cowboy",acc:"stubble",shirt:"#b0682a",bg:"#3b2412"},
  {id:"jockey",name:"The Jockey",price:2500,skin:"#8d5a3b",hair:"#1e1e24",hs:"short",hat:"cap",shirt:"#ffd23f",bg:"#2f6b35"},
  {id:"captain",name:"The Captain",price:3000,skin:"#f1c7a3",hair:"#e8e4dc",hs:"short",hat:"captain",acc:"beard",shirt:"#16233f",bg:"#0f1530"},
  {id:"pirate",name:"Calico Jack",price:4000,skin:"#d9a07a",hair:"#2a1a10",hs:"long",hat:"bandana",acc:"patch",shirt:"#f3ead8",bg:"#2a0b12"},
  {id:"fox",name:"Mr Fox",price:5000,type:"fox",shirt:"#16233f",acc:"bowtie",bg:"#3b2412"},
  {id:"cat",name:"The Duchess",price:6000,type:"cat",shirt:"#8e2bbf",acc:"pearls",bg:"#24123a"},
  {id:"bot",name:"Bot 9000",price:8000,type:"robot",shirt:"#59606c",bg:"#14202a"},
  {id:"royal",name:"The Royal",price:12000,skin:"#f6d2b8",hair:"#d9a400",hs:"short",hat:"crown",shirt:"#6b1d8f",bg:"#2a1240"},
  {id:"wizard",name:"The Wizard",price:15000,skin:"#f1c7a3",hair:"#e8e4dc",hs:"long",hat:"wizard",acc:"longbeard",shirt:"#2f3f9e",bg:"#121a4a"},
  {id:"roller",name:"High Roller",price:25000,skin:"#e3a77c",hair:"#1e1e24",hs:"short",hat:"top",acc:"monocle",shirt:"#16181f",bg:"#3a2f17"},
  {id:"astro",name:"Moonshot",price:50000,type:"astro",shirt:"#e8edf2",bg:"#090c24"},
];
const HOUSE={id:"house",name:"Dealer",skin:"#e8b48f",hair:"#2a1a10",hs:"slick",acc:"bowtie",shirt:"#7a1d2b",vest:1,bg:"#123b2e"};
const BACKS=[
  {id:"classic",name:"Classic red",price:0,bg:"repeating-linear-gradient(45deg,#7a1d2b 0 5px,#5f1422 5px 10px)",fg:"#f3d89a"},
  {id:"navy",name:"Navy pinstripe",price:500,bg:"repeating-linear-gradient(90deg,#16233f 0 6px,#1d2d52 6px 8px)",fg:"#9fb4ff"},
  {id:"emerald",name:"Emerald lattice",price:800,bg:"repeating-linear-gradient(45deg,#11804f 0 4px,#0b5a37 4px 8px),#0b5a37",fg:"#d8f5e6"},
  {id:"gold",name:"Gold leaf",price:2000,bg:"radial-gradient(circle at 30% 30%,#f3d89a,#b58a2f 60%,#7a5a14)",fg:"#3b2a06"},
  {id:"stars",name:"Midnight stars",price:3500,bg:"radial-gradient(1.5px 1.5px at 20% 30%,#fff,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#fff,transparent),radial-gradient(1px 1px at 40% 80%,#fff,transparent),#121a4a",fg:"#ffd166"},
  {id:"tartan",name:"Bristol tartan",price:5000,bg:"repeating-linear-gradient(0deg,rgba(200,50,63,.6) 0 4px,transparent 4px 12px),repeating-linear-gradient(90deg,rgba(200,50,63,.6) 0 4px,transparent 4px 12px),#123b2e",fg:"#f3ead8"},
];
const FELTS=[
  {id:"green",name:"Classic green",price:0,a:"#1d5a46",b:"#123b2e"},
  {id:"blue",name:"Ocean blue",price:600,a:"#1f4f86",b:"#102a4a"},
  {id:"burgundy",name:"Burgundy",price:900,a:"#6b1d2b",b:"#3a0d16"},
  {id:"charcoal",name:"Charcoal",price:1200,a:"#3a3f4a",b:"#1d2028"},
  {id:"purple",name:"Royal purple",price:2500,a:"#4b2470",b:"#24123a"},
];

function shadeHex(hex,k){const n=parseInt(hex.slice(1),16),c=[16,8,0].map(s=>(n>>s)&255);
  return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}
const EYES={"#f6d2b8":"#3f7cc4","#f1c7a3":"#5a7d3a","#e3a77c":"#6b4423","#d9a07a":"#4b3420","#c98b62":"#4b3420","#8d5a3b":"#3a2414","#f0c29b":"#3f7cc4","#e0ac82":"#5a3a22","#c68f65":"#3a2414"};
let FACE_N=0;
/* a character from its id or its whole code ("fox.cap3..."), see look() in shared/people.js */
const BARE={av:"me",ht:"none",gl:"none",jw:"none",nk:"none"};
function byCode(s){const b=s.split(".")[0],a=AVATARS.find(x=>x.id===b)||AVATARS[0];return s===b||a.id!==b?a:Object.assign({},a,{id:s,bg:window.EGPEOPLE&&EGPEOPLE.bg(s)||a.bg})}
function avatarSVG(a,o){o=o||{};
  if(typeof a==="string")a=byCode(a);if(a.id==="me")a=byCode(EGS.look(BARE));
  if(window.EGPEOPLE&&EGPEOPLE.has(a.id)&&!o.inner){const im=EGPEOPLE.svg(a.id,o.mood),bg=a.bg||"#24305a";if(o.bare)return `<svg viewBox="0 0 100 100" aria-hidden="true">${im}</svg>`;const k="p"+(++FACE_N);
    return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><radialGradient id="${k}" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${shadeHex(bg,1.5)}"/><stop offset=".6" stop-color="${bg}"/><stop offset="1" stop-color="${shadeHex(bg,.6)}"/></radialGradient><clipPath id="${k}c"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${k}c)"><rect width="100" height="100" fill="url(#${k})"/>${im}</g></svg>`}
  const id="f"+(++FACE_N),S=a.skin||"#f1c7a3",H=a.hair||"#5a3825",sd=k=>shadeHex(S,k),hd=k=>shadeHex(H,k);
  const eye=a.eye||EYES[S]||"#4b3420",grey=/^#e[0-9a-f]e[0-9a-f]d/.test(H)||H==="#e8e4dc";
  let defs=`<radialGradient id="${id}s" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="${sd(1.1)}"/><stop offset=".55" stop-color="${S}"/><stop offset="1" stop-color="${sd(.8)}"/></radialGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hd(1.25)}"/><stop offset="1" stop-color="${hd(.78)}"/></linearGradient>
    <linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shadeHex(a.shirt||"#2f6fd8",1.18)}"/><stop offset="1" stop-color="${shadeHex(a.shirt||"#2f6fd8",.72)}"/></linearGradient>
    <radialGradient id="${id}b" cx="50%" cy="32%" r="72%"><stop offset="0" stop-color="${shadeHex(a.bg||"#24305a",1.55)}"/><stop offset=".6" stop-color="${a.bg||"#24305a"}"/><stop offset="1" stop-color="${shadeHex(a.bg||"#24305a",.55)}"/></radialGradient>
    <linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  let p="";
  if(!o.bare){p+=`<circle cx="50" cy="50" r="50" fill="url(#${id}b)"/><circle cx="50" cy="50" r="47" fill="none" stroke="#fff" stroke-opacity=".07" stroke-width="2"/>`;
    for(let i=0;i<6;i++)p+=`<circle cx="${14+i*15}" cy="${12+(i%3)*6}" r=".9" fill="#fff" opacity="${.15+(i%2)*.15}"/>`;
    p+=`<path d="M12 100 Q14 72 50 69 Q86 72 88 100Z" fill="url(#${id}t)"/><path d="M12 100 Q14 72 50 69 Q86 72 88 100Z" fill="url(#${id}g)" opacity=".6"/>`;
    if(!a.type)p+=`<path d="M40 70 L50 80 L60 70" fill="${shadeHex(a.shirt||"#2f6fd8",.55)}" opacity=".55"/><path d="M41 69.5 L50 78.5 L59 69.5" stroke="${shadeHex(a.shirt||"#2f6fd8",1.3)}" stroke-width="1.2" fill="none" opacity=".7"/>`}
  if(a.vest&&!o.bare)p+=`<path d="M38 70 L50 100 L62 70 Q56 69 50 69 Q44 69 38 70Z" fill="#f3ead8"/><path d="M30 72 L42 100 M70 72 L58 100" stroke="#3a0d16" stroke-width="6"/>`;
  const head="M50 22 C63.5 22 71.5 31 71.5 43.5 C71.5 56 63 66.5 50 66.5 C37 66.5 28.5 56 28.5 43.5 C28.5 31 36.5 22 50 22Z";
  if(a.type==="fox"){defs+=`<linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f59a4a"/><stop offset="1" stop-color="#c4521a"/></linearGradient>`;
    p+=`<path d="M25 33 L33 6 L46 28Z M75 33 L67 6 L54 28Z" fill="url(#${id}f)"/><path d="M29 28 L33 12 L41 27Z M71 28 L67 12 L59 27Z" fill="#3a1a0a" opacity=".55"/>
      <path d="M50 73 Q22 60 25 36 Q36 22 50 24 Q64 22 75 36 Q78 60 50 73Z" fill="url(#${id}f)"/>
      <path d="M50 73 Q32 64 33 49 Q40 54 50 56 Q60 54 67 49 Q68 64 50 73Z" fill="#fff6ea"/><path d="M27 48 L22 52 L29 52 M73 48 L78 52 L71 52" fill="#fff6ea"/>
      <path d="M36 36 Q41 33 46 36 M54 36 Q59 33 64 36" stroke="#7a2e0a" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      ${[41,59].map(x=>`<ellipse cx="${x}" cy="43" rx="4" ry="4.2" fill="#2a1406"/><ellipse cx="${x}" cy="43.3" rx="3" ry="3.3" fill="#e0a020"/><ellipse cx="${x}" cy="43.3" rx="1.1" ry="2.8" fill="#111"/><circle cx="${x+1.2}" cy="41.8" r=".9" fill="#fff"/>`).join("")}
      <ellipse cx="50" cy="58.5" rx="4.2" ry="3" fill="#1b1410"/><ellipse cx="49" cy="57.6" rx="1.4" ry=".8" fill="#fff" opacity=".5"/><path d="M50 61.5 Q50 64 47 65 M50 61.5 Q50 64 53 65" stroke="#1b1410" stroke-width="1.2" fill="none" stroke-linecap="round"/>
      <g fill="#7a2e0a" opacity=".6"><circle cx="40" cy="60" r=".7"/><circle cx="37" cy="58" r=".7"/><circle cx="60" cy="60" r=".7"/><circle cx="63" cy="58" r=".7"/></g>`}
  else if(a.type==="cat"){defs+=`<radialGradient id="${id}c" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#eeeae4"/><stop offset="1" stop-color="#b5afa6"/></radialGradient>`;
    p+=`<path d="M27 37 L28 9 L47 25Z M73 37 L72 9 L53 25Z" fill="url(#${id}c)"/><path d="M31 31 L31 16 L42 26Z M69 31 L69 16 L58 26Z" fill="#f2a7b8"/>
      <ellipse cx="50" cy="46" rx="25" ry="23" fill="url(#${id}c)"/><path d="M44 25 Q46 31 45 35 M50 24 L50 34 M56 25 Q54 31 55 35" stroke="#8f877c" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="50" cy="56" rx="10" ry="7" fill="#f7f4ef"/>
      ${[41,59].map(x=>`<ellipse cx="${x}" cy="44" rx="4.6" ry="5.2" fill="#2a2a2a"/><ellipse cx="${x}" cy="44" rx="3.8" ry="4.5" fill="#6cc46a"/><ellipse cx="${x}" cy="44" rx="1.2" ry="4" fill="#111"/><circle cx="${x+1.4}" cy="42.2" r="1" fill="#fff"/>`).join("")}
      <path d="M47 53 L53 53 L50 56.5Z" fill="#e88aa0"/><path d="M50 56.5 Q50 59 47 60 M50 56.5 Q50 59 53 60" stroke="#6b5a55" stroke-width="1" fill="none" stroke-linecap="round"/>
      <path d="M28 52 L41 55 M28 58 L41 57 M72 52 L59 55 M72 58 L59 57" stroke="#fff" stroke-width=".8" opacity=".9"/>`}
  else if(a.type==="robot"){defs+=`<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e3e8ef"/><stop offset=".5" stop-color="#aab4c2"/><stop offset="1" stop-color="#6f7a8a"/></linearGradient><radialGradient id="${id}v" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#9ff4ff"/><stop offset="1" stop-color="#1fb6d6"/></radialGradient>`;
    p+=`<rect x="48" y="9" width="4" height="13" rx="1.5" fill="#8a94a6"/><circle cx="50" cy="8" r="5" fill="#ff5c8a"/><circle cx="50" cy="8" r="8" fill="#ff5c8a" opacity=".25"/><circle cx="48.5" cy="6.5" r="1.4" fill="#fff" opacity=".8"/>
      <rect x="25" y="21" width="50" height="46" rx="11" fill="url(#${id}m)"/><rect x="25" y="21" width="50" height="46" rx="11" fill="none" stroke="#56606f" stroke-width="1.5"/>
      <rect x="21" y="38" width="5" height="12" rx="2" fill="#8a94a6"/><rect x="74" y="38" width="5" height="12" rx="2" fill="#8a94a6"/>
      <rect x="31" y="32" width="38" height="16" rx="8" fill="#0f1922"/><circle cx="42" cy="40" r="4.2" fill="url(#${id}v)"/><circle cx="58" cy="40" r="4.2" fill="url(#${id}v)"/><circle cx="42" cy="40" r="7" fill="#6fe3ff" opacity=".18"/><circle cx="58" cy="40" r="7" fill="#6fe3ff" opacity=".18"/>
      <rect x="38" y="54" width="24" height="7" rx="3" fill="#3b4452"/>${[42,46,50,54,58].map(x=>`<rect x="${x-.6}" y="55.2" width="1.2" height="4.6" fill="#9aa4b2"/>`).join("")}
      ${[[29,25],[71,25],[29,63],[71,63]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.3" fill="#56606f"/>`).join("")}<path d="M28 26 Q40 22 56 23" stroke="#fff" stroke-width="2" opacity=".45" fill="none" stroke-linecap="round"/>`}
  else if(a.type==="astro"){defs+=`<radialGradient id="${id}w" cx="40%" cy="30%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#b9c3cf"/></radialGradient><linearGradient id="${id}v" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#2b3a78"/><stop offset=".6" stop-color="#0d1230"/><stop offset="1" stop-color="#3a1f5c"/></linearGradient>`;
    p+=`<circle cx="50" cy="44" r="29.5" fill="url(#${id}w)"/><circle cx="50" cy="44" r="29.5" fill="none" stroke="#8d97a6" stroke-width="1"/>
      <rect x="20" y="40" width="5" height="10" rx="2" fill="#c8323f"/><rect x="75" y="40" width="5" height="10" rx="2" fill="#c8323f"/>
      <ellipse cx="50" cy="46" rx="21.5" ry="20" fill="url(#${id}v)"/><ellipse cx="50" cy="46" rx="21.5" ry="20" fill="none" stroke="#d8b26a" stroke-width="2.6"/>
      <path d="M35 37 Q42 28 56 29" stroke="#bcd0ff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".55"/><circle cx="60" cy="52" r="1" fill="#fff"/><circle cx="55" cy="58" r=".6" fill="#fff"/><circle cx="41" cy="55" r=".8" fill="#fff" opacity=".8"/><circle cx="64" cy="42" r=".6" fill="#fff"/>
      <ellipse cx="44" cy="51" rx="7" ry="3" fill="#ff9f43" opacity=".18"/>${o.bare?"":`<rect x="31" y="72" width="38" height="8" rx="3" fill="#c8323f"/><rect x="45" y="72" width="10" height="8" fill="#e8edf2"/>`}`}
  else{
    if(!o.bare)p+=`<path d="M43.5 58 L56.5 58 L57 72 Q50 75 43 72Z" fill="${sd(.86)}"/><path d="M43.5 62 Q50 66 56.5 62 L56.5 64 Q50 68 43.5 64Z" fill="${sd(.7)}" opacity=".6"/>`;
    if(a.hs==="long")p+=`<path d="M23 46 Q20 15 50 16 Q80 15 77 46 L80 76 Q67 72 63 61 L37 61 Q33 72 20 76Z" fill="url(#${id}h)"/><path d="M27 50 Q26 64 22 72 M73 50 Q74 64 78 72" stroke="${hd(.6)}" stroke-width="1.2" fill="none" opacity=".5"/>`;
    p+=`<ellipse cx="28.6" cy="46" rx="4.3" ry="5.6" fill="${sd(.92)}"/><ellipse cx="71.4" cy="46" rx="4.3" ry="5.6" fill="${sd(.92)}"/><path d="M27.5 43.5 Q29.5 46 27.8 49 M72.5 43.5 Q70.5 46 72.2 49" stroke="${sd(.7)}" stroke-width="1" fill="none"/>
      <path d="${head}" fill="url(#${id}s)"/>
      <path d="M31 50 C34 62 42 66.5 50 66.5 C58 66.5 66 62 69 50 C64 60 57 63.5 50 63.5 C43 63.5 36 60 31 50Z" fill="${sd(.82)}" opacity=".45"/>`;
    if(a.hs==="short")p+=`<path d="M28.6 41 Q27 19 50 18.5 Q73 19 71.4 41 Q69 33 63 29.5 Q56 27 50 28.5 Q42 27 36 30 Q31 33 28.6 41Z" fill="url(#${id}h)"/><path d="M36 25 Q44 20.5 54 21.5 M40 28.5 Q48 24.5 60 25.5" stroke="${hd(1.45)}" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>`;
    if(a.hs==="slick")p+=`<path d="M28.6 41 Q29 18 52 19.5 Q73 21 71.4 39 Q62 25 42 30.5 Q33 33.5 28.6 41Z" fill="url(#${id}h)"/><path d="M34 30 Q46 22.5 66 27 M38 27 Q50 21.5 64 24" stroke="${hd(1.5)}" stroke-width="1.2" fill="none" opacity=".6" stroke-linecap="round"/>`;
    if(a.hs==="long")p+=`<path d="M28.6 40 Q29.5 20 50 20 Q70.5 20 71.4 40 Q66 29 56 28.5 Q52 33 44 32 Q36 31.5 28.6 40Z" fill="url(#${id}h)"/><path d="M38 24 Q46 21 56 22.5" stroke="${hd(1.45)}" stroke-width="1.1" fill="none" opacity=".55" stroke-linecap="round"/>`;
    const bc=grey?hd(.72):hd(H==="#e0b04a"||H==="#d9a400"?.7:1);
    p+=`<path d="M36.2 40.6 Q41 37.6 46 39.6" stroke="${bc}" stroke-width="2.3" fill="none" stroke-linecap="round"/><path d="M53.8 39.6 Q59 37.6 63.8 40.6" stroke="${bc}" stroke-width="2.3" fill="none" stroke-linecap="round"/>`;
    for(const ex of [42,58])p+=`<ellipse cx="${ex}" cy="46" rx="4.3" ry="3.5" fill="#fbfbf8"/><circle cx="${ex+.3}" cy="46.2" r="2.55" fill="${eye}"/><circle cx="${ex+.3}" cy="46.2" r="2.55" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".6"/><circle cx="${ex+.3}" cy="46.3" r="1.25" fill="#111"/><circle cx="${ex+1.3}" cy="45.1" r=".85" fill="#fff"/>
      <path d="M${ex-4.6} 45.8 Q${ex} 41.4 ${ex+4.6} 45.8" stroke="${sd(.5)}" stroke-width="1.25" fill="none" stroke-linecap="round"/><path d="M${ex-3.4} 49 Q${ex} 50.4 ${ex+3.4} 49" stroke="${sd(.78)}" stroke-width=".7" fill="none" opacity=".7"/>`;
    if(a.hs==="long"&&!a.acc?.includes("beard"))p+=`<path d="M37.2 44.6 L35.6 43.4 M46.8 44.6 L48.4 43.4 M53.2 44.6 L51.6 43.4 M62.8 44.6 L64.4 43.4" stroke="#1b1410" stroke-width=".9" stroke-linecap="round"/>`;
    p+=`<path d="M50.4 47 Q48 53 49.4 54.6 Q51 55.6 53 54.2" stroke="${sd(.66)}" stroke-width="1.4" fill="none" stroke-linecap="round"/><ellipse cx="49.6" cy="50" rx=".9" ry="2" fill="#fff" opacity=".22"/>
      <ellipse cx="36.4" cy="53.2" rx="3.8" ry="2.3" fill="#ff6f6f" opacity=".2"/><ellipse cx="63.6" cy="53.2" rx="3.8" ry="2.3" fill="#ff6f6f" opacity=".2"/>
      <path d="M43.6 57.6 Q50 62.6 56.4 57.6 Q50 59.6 43.6 57.6Z" fill="#7a2a24"/><path d="M45.4 58.4 Q50 59.9 54.6 58.4 L54.2 59.2 Q50 60.6 45.8 59.2Z" fill="#fff"/>
      <path d="M43.6 57.6 Q47 56.6 50 57.4 Q53 56.6 56.4 57.6" stroke="${sd(.72)}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".45"/><path d="M47 61.6 Q50 62.6 53 61.6" stroke="#fff" stroke-width=".8" opacity=".35" fill="none" stroke-linecap="round"/>`;
    if(a.acc==="beard"||a.acc==="longbeard"){const L=a.acc==="longbeard";p+=`<path d="M29.5 47 Q31 ${L?86:71} 50 ${L?92:74} Q69 ${L?86:71} 70.5 47 Q67 61 57 62.2 Q53 59.5 50 60.5 Q47 59.5 43 62.2 Q33 61 29.5 47Z" fill="url(#${id}h)"/><path d="M40 ${L?70:64} Q42 ${L?80:69} 45 ${L?86:71} M50 ${L?72:65} L50 ${L?88:72} M60 ${L?70:64} Q58 ${L?80:69} 55 ${L?86:71}" stroke="${hd(1.35)}" stroke-width="1" opacity=".5" fill="none"/><path d="M44 58.4 Q50 61.4 56 58.4" stroke="#7a2a24" stroke-width="1.8" fill="none" stroke-linecap="round"/>`}
    if(a.acc==="stubble")p+=`<path d="M32 51 Q35 65 50 66 Q65 65 68 51 Q62 61 50 61.5 Q38 61 32 51Z" fill="${H}" opacity=".22"/>`;
    if(a.acc==="shades")p+=`<rect x="34" y="41.5" width="15" height="9" rx="3.5" fill="#0e0e12"/><rect x="51" y="41.5" width="15" height="9" rx="3.5" fill="#0e0e12"/><rect x="48" y="44" width="4" height="1.8" fill="#0e0e12"/><path d="M36 43.5 L41 43.5 M53 43.5 L58 43.5" stroke="#9fe" stroke-width="1.2" opacity=".55"/><path d="M34 44 L29 43 M66 44 L71 43" stroke="#0e0e12" stroke-width="1.5"/>`;
    if(a.acc==="monocle")p+=`<circle cx="58.3" cy="46" r="6.2" fill="#cfe8ff" fill-opacity=".18" stroke="#d8b26a" stroke-width="1.8"/><path d="M54.5 43.5 Q56.5 41.5 59 41.8" stroke="#fff" stroke-width=".9" opacity=".6" fill="none"/><path d="M64.2 48.5 Q70 60 66 71" stroke="#d8b26a" stroke-width="1" fill="none"/>`;
    if(a.acc==="patch")p+=`<ellipse cx="58.3" cy="46" rx="6" ry="5.4" fill="#141414"/><path d="M27.5 36 L71.5 54.5" stroke="#141414" stroke-width="1.8"/><path d="M55 43.5 Q58 42 61 43.5" stroke="#fff" stroke-width=".7" opacity=".25" fill="none"/>`;
    if(a.acc==="earrings")p+=`<circle cx="28.6" cy="53.5" r="2.3" fill="#ffd166"/><circle cx="71.4" cy="53.5" r="2.3" fill="#ffd166"/><circle cx="28" cy="52.8" r=".7" fill="#fff"/><circle cx="70.8" cy="52.8" r=".7" fill="#fff"/>`;
    if(a.hat==="visor")p+=`<path d="M27 33 Q50 24 73 33 L75 38 Q50 30.5 25 38Z" fill="#1f9a5b"/><path d="M25 38 Q50 30.5 75 38 Q62 47 50 45 Q38 47 25 38Z" fill="rgba(80,220,140,.5)"/><path d="M30 37 Q50 31.5 70 37" stroke="#fff" stroke-width=".8" opacity=".5" fill="none"/>`;
    if(a.hat==="cowboy")p+=`<ellipse cx="50" cy="29" rx="37" ry="7.5" fill="#6b3f1c"/><ellipse cx="50" cy="28" rx="37" ry="6" fill="#8f5a2c"/><path d="M33.5 28 Q33 7 50 9 Q67 7 66.5 28Z" fill="#9b6431"/><path d="M50 9 Q49 18 50 26" stroke="#6b3f1c" stroke-width="1.2" opacity=".6"/><rect x="33.5" y="22" width="33" height="4.2" fill="#3b2412"/><path d="M37 14 Q42 10 47 11" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none"/>`;
    if(a.hat==="cap")p+=`<path d="M27.5 35 Q27.5 15 50 15 Q72.5 15 72.5 35Z" fill="#ffd23f"/><path d="M50 15 L50 35 M38 17.5 L40 35 M62 17.5 L60 35" stroke="#c8323f" stroke-width="3"/><circle cx="50" cy="15.5" r="2" fill="#c8323f"/><path d="M60 33.5 Q77 32 83 36.5 Q76 39 60 37.5Z" fill="#c8323f"/><path d="M31 27 Q36 19 45 17.5" stroke="#fff" stroke-width="1.4" opacity=".35" fill="none" stroke-linecap="round"/>`;
    if(a.hat==="captain")p+=`<path d="M25.5 30 Q50 8 74.5 30 L72.5 34.5 L27.5 34.5Z" fill="#f6efe2"/><path d="M30 22 Q50 11 70 22" stroke="#fff" stroke-width="1.5" opacity=".7" fill="none"/><rect x="27.5" y="30" width="45" height="6" fill="#16233f"/><path d="M29.5 36 Q50 43 70.5 36 L68.5 39.5 Q50 45 31.5 39.5Z" fill="#0d0d10"/><circle cx="50" cy="25.5" r="4" fill="#d8b26a"/><circle cx="49" cy="24.5" r="1.2" fill="#fff6d0"/><path d="M38 33 L62 33" stroke="#d8b26a" stroke-width="1.2"/>`;
    if(a.hat==="bandana")p+=`<path d="M27.5 37 Q27 17 50 17 Q73 17 72.5 37 Q50 30 27.5 37Z" fill="#c8323f"/><path d="M27.5 37 Q50 30 72.5 37 L72.5 35 Q50 28 27.5 35Z" fill="#8e1c2a"/>${[[39,26],[47,22],[56,24],[64,30],[34,32],[60,20]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.5" fill="#fff"/>`).join("")}<path d="M72 34 L83 40 L79 29Z M74 33 L84 32 L79 27Z" fill="#c8323f"/>`;
    if(a.hat==="crown")p+=`<path d="M29.5 31 L31.5 12 L41 22 L50 7 L59 22 L68.5 12 L70.5 31Z" fill="#ffcf4d"/><path d="M29.5 31 L70.5 31 L70.5 27 L29.5 27Z" fill="#e0a800"/><path d="M33 26 L35 16 M45 20 L50 11" stroke="#fff6c8" stroke-width="1.2" opacity=".7"/>${[[50,7,"#fff6c8"],[31.5,12,"#fff6c8"],[68.5,12,"#fff6c8"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="2" fill="${c}"/>`).join("")}<circle cx="50" cy="21" r="3.2" fill="#c8323f"/><circle cx="49" cy="20" r="1" fill="#fff" opacity=".7"/><circle cx="38" cy="25" r="2" fill="#2f6fd8"/><circle cx="62" cy="25" r="2" fill="#1f9a5b"/>`;
    if(a.hat==="wizard")p+=`<path d="M23 33 L52 -7 L77 33Z" fill="#2f3f9e"/><path d="M52 -7 L77 33 L60 33Z" fill="#24307a" opacity=".7"/><ellipse cx="50" cy="33" rx="31" ry="5.5" fill="#1e2870"/><path d="M44 15 L46 19.5 L51 19.7 L47.2 22.6 L48.6 27.4 L44 24.6 L39.4 27.4 L40.8 22.6 L37 19.7 L42 19.5Z" fill="#ffd166"/><circle cx="57" cy="10" r="1.3" fill="#ffd166"/><circle cx="62" cy="22" r="1" fill="#ffd166"/><path d="M36 26 Q44 8 51 -3" stroke="#fff" stroke-width="1.2" opacity=".2" fill="none"/>`;
    if(a.hat==="top")p+=`<rect x="33.5" y="1" width="33" height="27" rx="2.5" fill="#16181f"/><rect x="33.5" y="1" width="9" height="27" fill="#fff" opacity=".08"/><rect x="33.5" y="20" width="33" height="5.2" fill="#c8323f"/><ellipse cx="50" cy="28.5" rx="27" ry="5.2" fill="#0e0f14"/><ellipse cx="50" cy="1.5" rx="16.5" ry="2.4" fill="#2a2d36"/>`;
  }
  if(a.acc==="bowtie"&&!o.bare)p+=`<path d="M39 70 L50 75.5 L61 70 L61 81 L50 75.5 L39 81Z" fill="${a.type?"#c8323f":"#16181f"}"/><circle cx="50" cy="75.5" r="2.2" fill="${a.type?"#8e1c2a":"#2a2d36"}"/>`;
  if(a.acc==="pearls"&&!o.bare)p+=[33,39,45,51,57,63,69].map((x,i)=>`<circle cx="${x}" cy="${75+Math.abs(i-3)*-1.1+3}" r="2.7" fill="#f3ead8"/><circle cx="${x-.8}" cy="${74+Math.abs(i-3)*-1.1+3}" r=".8" fill="#fff"/>`).join("");
  const body=`<defs>${defs}</defs>${p}`;
  if(o.inner)return body;
  if(o.bare)return `<svg viewBox="0 -10 100 110" aria-hidden="true">${body}</svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}k"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#${id}k)">${body}</g></svg>`;
}

/* ---------- detailed big-head cartoon (shared by the head sports, Noggin and Starting XI) ---------- */
let BH_N=0;
function bhShade(hex,k){const n=parseInt(hex.slice(1),16),c=[16,8,0].map(s=>(n>>s)&255);return '#'+c.map(v=>Math.max(0,Math.min(255,Math.round(k>1?v+(255-v)*(k-1):v*k))).toString(16).padStart(2,'0')).join('')}
function bigHead(o){const id='bh'+(++BH_N)+'_'+(o.id||0),S=o.skin,H=o.hair,sd=k=>bhShade(S,k),hd=k=>bhShade(H,k),dk=sd(.8);
  const lum=parseInt(S.slice(1,3),16),EY=lum>200?['#3f7cc4','#4f8a3a','#6b4a2a','#2f6f8f','#5b3a1e','#7a5a2a']:['#4a2c16','#5b3a1e','#3a2414','#6b4a2a'],eye=o.eye||EY[((o.id||1)*37+11)%EY.length];
  const look=o.look||0,fair=H==='#e0bb62'||H==='#a8652a',brow=H==='#e0bb62'?'#9a7a2a':H==='#8a8f96'?'#6b7077':hd(.9);
  let d=`<defs><radialGradient id="${id}s" cx="38%" cy="28%" r="78%"><stop offset="0" stop-color="${sd(1.14)}"/><stop offset=".55" stop-color="${S}"/><stop offset="1" stop-color="${sd(.8)}"/></radialGradient>
    <linearGradient id="${id}h" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="${hd(1.35)}"/><stop offset=".45" stop-color="${H}"/><stop offset="1" stop-color="${hd(.72)}"/></linearGradient>
    <radialGradient id="${id}i" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${bhShade(eye,1.5)}"/><stop offset=".7" stop-color="${eye}"/><stop offset="1" stop-color="${bhShade(eye,.6)}"/></radialGradient>`;
  if(o.body)d+=`<linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${bhShade(o.body.kit,1.15)}"/><stop offset="1" stop-color="${bhShade(o.body.kit,.72)}"/></linearGradient>`;
  d+='</defs>';let p=d;
  if(o.body){const k=o.body.kit,t=o.body.trim;
    p+=`<rect x="42" y="64" width="16" height="15" rx="4" fill="${dk}"/><path d="M42 70 Q50 75 58 70 L58 73 Q50 78 42 73Z" fill="${sd(.66)}" opacity=".6"/>
    <path d="M10 104 C12 84 28 76 50 76 C72 76 88 84 90 104Z" fill="url(#${id}k)" stroke="rgba(0,0,0,.25)" stroke-width="1"/>
    <path d="M26 104 C27 94 30 88 34 84 M74 104 C73 94 70 88 66 84" stroke="${bhShade(k,.62)}" stroke-width="1.4" fill="none" opacity=".55"/>
    <path d="M38 77 L50 89 L62 77" stroke="${t}" stroke-width="5" fill="none" stroke-linejoin="round"/><path d="M39 76 L50 87 L61 76" stroke="#fff" stroke-width="1" fill="none" opacity=".35"/>`}
  p+=`<circle cx="15" cy="46" r="7" fill="${dk}"/><circle cx="85" cy="46" r="7" fill="${dk}"/><path d="M13 42.5 Q17.5 46 13.5 50.5 M87 42.5 Q82.5 46 86.5 50.5" stroke="${sd(.62)}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
  p+=`<ellipse cx="50" cy="42" rx="35" ry="36" fill="url(#${id}s)"/>
    <path d="M17 50 C21 71 35 78 50 78 C65 78 79 71 83 50 C77 67 65 74 50 74 C35 74 23 67 17 50Z" fill="${sd(.78)}" opacity=".35"/>
    <ellipse cx="40" cy="20" rx="15" ry="6" fill="#fff" opacity=".13" transform="rotate(-12 40 20)"/>`;
  if(o.beard)p+=`<path d="M18 50 C20 76 34 80 50 80 C66 80 80 76 82 50 C76 64 64 70 50 70 C36 70 24 64 18 50Z" fill="url(#${id}h)" opacity=".92"/><path d="M28 64 Q31 71 36 75 M40 70 L41 77 M50 71 L50 79 M60 70 L59 77 M72 64 Q69 71 64 75" stroke="${hd(1.4)}" stroke-width="1" opacity=".45" fill="none" stroke-linecap="round"/>`;
  p+=o.under||'';
  const st=o.style,hi=`stroke="${hd(1.55)}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".5"`;
  if(!o.hideHair){
    if(st===0)p+=`<path d="M16 40 C14 12 86 12 84 40 C78 26 64 20 50 20 C36 20 22 26 16 40Z" fill="url(#${id}h)"/><path d="M28 24 Q40 15 56 15.5 M36 22 Q48 17 66 19.5" ${hi}/>`;
    else if(st===1)p+=`<path d="M16 40 C14 14 86 14 84 40 C78 26 64 21 50 21 C36 21 22 26 16 40Z" fill="url(#${id}h)"/><path d="M28 22 C34 2 70 2 74 20 C62 12 44 12 28 22Z" fill="url(#${id}h)"/><path d="M36 12 Q48 5 62 8 M40 16 Q52 11 66 14" ${hi}/>`;
    else if(st===2)p+=`<path d="M16 38 C15 12 85 12 84 38 C78 25 64 19 50 19 C36 19 22 25 16 38Z" fill="${H}" opacity=".5"/>${Array.from({length:22},(_,i)=>`<circle cx="${(22+((i*37)%56)).toFixed(1)}" cy="${(14+((i*13)%16)).toFixed(1)}" r=".7" fill="${hd(.7)}" opacity=".5"/>`).join('')}`;
    else if(st===3){for(let i=0;i<13;i++){const a=Math.PI*(1.02+i*.075),x=50+36*Math.cos(a),y=40+36*Math.sin(a);p+=`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" fill="url(#${id}h)"/>`}
      p+=`<ellipse cx="50" cy="16" rx="26" ry="12" fill="url(#${id}h)"/>${Array.from({length:26},(_,i)=>{const a=Math.PI*(1.05+(i%13)*.07),rr=30+(i>12?-8:2);return `<circle cx="${(50+rr*Math.cos(a)).toFixed(1)}" cy="${(36+rr*Math.sin(a)).toFixed(1)}" r="1.2" fill="${hd(i%2?1.4:.65)}" opacity=".5"/>`}).join('')}`}
    else if(st===4)p+=`<ellipse cx="40" cy="17" rx="10" ry="4.5" fill="#fff" opacity=".38" transform="rotate(-14 40 17)"/><ellipse cx="54" cy="14" rx="3" ry="1.6" fill="#fff" opacity=".3"/>`;
    else if(st===5)p+=`<path d="M14 58 C10 14 90 14 86 58 L80 58 C80 30 66 22 50 22 C34 22 20 30 20 58Z" fill="url(#${id}h)"/><path d="M19 56 C18 40 22 32 28 27 M81 56 C82 40 78 32 72 27" stroke="${hd(1.4)}" stroke-width="1.4" fill="none" opacity=".45"/>${o.band?`<rect x="16" y="24" width="68" height="7" rx="3" fill="${o.band}"/><rect x="18" y="25" width="64" height="1.6" rx=".8" fill="#fff" opacity=".35"/>`:''}`;
    else if(st===6)p+=`<path d="M36 22 L40 2 L46 18 L50 0 L54 18 L60 2 L64 22 C58 16 42 16 36 22Z" fill="url(#${id}h)"/><path d="M16 38 C15 22 26 18 36 22 L64 22 C74 18 85 22 84 38 C76 28 24 28 16 38Z" fill="${H}" opacity=".6"/><path d="M40 5 L42 16 M50 3 L50 15 M60 5 L58 16" ${hi}/>`;
    else p+=`<path d="M16 42 C12 10 88 8 84 40 C80 30 70 24 58 26 C46 28 30 24 16 42Z" fill="url(#${id}h)"/><path d="M24 30 Q38 14 60 15 M44 22 Q58 16 74 22" ${hi}/>`}
  p+=`<path d="M29 37.6 Q36 31 44.2 35.4 Q36.4 34.6 29.6 39Z" fill="${brow}"/><path d="M71 37.6 Q64 31 55.8 35.4 Q63.6 34.6 70.4 39Z" fill="${brow}"/>`;
  for(const ex of [37,63]){const ix=(ex+look).toFixed(1);
    p+=`<ellipse cx="${ex}" cy="45" rx="6.6" ry="7.6" fill="#fdfdfb"/><path d="M${ex-6.6} 45 Q${ex} 36.4 ${ex+6.6} 45 Q${ex} 40.4 ${ex-6.6} 45Z" fill="${sd(.6)}" opacity=".22"/>
      <circle cx="${ix}" cy="46" r="4.3" fill="url(#${id}i)"/><circle cx="${ix}" cy="46" r="4.3" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>
      <circle cx="${ix}" cy="46.2" r="2.1" fill="#0d0d0d"/><circle cx="${(ex+look+1.5).toFixed(1)}" cy="44.3" r="1.35" fill="#fff"/><circle cx="${(ex+look-1.3).toFixed(1)}" cy="47.8" r=".6" fill="#fff" opacity=".75"/>
      <path d="M${ex-7} 43.6 Q${ex} 35.8 ${ex+7} 43.6" stroke="#2a1a12" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      <path d="M${ex+(ex<50?-6.6:6.6)} 42.6 l${ex<50?-1.8:1.8} -1.6" stroke="#2a1a12" stroke-width="1.2" stroke-linecap="round"/>
      <path d="M${ex-4.5} 51.6 Q${ex} 53.6 ${ex+4.5} 51.6" stroke="${sd(.72)}" stroke-width=".9" fill="none" opacity=".6"/>`}
  p+=`<ellipse cx="46.6" cy="53" rx="2.2" ry="3.6" fill="${sd(.82)}" opacity=".35"/><path d="M48 49 Q45.6 56 49.6 57.3 Q53 57.5 52.3 55" stroke="${dk}" stroke-width="2.3" fill="none" stroke-linecap="round"/><ellipse cx="49.4" cy="50.6" rx="1" ry="2.3" fill="#fff" opacity=".28"/>
    <ellipse cx="27" cy="56" rx="5.6" ry="3.3" fill="#ff6a6a" opacity=".24"/><ellipse cx="73" cy="56" rx="5.6" ry="3.3" fill="#ff6a6a" opacity=".24"/>`;
  if(fair&&((o.id||0)%3===0))p+=[[25,52],[28,54],[31,51.5],[69,51.5],[72,54],[75,52]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".75" fill="${sd(.66)}" opacity=".6"/>`).join('');
  if(o.grin)p+=`<path d="M37.5 60 Q50 73.5 62.5 60 Q50 62.8 37.5 60Z" fill="#4a1410"/><ellipse cx="50" cy="68" rx="5.4" ry="2.6" fill="#e05a63"/><path d="M39.6 60.6 Q50 63.4 60.4 60.6 L59.8 62.6 Q50 65.4 40.2 62.6Z" fill="#fff"/><path d="M37.5 60 Q50 63 62.5 60" stroke="${sd(.6)}" stroke-width=".9" fill="none" opacity=".6"/><path d="M36 58.5 Q37 60.5 36.4 62 M64 58.5 Q63 60.5 63.6 62" stroke="${sd(.62)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".6"/>`;
  else p+=`<path d="M39.5 60.6 Q50 68.6 60.5 60.6" stroke="#6b2620" stroke-width="2.7" fill="none" stroke-linecap="round"/><path d="M45 65.6 Q50 67.2 55 65.6" stroke="#fff" stroke-width="1" opacity=".25" fill="none" stroke-linecap="round"/><path d="M38.2 59 Q37.4 60.6 38.4 62 M61.8 59 Q62.6 60.6 61.6 62" stroke="${sd(.62)}" stroke-width="1" fill="none" stroke-linecap="round" opacity=".55"/>`;
  p+=o.over||'';
  return p}

/* ---------- extra stock beyond the casino's original range ---------- */
AVATARS.splice(1,0,
  {id:"baller",name:"The Baller",price:400,skin:"#8d5a3b",hair:"#111",hs:"short",acc:"stubble",shirt:"#ff6a1a",bg:"#3a1a06"},
  {id:"ace",name:"The Ace",price:600,skin:"#f6d2b8",hair:"#e0b04a",hs:"long",hat:"visor",shirt:"#7b2cbf",bg:"#2a1846"},
  {id:"skipper",name:"The Skipper",price:900,skin:"#c98b62",hair:"#3a2315",hs:"short",hat:"cap",acc:"beard",shirt:"#1565c0",bg:"#0d2547"});
AVATARS.push(
  {id:"chef",name:"The Chef",price:500,skin:"#f1c7a3",hair:"#2a1c14",hs:"short",shirt:"#ffffff",bg:"#7a3414"},
  {id:"party",name:"Party Animal",price:700,skin:"#c98b62",hair:"#ff5fa2",hs:"short",shirt:"#ffd23f",bg:"#5b1a78"},
  {id:"punk",name:"The Punk",price:1200,skin:"#f6d2b8",hair:"#39e06a",hs:"short",shirt:"#22222a",bg:"#3a1030"},
  {id:"ninja",name:"The Ninja",price:2200,skin:"#e3a77c",hair:"#17110d",hs:"short",shirt:"#262b3b",bg:"#4a1220"},
  {id:"disco",name:"Disco Dan",price:3200,skin:"#8d5a3b",hair:"#ff5fa2",hs:"short",shirt:"#c2207e",bg:"#2a0f52"},
  {id:"viking",name:"The Viking",price:3500,skin:"#f1c7a3",hair:"#c9652a",hs:"long",acc:"beard",shirt:"#6b4a2a",bg:"#2f4456"},
  {id:"frog",name:"Sir Ribbit",price:4200,type:"fox",shirt:"#458f2e",bg:"#123a2a"},
  {id:"zombie",name:"Gary (Undead)",price:4500,skin:"#9cc26a",hair:"#3a4a3a",hs:"short",shirt:"#577638",bg:"#1c2a1a"},
  {id:"vampire",name:"The Count",price:5500,skin:"#ece6ee",hair:"#17141f",hs:"slick",shirt:"#a5143a",bg:"#2a0a18"},
  {id:"hero",name:"Captain Obvious",price:6500,skin:"#f1c7a3",hair:"#1c1410",hs:"short",shirt:"#d3263a",bg:"#12307a"},
  {id:"panda",name:"Bao",price:7000,type:"cat",shirt:"#2c2c36",bg:"#1f5a3a"},
  {id:"skull",name:"Bones",price:7500,type:"robot",shirt:"#c9bfa6",bg:"#2a1c3a"},
  {id:"alien",name:"Zorp",price:9000,type:"robot",shirt:"#5cb87c",bg:"#1a1246"},
  {id:"dino",name:"Little Rex",price:10000,type:"fox",shirt:"#2f7f74",bg:"#5a3a12"},
  {id:"pharaoh",name:"The Pharaoh",price:14000,skin:"#c98b62",hair:"#17110d",hs:"short",shirt:"#ffcf4a",bg:"#5a3a10"},
  {id:"golden",name:"The Golden One",price:30000,skin:"#e3b21c",hair:"#b07a10",hs:"short",shirt:"#d9951a",bg:"#2b1a04"},
  {id:"dragon",name:"The Dragon",price:75000,type:"fox",shirt:"#d3364a",bg:"#3a0a10"});
/* card backs with a small pixel picture repeated: rows of letters, one letter a colour */
const pix=(rows,pal,bg,bg2)=>{const w=rows[0].length,h=rows.length,W=w+4,H=h+4;let r=`<rect width="${W*2}" height="${H*2}" fill="${bg}"/>`;if(bg2)r+=`<rect width="${W}" height="${H}" fill="${bg2}"/><rect x="${W}" y="${H}" width="${W}" height="${H}" fill="${bg2}"/>`;for(const[ox,oy]of[[2,2],[W+2,H+2]])rows.forEach((l,y)=>{for(let x=0;x<l.length;){const c=l[x];let n=1;while(l[x+n]===c)n++;if(pal[c])r+=`<rect x="${ox+x}" y="${oy+y}" width="${n}" height="1" fill="${pal[c]}"/>`;x+=n}});
  return `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W*2} ${H*2}" shape-rendering="crispEdges">${r}</svg>`)}') 50% 50%/${W*2*1.4}px ${H*2*1.4}px`};
BACKS.push(
  {id:"hearts",name:"Big hearts",price:700,fg:"transparent",bg:pix([".aa.aa.","aabaaaa","aaaaaaa",".aaaaa.","..aaa..","...a..."],{a:"#ff5f84",b:"#ffd0dc"},"#5a1230","#6b173a")},
  {id:"pizza",name:"Pizza night",price:1000,fg:"transparent",bg:pix(["ccccccc","abaaaba",".aaaba.",".abaaa.","..aaa..","..aba..","...a..."],{a:"#ffd257",b:"#d3263a",c:"#b5652a"},"#1f5a3a","#1a4d32")},
  {id:"paws",name:"Paw prints",price:1100,fg:"transparent",bg:pix([".a.a.a.",".a.a.a.",".......","..aaa..",".aaaaa.",".aaaaa.","..a.a.."],{a:"#ffd9b0"},"#8a4a2a","#7d4124")},
  {id:"spooks",name:"Little spooks",price:1600,fg:"transparent",bg:pix(["..aaa..",".aaaaa.",".ababa.",".aaaaa.",".aaaaa.",".a.a.a."],{a:"#eaf2ff",b:"#1c1030"},"#2a1a4a","#241540")},
  {id:"skulls",name:"Jolly skulls",price:2200,fg:"transparent",bg:pix([".aaaaa.","aaaaaaa","abbabba","abbabba","aaabaaa",".aaaaa.",".ababa."],{a:"#f2ecdc",b:"#17171d"},"#17171d","#22222b")},
  {id:"fishes",name:"Fish supper",price:2600,fg:"transparent",bg:pix(["..aa....",".aaaaa.a","abaaaaaa",".aaaaa.a","..aa...."],{a:"#ff9a3c",b:"#3a1408"},"#0e4a66","#0c415b")},
  {id:"crowns",name:"Crown jewels",price:5500,fg:"transparent",bg:pix(["a..a..a","aa.a.aa","aaaaaaa","abacaba","aaaaaaa"],{a:"#ffcf4a",b:"#e8364f",c:"#5ec8ff"},"#3b1460","#451a70")});
BACKS.push(
  {id:"carbon",name:"Carbon fibre",price:1200,bg:"repeating-linear-gradient(45deg,#2b2f36 0 3px,#1c1f24 3px 6px),#1c1f24",fg:"#9aa4b2"},
  {id:"sunset",name:"Sunset fade",price:1800,bg:"linear-gradient(160deg,#ff7e5f,#feb47b 55%,#ffd166)",fg:"#5a1a0a"},
  {id:"royal",name:"Royal crest",price:4000,bg:"repeating-linear-gradient(45deg,rgba(240,201,106,.35) 0 2px,transparent 2px 10px),repeating-linear-gradient(-45deg,rgba(240,201,106,.35) 0 2px,transparent 2px 10px),#3b1460",fg:"#f0c96a"},
  {id:"galaxy",name:"Galaxy",price:7000,bg:"radial-gradient(1.4px 1.4px at 25% 20%,#fff,transparent),radial-gradient(1px 1px at 70% 75%,#fff,transparent),radial-gradient(1.2px 1.2px at 80% 30%,#fff,transparent),radial-gradient(60% 50% at 30% 70%,rgba(255,79,216,.55),transparent),radial-gradient(60% 50% at 70% 30%,rgba(34,229,255,.45),transparent),#0b0626",fg:"#ffffff"});
FELTS.push(
  {id:"teal",name:"Lagoon teal",price:1500,a:"#13807b",b:"#073b3b"},
  {id:"sand",name:"Desert sand",price:1800,a:"#b08350",b:"#5e3f1f"},
  {id:"black",name:"High-stakes black",price:3000,a:"#2d2d33",b:"#0b0b0e"},
  {id:"crimson",name:"Crimson velvet",price:4000,a:"#9b1b30",b:"#3d0710"});
AVATARS.splice(1,0,{id:"rio",name:"Rio",price:0,skin:"#f6d2b8",hair:"#8a6844",hs:"short",acc:"stubble",shirt:"#1d2230",bg:"#1f4a5a"});
/* the one you make yourself: its face is w.face, a code read by shared/people.js */
AVATARS.splice(1,0,{id:"me",name:"Make your own",price:0,skin:"#f2bd8c",hair:"#7a4a22",hs:"short",shirt:"#2f74e0",bg:"#24305a"});
/* hidden until somebody types her name in the note box on the home page */
AVATARS.push({id:"elira",name:"Elira",price:0,secret:1,skin:"#f0c8a0",hair:"#3a2418",hs:"long",shirt:"#4b2a6b",bg:"#3a2a6a"});
/* things to wear, on any character: [id, name, price]. How they look is in shared/people.js (WEAR) under the same id */
const worn=(none,L)=>[{id:"none",name:none,price:0}].concat(L.map(([id,name,price])=>({id,name,price}))),
HATS=worn("No hat",[["cap","Baseball cap",0],["beanie","Beanie",150],["sweat","Sweatband",150],["back","Backwards cap",200],["bucket","Bucket hat",300],["beret","Beret",350],["flat","Flat cap",400],["bobble","Bobble hat",450],["party","Party hat",500],["phones","Headphones",700],["bloom","Flower crown",800],["kitty","Kitty ears",900],["hard","Hard hat",900],["fedora","Fedora",1100],["chef","Chef's hat",1200],["bunny","Bunny ears",1400],["santa","Santa hat",1500],["grad","Graduation cap",1600],["ski","Ski hat",1700],["cowboy","Cowboy hat",2000],["prop","Propeller cap",2200],["pirate","Pirate bandana",2500],["tophat","Top hat",3000],["horns","Little horns",3200],["jester","Jester's hat",3600],["wizard","Wizard hat",4200],["tiara","Tiara",4800],["viking","Viking helmet",5500],["wig","Rainbow wig",6000],["halo","Halo",8000],["astro","Space helmet",12000],["king","The crown",25000]]),
SPECS=worn("No glasses",[["round","Round specs",0],["square","Square specs",150],["shades","Shades",400],["threed","3D glasses",500],["patch","Eyepatch",700],["aviator","Aviators",900],["heart","Heart shades",1100],["goggles","Ski goggles",1500],["stars","Star shades",1800],["mask","Secret mask",2200],["monocle","Monocle",2800],["vr","VR headset",4500],["pixel","Pixel shades",9000]]),
EXTRAS=worn("No extras",[["plaster","Plaster",0],["stud","Ear stud",250],["hoop","Gold hoop",350],["stripes","Face paint",400],["clown","Red nose",500],["gum","Bubble gum",600],["nosering","Nose ring",700],["lolly","Lollipop",800],["tash","Stick-on moustache",900],["tiger","Tiger stripes",1400],["gems","Festival gems",1600],["rose","A rose",2400]]),
NECKS=worn("Nothing",[["scarf","Scarf",0],["bandana","Neckerchief",250],["bow","Bow tie",400],["tie","Shirt and tie",600],["lei","Flower garland",800],["cape","Cape",1500],["pearls","Pearls",2000],["ruff","Ruff",2600],["chain","Gold chain",4000],["medal","Gold medal",7000]]);
const EARS=worn("Your own ears",[]),PEEPERS=worn("Your own eyes",[]),NOSES=worn("Your own nose",[]),HAIR=worn("Your own hair",[]),BEARDS=worn("Your own chin",[]),PETS=worn("No pet",[]),AURAS=worn("No aura",[]),
/* what you play with in the head sports: drawn by shared/gear.js under the same ids */BOOTS=worn("Club boots",[]),STICKS=worn("Wooden stick",[]),RACKETS=worn("House racket",[]),GLOVES=worn("Corner gloves",[]),HANDS=worn("Bare hands",[]);
BACKS[0].name="House design";FELTS[0].name="House table";
const THEMES=[
  {id:"midnight",name:"Midnight",price:0,dark:1,v:{bg:"#0d0d10",text:"#f1eee8",muted:"#8e8a85",line:"rgba(255,255,255,.1)"},back:"#0d0d10",acc:"#f1eee8"},
  {id:"daylight",name:"Sunny day",price:600,sc:"daylight",dark:0,v:{bg:"#f4f1ea",text:"#1d1b19",muted:"#6b655d",line:"rgba(0,0,0,.12)"},back:"radial-gradient(90% 60% at 80% -10%,#ffe9c2,transparent 60%),linear-gradient(#faf8f3,#eee8dc)",acc:"#e86a1f"},
  {id:"ocean",name:"Deep ocean",price:900,sc:"ocean",dark:1,v:{bg:"#06192b",text:"#e8f4ff",muted:"#8fb3cf",line:"rgba(120,200,255,.18)"},back:"radial-gradient(90% 60% at 20% -10%,#0f4c75,transparent 65%),radial-gradient(70% 50% at 100% 100%,#0b3a5c,transparent 70%),#06192b",acc:"#4fc3f7"},
  {id:"forest",name:"Firefly forest",price:900,sc:"forest",dark:1,v:{bg:"#0c1a12",text:"#eef7ea",muted:"#9bb89a",line:"rgba(160,230,150,.16)"},back:"radial-gradient(80% 60% at 80% -10%,#1f4d2e,transparent 65%),#0c1a12",acc:"#8fe388"},
  {id:"sunset",name:"Sunset strip",price:1600,sc:"sunset",dark:1,v:{bg:"#1b0d1f",text:"#fff1ea",muted:"#d7a9b4",line:"rgba(255,170,140,.2)"},back:"radial-gradient(90% 55% at 50% -15%,#ff7e5f,transparent 60%),radial-gradient(80% 60% at 100% 0%,#9b2d6b,transparent 70%),#1b0d1f",acc:"#ff9e6d"},
  {id:"neon",name:"Neon city",price:2500,sc:"neon",dark:1,v:{bg:"#07021a",text:"#f5ecff",muted:"#a99ccf",line:"rgba(255,43,214,.28)"},back:"linear-gradient(rgba(34,229,255,.06) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgba(255,43,214,.06) 1px,transparent 1px) 0 0/40px 40px,radial-gradient(80% 50% at 50% -10%,#3a1466,transparent 70%),#07021a",acc:"#ff2bd6"},
  {id:"royal",name:"Opening night",price:5000,sc:"royal",dark:1,v:{bg:"#120c03",text:"#f8ecd0",muted:"#b9a27a",line:"rgba(216,178,106,.3)"},back:"radial-gradient(80% 50% at 50% -10%,rgba(216,178,106,.35),transparent 70%),repeating-linear-gradient(45deg,rgba(216,178,106,.03) 0 2px,transparent 2px 22px),#120c03",acc:"#d8b26a"},
  {id:"aurora",name:"Aurora",price:8000,sc:"aurora",dark:1,v:{bg:"#050b16",text:"#effaff",muted:"#9fb7c9",line:"rgba(120,255,210,.18)"},back:"radial-gradient(60% 40% at 20% 0%,rgba(80,255,180,.35),transparent 70%),radial-gradient(60% 40% at 70% 5%,rgba(150,90,255,.35),transparent 70%),radial-gradient(50% 30% at 90% 30%,rgba(60,200,255,.25),transparent 70%),#050b16",acc:"#5effc0"},
  {id:"snow",name:"Snowed in",price:1800,sc:"snow",dark:1,v:{bg:"#14213a",text:"#f2f8ff",muted:"#a9bfd6",line:"rgba(190,220,255,.18)"},back:"linear-gradient(#152238,#3d5f88)",acc:"#bfe4ff"},
  {id:"blossom",name:"Cherry blossom",price:2200,sc:"blossom",dark:1,v:{bg:"#26132c",text:"#fff0f6",muted:"#d9afc4",line:"rgba(255,180,215,.2)"},back:"linear-gradient(#2a1630,#99506a)",acc:"#ff9ec4"},
  {id:"candy",name:"Sweet shop",price:2800,sc:"candy",dark:1,v:{bg:"#321642",text:"#fff2fa",muted:"#dcb3d6",line:"rgba(255,180,230,.22)"},back:"linear-gradient(#3a1a4e,#d670a0)",acc:"#ff8fc4"},
  {id:"haunted",name:"Haunted castle",price:3500,sc:"haunted",dark:1,v:{bg:"#0f0a1c",text:"#f4ecff",muted:"#a99cc4",line:"rgba(190,150,255,.18)"},back:"linear-gradient(#0b0716,#3d2060)",acc:"#ffc23f"},
  {id:"arcade",name:"Arcade machine",price:4500,sc:"arcade",dark:1,v:{bg:"#050812",text:"#eafff0",muted:"#8fb8a0",line:"rgba(57,255,20,.2)"},back:"#050812",acc:"#39ff14"},
  {id:"volcano",name:"Volcano",price:7000,sc:"volcano",dark:1,v:{bg:"#160708",text:"#fff0e6",muted:"#cf9f8c",line:"rgba(255,140,80,.2)"},back:"linear-gradient(#140609,#7a2814)",acc:"#ff8a2e"},
  {id:"space",name:"Deep space",price:10000,sc:"space",dark:1,v:{bg:"#07061a",text:"#f1efff",muted:"#a7a2cf",line:"rgba(170,150,255,.18)"},back:"#07061a",acc:"#b79bff"}];
const KITS=[
  {id:"nation",name:"National colours",price:0},
  {id:"crimson",name:"Crimson",price:400,kit:"#c62828",trim:"#ffffff"},
  {id:"sky",name:"Sky blue",price:400,kit:"#4fc3f7",trim:"#0d47a1"},
  {id:"tangerine",name:"Tangerine",price:600,kit:"#ff7a1a",trim:"#1a1a1a"},
  {id:"mono",name:"Monochrome",price:900,kit:"#16181d",trim:"#ffffff"},
  {id:"mint",name:"Mint",price:1200,kit:"#3ddc97",trim:"#0b3d2a"},
  {id:"gold",name:"Gold rush",price:2500,kit:"#e3b21c",trim:"#3b2a00"},
  {id:"neon",name:"Neon",price:3500,kit:"#39ff14",trim:"#101010"},
  {id:"royal",name:"Royal",price:5000,kit:"#5b1a99",trim:"#ffd54f"}];
const BOARDS=[
  {id:"house",name:"House set",price:0},
  {id:"tournament",name:"Tournament",price:500,light:"#eeeed2",dark:"#769656",frame:"linear-gradient(145deg,#3d4b33,#26301f)",red:["#e63b2e","#8a1a12"],blk:["#2a2a30","#0a0a0c"]},
  {id:"walnut",name:"Club walnut",price:700,light:"#f0d9b5",dark:"#b58863",frame:"linear-gradient(145deg,#5a3a22,#3a2414)",red:["#c0392b","#6e1a12"],blk:["#2b1d14","#0f0905"]},
  {id:"ice",name:"Ice",price:900,light:"#dee3e6",dark:"#8ca2ad",frame:"linear-gradient(145deg,#3c4a56,#232c35)",red:["#4fa3d1","#1d5a7a"],blk:["#2c3440","#10151b"]},
  {id:"marble",name:"Marble",price:1500,light:"#ece9e4",dark:"#9a958f",frame:"linear-gradient(145deg,#6d6a66,#3e3c39)",red:["#f4efe6","#b8ae9c"],blk:["#2b2b33","#0b0b0e"]},
  {id:"candy",name:"Candy",price:2000,light:"#ffe3f1",dark:"#ff8fc4",frame:"linear-gradient(145deg,#ff5fa8,#c2367a)",red:["#5ee6b8","#1f8f6a"],blk:["#8e5cf7","#4a2a9a"]},
  {id:"forest",name:"Woodland",price:1100,light:"#e6e8c8",dark:"#5f8a4a",frame:"linear-gradient(145deg,#4a331f,#2a1c10)",red:["#d9822b","#8a4a10"],blk:["#2f4a2a","#14240f"]},
  {id:"lava",name:"Lava",price:2600,light:"#f2a65a",dark:"#7a1f14",frame:"linear-gradient(145deg,#2a0f0c,#0f0605)",red:["#ffd23f","#b0700a"],blk:["#1c1214","#050304"]},
  {id:"space",name:"Deep space",price:4500,light:"#5a5a9c",dark:"#1d1b46",frame:"linear-gradient(145deg,#0b0a22,#3a2f7d)",red:["#8ff0ff","#2f8fa8"],blk:["#b06bff","#5a2f9a"]},
  {id:"neon",name:"Neon",price:3500,light:"#262a52",dark:"#11132c",frame:"linear-gradient(145deg,#ff2bd6,#22e5ff)",red:["#22e5ff","#0a7f8f"],blk:["#ff2bd6","#8a0f74"],glow:1},
  {id:"royal",name:"Royal gold",price:6000,light:"#f6e7b4",dark:"#7a4b12",frame:"linear-gradient(145deg,#f3d89a,#9c7428)",red:["#f2c94c","#9a6b00"],blk:["#9b1b30","#4a0a15"],gold:1}];

/* ---------- the big restock: everything here also wears a "New" ribbon and fills the shop's New in window (NEW) ---------- */
const NEW={},stock=(c,L,A)=>{NEW[c]=A.map(x=>x.id);L.push(...A)};
stock("av",AVATARS,[
  {id:"toast",name:"Slice of Toast",price:650,type:"robot",shirt:"#d9a05a",bg:"#5a3414"},
  {id:"pig",name:"Lord Trotter",price:1300,type:"cat",shirt:"#e07f9a",bg:"#5a2438"},
  {id:"cactus",name:"Spike",price:1700,type:"robot",shirt:"#38803c",bg:"#6a3f1c"},
  {id:"monkey",name:"Cheeky",price:2100,type:"fox",shirt:"#5e3a22",bg:"#2a4a1c"},
  {id:"gnome",name:"Gary the Gnome",price:2700,skin:"#f1c7a3",hair:"#f0ece4",hs:"long",hat:"wizard",acc:"longbeard",shirt:"#d62839",bg:"#1f4a2a"},
  {id:"detective",name:"Inspector Tweed",price:3300,skin:"#f6d2b8",hair:"#4a3020",hs:"short",hat:"cap",acc:"monocle",shirt:"#8a6a42",bg:"#24343a"},
  {id:"owl",name:"Professor Hoot",price:3800,type:"fox",shirt:"#7a4e2e",bg:"#1a2444"},
  {id:"snowman",name:"Frosty Fred",price:4600,type:"robot",shirt:"#bcd3e6",bg:"#1d3d66"},
  {id:"pumpkin",name:"Jack",price:5200,type:"robot",shirt:"#c25a0e",bg:"#2a1240"},
  {id:"shark",name:"Finn",price:8500,type:"fox",shirt:"#557a96",bg:"#06304a"},
  {id:"mermaid",name:"Coral",price:11000,skin:"#e3a77c",hair:"#17a398",hs:"long",acc:"pearls",shirt:"#17a398",bg:"#0c3f5a"},
  {id:"unicorn",name:"Sparkles",price:20000,type:"cat",shirt:"#cfc4de",bg:"#5a2a8a"}]);
{const W=(c,L,A)=>stock(c,L,A.map(([id,name,price])=>({id,name,price})));
W("ht",HATS,[["laurel","Winner's wreath",3400],["fez","Fez",950],["sailor","Sailor's cap",850],["cone","Traffic cone",1300],["plant","Pot plant",1800],["sombrero","Sombrero",2400],["shroom","Toadstool",2900],["duck","Rubber duck",3800],["antlers","Antlers",4500],["cake","Birthday cake",6500]]);
W("gl",SPECS,[["cateye","Cat-eye specs",650],["sleep","Sleep mask",1000],["googly","Googly eyes",1300],["flame","Flame shades",2500],["hypno","Hypno specs",3600],["visor","Laser visor",6000]]);
W("jw",EXTRAS,[["hearts","Heart cheeks",300],["whiskers","Whiskers",450],["rainbow","Rainbow paint",750],["pencil","Pencil behind the ear",350],["daisy","Daisy",850],["grass","Bit of grass",550],["snorkel","Snorkel",2000]]);
W("nk",NECKS,[["whistle","Ref's whistle",350],["bell","Cat's bell",500],["hoodie","Hoodie",900],["aloha","Holiday shirt",1200],["boa","Feather boa",1900],["amulet","Lucky amulet",3000],["snake","Pet snake",4500],["batwings","Bat wings",6500],["wings","Angel wings",9500]])}
stock("cb",BACKS,[
  {id:"ducks",name:"Rubber ducks",price:900,fg:"transparent",bg:pix(["..aaa...",".aabaa..",".aaaacc.","..aaa...","aaaaaaa.",".aaaaaa.","..aaaa.."],{a:"#ffd83a",b:"#17171d",c:"#ff8a1f"},"#1f7fb0","#1b72a0")},
  {id:"clouds",name:"Head in the clouds",price:1000,fg:"transparent",bg:pix(["...aaa...",".aaaaaaa.","aaaaaaaaa",".bbbbbbb."],{a:"#ffffff",b:"#cfe6f7"},"#6fb8ea","#64ade0")},
  {id:"cherry",name:"Cherry pick",price:1300,fg:"transparent",bg:pix(["...c.c.","..c..c.",".c...c.","aaa.aaa","abaaaba","aaa.aaa"],{a:"#e0243c",b:"#ffb0bc",c:"#3a8a3c"},"#fbeee0","#f4e2d0")},
  {id:"shrooms",name:"Toadstools",price:1500,fg:"transparent",bg:pix(["..aaa..",".abaaa.","aaaabaa","aaaaaaa","..ccc..","..ccc.."],{a:"#e0342c",b:"#ffffff",c:"#f6e6c8"},"#1f4a2c","#1a4026")},
  {id:"cats",name:"Midnight cats",price:1900,fg:"transparent",bg:pix(["a.....a","aa...aa","aaaaaaa","abaaaba","aaacaaa",".aaaaa."],{a:"#17141f",b:"#ffe45c",c:"#ff8aa8"},"#6b4a9e","#61428f")},
  {id:"rockets",name:"Lift-off",price:2400,fg:"transparent",bg:pix(["...a...","..aaa..","..aba..","..aaa..",".caaac.",".c.d.c.","..ded.."],{a:"#f2f6fb",b:"#3f8cff",c:"#e0342c",d:"#ff9a2e",e:"#ffe45c"},"#141a40","#111638")},
  {id:"waves",name:"Rolling waves",price:1400,bg:"radial-gradient(circle at 50% 120%,transparent 0 9px,#8fdcff 9px 11px,#1f6fa8 11px 15px,#8fdcff 15px 17px,transparent 17px) 0 0/24px 14px,#174f7c",fg:"#d8f4ff"},
  {id:"bees",name:"Honeycomb",price:2100,bg:"radial-gradient(circle at 50% 50%,#ffcf4a 0 34%,#c8821a 36% 46%,transparent 47%) 0 0/16px 18px,radial-gradient(circle at 50% 50%,#ffc02e 0 34%,#c8821a 36% 46%,transparent 47%) 8px 9px/16px 18px,#8a5210",fg:"#3b2406"},
  {id:"unis",name:"Unicorn dreams",price:3200,bg:"linear-gradient(150deg,#ffd0ec,#cdb8ff 35%,#a8e4ff 65%,#c8ffdf)",fg:"#8a4ac0"},
  {id:"lightning",name:"Lightning",price:4800,fg:"transparent",bg:pix(["...aaa.","..aaa..",".aaa...","aaaaaa.","..aaa..",".aaa...",".aa....","a......"],{a:"#ffe45c"},"#1b1440","#241a55")},
  {id:"holo",name:"Hologram",price:12000,bg:"conic-gradient(from 30deg at 50% 50%,#ff9ae0,#ffe08a,#9affc8,#8ad0ff,#c8a0ff,#ff9ae0),#8ad0ff",fg:"#ffffff"}]);
stock("fe",FELTS,[
  {id:"mint",name:"Mint choc",price:700,a:"#5fae8c",b:"#1f4a3a"},{id:"rose",name:"Dusty rose",price:1000,a:"#b0607a",b:"#4f1f32"},{id:"slate",name:"Rainy slate",price:1300,a:"#56708a",b:"#1f2c3a"},{id:"copper",name:"Copper",price:2000,a:"#b0623a",b:"#4a2010"},
  {id:"royalblue",name:"Royal blue",price:2300,a:"#2c49c0",b:"#0e1a56"},{id:"lavender",name:"Lavender",price:2800,a:"#8a78c8",b:"#38295e"},{id:"midnight",name:"Midnight club",price:5000,a:"#26306a",b:"#070a1e"},{id:"goldroom",name:"The gold room",price:10000,a:"#b8902e",b:"#4a3208"}]);
stock("bs",BOARDS,[
  {id:"mint",name:"Mint",price:650,light:"#e6f6ec",dark:"#6fb894",frame:"linear-gradient(145deg,#2f6a50,#1a4030)",red:["#ff7a6a","#a83a2e"],blk:["#1f4a3a","#0c241b"]},
  {id:"choc",name:"Chocolate box",price:800,light:"#e8cfae",dark:"#6b3f24",frame:"linear-gradient(145deg,#4a2814,#241006)",red:["#f6e6cc","#b89a70"],blk:["#3a1c0c","#1a0a04"]},
  {id:"lavender",name:"Lavender",price:1000,light:"#efeafc",dark:"#9a86cc",frame:"linear-gradient(145deg,#5a4a8a,#35295a)",red:["#f0a0c8","#a84f80"],blk:["#4a3a80","#221840"]},
  {id:"pitch",name:"Football pitch",price:1400,light:"#6fbf5a",dark:"#4a9a3c",frame:"linear-gradient(145deg,#f4f8f0,#b8c4b0)",red:["#e0342c","#8a1a14"],blk:["#2f5fd0","#16307a"]},
  {id:"desert",name:"Desert sands",price:1700,light:"#f6e2b4",dark:"#cf9a54",frame:"linear-gradient(145deg,#8a5426,#4a2a10)",red:["#1fa8a0","#0c5a56"],blk:["#7a3018","#3a1408"]},
  {id:"cherry",name:"Cherry blossom",price:2200,light:"#fff0f5",dark:"#e8a0b8",frame:"linear-gradient(145deg,#5a2f3c,#2f141c)",red:["#ff6f9a","#b03060"],blk:["#4a2a34","#1f0f14"]},
  {id:"emerald",name:"Emerald city",price:3800,light:"#c8f0d8",dark:"#1f8a5a",frame:"linear-gradient(145deg,#ffd76a,#a87a1c)",red:["#ffd23f","#a87708"],blk:["#0c4a30","#052418"]},
  {id:"obsidian",name:"Obsidian",price:9000,light:"#4a4a58",dark:"#1a1a22",frame:"linear-gradient(145deg,#d8b26a,#5a4210)",red:["#e8364f","#7a1020"],blk:["#0b0b10","#000000"],gold:1}]);
stock("kit",KITS,[
  {id:"claret",name:"Claret",price:450,kit:"#6e1a34",trim:"#8fd0f0"},{id:"forest",name:"Forest",price:500,kit:"#1f6a3a",trim:"#ffffff"},{id:"lilac",name:"Lilac",price:650,kit:"#b9a0f0",trim:"#3a2470"},{id:"bubblegum",name:"Bubblegum",price:750,kit:"#ff8ac0",trim:"#ffffff"},{id:"zebra",name:"Zebra",price:1000,kit:"#f6f4ee",trim:"#111114"},
  {id:"bee",name:"Bumblebee",price:1400,kit:"#ffc81f",trim:"#17141a"},{id:"teal",name:"Deep teal",price:1800,kit:"#0f6f74",trim:"#ffb04a"},{id:"lava",name:"Lava",price:2800,kit:"#2a0c0a",trim:"#ff6a1f"},{id:"ice",name:"Ice cold",price:4200,kit:"#d8f2ff",trim:"#2f8fd0"},{id:"blackgold",name:"Black and gold",price:7500,kit:"#0f0f14",trim:"#e8bf4a"}]);
/* the burst across the screen when you win: shared/cheers.js draws them, shared/eg.js sets them off */
const CHEERS=[{id:"confetti",name:"Confetti",price:0}];
stock("ch",CHEERS,[["balloons","Balloons",400],["hearts","Hearts",500],["bubbles","Bubbles",600],["petals","Petals",800],["flakes","Snowfall",900],["pizza","Pizza party",1100],["ducks","Raining ducks",1500],["stars","Shooting stars",2000],["ghosts","Ghost train",2400],["coins","Jackpot",3500],["disco","Disco",4800],["fireworks","Fireworks",6500],["rainbow","Rainbow",9000],["dragon","The dragon",25000]].map(([id,name,price])=>({id,name,price})));
stock("th",THEMES,[
  {id:"rainy",name:"Rainy night in",price:1200,sc:"rainy",dark:1,v:{bg:"#101722",text:"#eef4fb",muted:"#9db0c4",line:"rgba(150,190,230,.18)"},back:"linear-gradient(#101722,#2a3a50)",acc:"#ffc46a"},
  {id:"harbour",name:"Lighthouse",price:2000,sc:"harbour",dark:1,v:{bg:"#0a1626",text:"#f0f6ff",muted:"#9ab2cc",line:"rgba(140,190,240,.18)"},back:"linear-gradient(#0a1626,#24466a)",acc:"#ffe08a"},
  {id:"railway",name:"Night train",price:2600,sc:"railway",dark:1,v:{bg:"#141026",text:"#f5f0ff",muted:"#b0a4cc",line:"rgba(190,160,240,.18)"},back:"linear-gradient(#141026,#4a2f5e)",acc:"#ffb45a"},
  {id:"desert",name:"Desert moon",price:3200,sc:"desert",dark:1,v:{bg:"#150f28",text:"#fff4e4",muted:"#c4a9b4",line:"rgba(255,200,150,.18)"},back:"linear-gradient(#150f28,#7a4454)",acc:"#ffc27a"},
  {id:"stadium",name:"Floodlights",price:4000,sc:"stadium",dark:1,v:{bg:"#07121c",text:"#f0fff4",muted:"#98b8a8",line:"rgba(160,240,190,.18)"},back:"linear-gradient(#07121c,#1f5a34)",acc:"#7df08a"},
  {id:"dino",name:"Lost valley",price:6000,sc:"dino",dark:1,v:{bg:"#0c1c1a",text:"#f2ffee",muted:"#a0c0a4",line:"rgba(170,230,160,.18)"},back:"linear-gradient(#0c1c1a,#4a7a4a)",acc:"#b8f07a"}]);
for(const c in NEW)delete NEW[c];/* everything above has been in long enough: only what comes next is New in */
/* the superhero restock (December 2026): six heroes of our own, parts of faces, and things to play with */
stock("av",AVATARS,[{id:"kettle",name:"Captain Kettle",price:1900,shirt:"#e0342c",bg:"#1f3f6a"},{id:"badger",name:"Midnight Badger",price:3000,shirt:"#3a3e4c",bg:"#1a2038"},{id:"drizzle",name:"Doctor Drizzle",price:3600,shirt:"#24406a",bg:"#3a4a60"},{id:"comet",name:"Comet Kid",price:4800,shirt:"#1f7fd0",bg:"#20104a"},{id:"volt",name:"Lady Voltage",price:6000,shirt:"#7a45d6",bg:"#2a1a5a"},{id:"granite",name:"Granite",price:9500,shirt:"#c9742e",bg:"#3a2a24"}]);
{const W=(c,L,A)=>stock(c,L,A.map(([id,name,price])=>({id,name,price})));
W("ht",HATS,[["heroh","Hero's helmet",2300],["cowl","Beetle cowl",3300],["flameh","Hair on fire",7000]]);W("gl",SPECS,[["hmask","Hero mask",800],["laser","Laser eyes",5500]]);W("nk",NECKS,[["suit","Hero suit",1400],["boltsuit","Lightning suit",2600]]);
W("er",EARS,[["pig","Pig ears",300],["bear","Bear ears",400],["mouse","Mouse ears",500],["elf","Elf ears",600],["floppy","Floppy ears",750],["fox","Fox ears",900],["panda","Panda ears",1000],["cow","Cow ears and horns",1200],["wolf","Wolf ears",1500],["koala","Koala ears",1700],["goblin","Goblin ears",2200],["eleph","Elephant ears",2800],["finned","Fish fins",3600]]);
W("ey",PEEPERS,[["pig","Piggy eyes",300],["goat","Goat eyes",500],["cat","Cat eyes",650],["big","Big shiny eyes",800],["love","Heart eyes",950],["owl","Owl eyes",1200],["starry","Star eyes",1500],["gecko","Gecko eyes",1800],["hero","Hero eyes",2300],["alien","Alien eyes",2700],["robot","Robot eyes",3400],["cyclops","Just the one eye",5000]]);
W("ns",NOSES,[["pig","Pig snout",300],["dog","Dog nose",400],["button","Button nose",450],["cat","Cat nose",600],["carrot","Carrot",700],["duck","Duck bill",950],["glow","Glowing nose",1100],["witch","Witch's nose",1300],["fib","Fibber's nose",1600],["toucan","Toucan beak",2200],["croc","Croc snout",2900],["trunk","Elephant trunk",3800],["gold","Solid gold nose",10000]]);
W("bt",BOOTS,[["white","White classics",250],["neon","Neon pair",400],["odd","Odd boots",650],["welly","Wellies",800],["flash","Lightning boots",1000],["leopard","Leopard print",1400],["clown","Clown shoes",1700],["slipper","Bunny slippers",2000],["galaxy","Galaxy boots",2500],["roller","Roller boots",3000],["flame","Boots on fire",3800],["winged","Winged boots",5500],["rocket","Rocket boots",8500],["gold","Solid gold boots",14000]]);
W("hs",STICKS,[["black","Carbon black",250],["white","Blue tape",400],["broom","Old broom",550],["bag","Baguette",900],["candy","Candy cane",1100],["bone","Big old bone",1500],["ice","Icicle",2000],["tent","Tentacle",2700],["guitar","Electric guitar",3600],["flame","Stick on fire",4500],["beam","Light stick",7500],["gold","Solid gold stick",14000]]);
W("rk",RACKETS,[["wood","Old wooden one",250],["black","Black and gold",450],["neon","Neon racket",600],["swat","Fly swatter",800],["pan","Frying pan",1200],["waffle","Waffle",1500],["heart","Heart racket",1900],["lolly","Giant lollipop",2400],["web","Spider's web",3000],["banjo","Banjo",3700],["beam","Light racket",7500],["gold","Solid gold racket",14000]]);
W("gv",GLOVES,[["black","Black and red",250],["white","White and blue",400],["mitten","Winter mittens",600],["oven","Oven gloves",850],["leopard","Leopard print",1300],["cactus","Cactus gloves",1700],["cat","Cat paws",2100],["claw","Lobster claws",2700],["iron","Iron fists",3600],["flame","Fists of fire",4500],["hero","Hero gloves",6000],["gold","Solid gold gloves",14000]]);
W("hw",HANDS,[["red","Red wristbands",200],["rainbow","Rainbow wristbands",450],["rubber","Washing-up gloves",600],["foam","Foam finger",950],["bear","Bear paws",1500],["green","Zombie hands",1800],["bones","Bony hands",2300],["bling","Gold rings",3000],["robot","Robot hands",3900],["hero","Hero hands",5000],["gold","Solid gold hands",14000]])}
stock("kit",KITS,[{id:"heroic",name:"Truth and capes",price:1100,kit:"#1f4fc0",trim:"#ff3a3a"},{id:"badgerkit",name:"Midnight crew",price:1600,kit:"#24262f",trim:"#f6f7fa"}]);
/* hair, beards, pets, auras and outfits (December 2026) */
{const W=(c,L,A)=>stock(c,L,A.map(([id,name,price])=>({id,name,price})));
W("hr",HAIR,[["crew","Short and tidy",150],["bowl","Bowl cut",300],["curtain","Curtains",400],["bob","Sharp bob",500],["quiff","Big quiff",650],["curly","Curls",750],["bun","Top bun",850],["long","Long and flowing",950],["pigtail","Pigtails",1050],["emo","Moody fringe",1200],["flat","Flat top",1350],["spikes","Spikes",1500],["buns","Space buns",1700],["mullet","Mullet",1900],["dreads","Dreadlocks",2100],["afro","Afro",2400],["mohawk","Mohawk",2700],["pomp","Rocker",3300],["ice","Frozen solid",4500],["unih","Unicorn mane",8000]]);
W("ms",BEARDS,[["pencil","Pencil moustache",250],["milk","Milk moustache",350],["goat","Goatee",450],["handle","Handlebar",600],["chops","Mutton chops",750],["walrus","Walrus",900],["full","Full beard",1000],["fu","Long and thin",1300],["braid","Viking braids",1900],["pirateb","Beard with beads",2300],["wizz","Wizard's beard",2800],["icicle","Beard of ice",3900],["candyb","Rainbow beard",5000]]);
W("pt",PETS,[["duckling","Duckling",600],["mouse","Mouse with cheese",800],["bee","Bumblebee",950],["slime","Slime",1200],["cat","Black cat",1500],["hog","Hedgehog",1700],["parrot","Parrot",2200],["ghost","Little ghost",2700],["robo","Pocket robot",3500],["ufo","Tiny UFO",4800],["drake","Baby dragon",7500],["tinyuni","Baby unicorn",11000]]);
W("au",AURAS,[["bubble","Bubbles",500],["love","Hearts",700],["stars","Stars",900],["glow","Golden glow",1400],["storm","Lightning",2000],["shade","Shadow",2600],["rays","Sunburst",3200],["prism","Rainbow",5000],["fire","On fire",9000]]);
W("nk",NECKS,[["jersey","Striped shirt",700],["dung","Dungarees",850],["pyjama","Pyjamas",950],["knit","Winter jumper",1100],["leather","Leather jacket",2400],["tux","Dinner jacket",3000],["armour","Suit of armour",5200],["space","Space suit",6800]])}
for(const c in NEW)NEW[c]=new Set(NEW[c]);
/* ---------- earned, never sold (owner's request): the only way to get these is to do something in a game. need: {n} that many achievements altogether, or {g: "game.achievement ...", k} at least k of those (all of them
   without k), read live from the achievements (eg.ach), so what somebody did long ago counts and nothing has to be handed out. txt says what to do; go is the game to play. Never put a price on one ---------- */
const HEADS=["basketball","tennis","hockey","volleyball","boxing"],inAll=a=>HEADS.map(g=>g+"."+a).join(" ");
const earn=(c,L,A)=>L.push(...A.map(([id,name,txt,need,go,x])=>Object.assign({id,name,price:0,earn:need,txt,go},x)));
earn("nk",NECKS,[["rosette","First rosette","Get 10 achievements in any games",{n:10}],["ermine","Royal robe","Get 150 achievements in any games",{n:150}],["belt","Championship belt","Win the Legends League in Head Boxing",{g:"boxing.t3"},"boxing"],["net","The cut-down net","Win the Legends League in Head Basketball",{g:"basketball.t3"},"basketball"],["volley","Volleyball garland","Win the Gold League in Head Volleyball",{g:"volleyball.t2"},"volleyball"],["tape","Master's tape","Finish all 30 levels of Button Box",{g:"buttonbox.l30"},"buttonbox"]]);
earn("ht",HATS,[["trophy","The big cup","Get 100 achievements in any games",{n:100}],["goldboot","Golden boot","Win the Legends League in Noggin League",{g:"noggin.legend"},"noggin"],["tennis","Match ball","Win the Legends League in Head Tennis",{g:"tennis.t3"},"tennis"],["galea","Champion's helm","Win the Imperial Games in Sand & Steel",{g:"sandsteel.imperial"},"sandsteel"],["miner","Mo's lamp","Finish all twenty levels of Short Fuse",{g:"shortfuse.all"},"shortfuse"],["doughnut","Glazed crown","Get three stars on 15 levels of Dough Rings",{g:"doughrings.d3"},"doughrings"],["press","Press pass","Finish the Daily seven days in a row",{g:"daily.week"},"daily"],["starcrown","Crown of stars","Score 720 on Hard in Elira's Star Signs",{g:"starsigns.hard"},"starsigns"],["planets","Little orbit","Smash two suns together in Little Bang",{g:"littlebang.bang"},"littlebang"]]);
earn("gl",SPECS,[["goalie","Goalie mask","Win the Legends League in Head Hockey",{g:"hockey.t3"},"hockey"],["beak","Plague doctor","Win Contagion on Hard",{g:"contagion.hard"},"contagion"]]);
earn("jw",EXTRAS,[["shiner","A proper shiner","Get knocked down in Head Boxing and still win",{g:"boxing.up"},"boxing"],["dart","One hundred and eighty","Score 180 with three darts in Double Top",{g:"darts.max"},"darts"]]);
earn("av",AVATARS,[["goat","The GOAT","Win the Legends League in all six head sports",{g:"noggin.legend "+inAll("t3")},"",{type:"cat",shirt:"#e0ac34",bg:"#4a3208"}]]);
earn("ch",CHEERS,[["trophies","Trophy shower","Win the Gold League in three head sports (any title counts in Noggin League)",{g:"noggin.champ "+inAll("t2"),k:3}]]);
earn("th",THEMES,[["hall","Hall of fame","Get 50 achievements in any games",{n:50},"",{sc:"hall",dark:1,v:{bg:"#170c12",text:"#fff6e4",muted:"#c9ad98",line:"rgba(255,215,140,.2)"},back:"linear-gradient(#170c12,#3a1c10)",acc:"#ffcf4a"}]]);
earn("kit",KITS,[["unbeaten","Unbeaten","Win a league without losing in any head sport",{g:"noggin.unbeaten "+inAll("flaw"),k:1},"",{kit:"#f7f3e6",trim:"#d9a62c"}],["ringside","Ring season","Win the pro championship in Prospect",{g:"prospect.ring"},"prospect",{kit:"#3a1060",trim:"#ffcf4a"}]]);
earn("cb",BACKS,[["banners","Every banner bows","Win a campaign in Banner War",{g:"bannerwar.camp"},"bannerwar",{bg:"#7a1424",fg:"transparent"}],["bingo","Rod's own deck","Beat Rod on Hard in Rod's Bingo",{g:"rodsbingo.rodh"},"rodsbingo",{bg:"#1f6a8a",fg:"transparent"}]]);
earn("fe",FELTS,[["ink","King of Ink","Defeat the Ink King in Ink Legion",{g:"inklegion.king"},"inklegion",{a:"#3a3a48",b:"#0a0a10"}],["prince","Merchant Prince","Reach the Merchant Prince ending in Wayfarer",{g:"wayfarer.prince"},"wayfarer",{a:"#a8582a",b:"#3a180c"}]]);
earn("bs",BOARDS,[["forged","Forged","Make the 2048 tile in 2048",{g:"2048.win"},"2048",{light:"#e8b06a",dark:"#4a2a1c",frame:"linear-gradient(145deg,#8a8f98,#2a2d34)",red:["#ff9a3a","#b8420c"],blk:["#4a5058","#14161a"]}]]);

/* ---------- card backs drawn like real ones: a coloured ground, a fine pattern, a double frame with turned corners and a medallion of fine lines or a little picture.
   ART: id:[light, dark, line colour, pattern, middle]; the middle is a number (petals of the fine-line rose) or a key of EM (rows of letters and their colours). Made only when somebody looks at it ---------- */
const EM={hearts:[[".aa.aa.","aabaaaa","aaaaaaa",".aaaaa.","..aaa..","...a..."],{a:"#ff4f7a",b:"#ffe0e8"}],pizza:[["ccccccccc","caaaaaaac",".abbaaaa.",".abbaaba.","..aaaaa..","..aabba..","...aba...","...aaa...","....a...."],{a:"#ffd257",b:"#d3263a",c:"#b5652a"}],paws:[["..a...a..",".aa...aa.","..a.a.a..","a..aaa..a","aa.....aa","a..aaa..a","..aaaaa..",".aaaaaaa.",".aaa.aaa."],{a:"#ffe0bc"}],spooks:[["..aaaa..",".aaaaaa.","aabaabaa","aabaabaa","aaaaaaaa","aaacaaaa","aaaaaaaa","aa.aa.aa"],{a:"#f4f8ff",b:"#1c1030",c:"#8a6ab0"}],skulls:[[".aaaaaaa.","aaaaaaaaa","abbaaabba","abbaaabba","aaaabaaaa",".aaaaaaa.","..ababa..","..ababa.."],{a:"#f6f0e0",b:"#17171d"}],fishes:[["...aaaa...","..aaaaaa.a",".abaacaaaa","aaaaacaaa.",".aaaacaaaa","..aaaaaa.a","...aaaa..."],{a:"#ff9a3c",b:"#2a0e04",c:"#ffd9a8"}],crowns:[["a...a...a","aa.aaa.aa","aaaaaaaaa","aaaaaaaaa","abacacaba","aaaaaaaaa","ddddddddd"],{a:"#ffcf4a",b:"#e8364f",c:"#5ec8ff",d:"#c8901c"}],
 ducks:[["...aaaa...","..aaaaaa..","..aabaaacc","..aaaaaccc","...aaaa...","a.aaaaaa..","aaaadddaa.","aaaddddaa.",".aaaaaaaa.","..aaaaaa.."],{a:"#ffd83a",b:"#17171d",c:"#ff8a1f",d:"#f0b01c"}],clouds:[["...aaaa.....","..aaaaaaaa..",".aaaaaaaaaa.","aaaaaaaaaaaa","abbabbbabbba",".bbbbbbbbbb."],{a:"#ffffff",b:"#c4dcf2"}],cherry:[["......cc.","....cc.c.","...c...c.","..c....c.",".aa...aa.","abaa.abaa","aaaa.aaaa",".aa...aa."],{a:"#e0243c",b:"#ffd0d8",c:"#3a8a3c"}],shrooms:[["...aaaa...",".aabbaaaa.","aaabbaabaa","aaaaaaabaa","abaaaaaaaa","..cccccc..","...cdcc...","...cccc..."],{a:"#e0342c",b:"#ffffff",c:"#f6e6c8",d:"#d9c09a"}],cats:[["a......a","aa....aa","aaaaaaaa","abbaabba","abbaabba","aaaccaaa","aaaaaaaa",".aaaaaa."],{a:"#17141f",b:"#ffe45c",c:"#ff8aa8"}],rockets:[["....a....","...aaa...","...aaa...","..abbba..","..abbba..","..aaaaa..",".caaaaac.","cc.ddd.cc","c..ded..c","....d...."],{a:"#f2f6fb",b:"#3f8cff",c:"#e0342c",d:"#ff9a2e",e:"#ffe45c"}],bees:[["..w..w....",".www.ww...",".wwwwww...","..abababa.",".aababababa","kaababababb",".aabababab.","..abababa.."],{a:"#ffcf4a",b:"#24180c",w:"#e6f6ff",k:"#24180c"}],lightning:[["....aaaa","...aaaa.","..aaaa..",".aaaaaaa","....aaa.","...aaa..","..aaa...",".aa.....","a......."],{a:"#ffe45c"}],unis:[["......a...",".....aa...","..cbbbb...",".ccbbkbb..","ccbbbbbbbb","cbbbbb.bbb","cbbbbb....",".cbbbbb..."],{a:"#ffcf4a",b:"#ffffff",c:"#ff8ac0",k:"#5a2a8a"}],moon:[["...aaaa.","..aaa...",".aaa....","aaaa....","aaaa....","aaaa....",".aaaa..a","..aaaaa.","...aaa.."],{a:"#ffe9a0"}],shell:[["...aaa...",".aababaa.","aababbaba","aababbaba","aababbaba",".abababa.","..ababa..","...aaa...","...a.a..."],{a:"#ffd0b0",b:"#ff9a7a"}]};
Object.assign(EM,{banner:[['aaaaaaaaa','abbbbbbba','abbcccbba','abbbcbbba','abcccccba','abbbcbbba','abbccccba','.abbbbba.','..abbba..','...aba...','....a....'],{a:'#ffcf4a',b:'#a01c30',c:'#fff3b0'}],bingo:[['..aaaaa..','.aabbbaa.','aabbbbbaa','abbcccbba','abbcbcbba','abbcccbba','aabbbcbaa','.aabbbaa.','..aaaaa..'],{a:'#e0342c',b:'#ffffff',c:'#24262f'}]});
const PT={lattice:c=>`<pattern id="p" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H7M0 0V7" stroke="${c}" stroke-width=".7" opacity=".45"/><circle cx="3.5" cy="3.5" r=".9" fill="${c}" opacity=".6"/></pattern>`,pin:c=>`<pattern id="p" width="4" height="10" patternUnits="userSpaceOnUse"><path d="M.5 0V10" stroke="${c}" stroke-width=".5" opacity=".5"/><path d="M2.5 0V10" stroke="${c}" stroke-width=".25" opacity=".5"/></pattern>`,dots:c=>`<pattern id="p" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.1" fill="${c}" opacity=".5"/><circle cx="6" cy="6" r="1.1" fill="${c}" opacity=".5"/></pattern>`,
 star:c=>`<pattern id="p" width="13" height="13" patternUnits="userSpaceOnUse"><path d="M3 .5l.7 1.8 1.8.7-1.8.7L3 5.5l-.7-1.8L.5 3l1.8-.7z" fill="${c}" opacity=".85"/><circle cx="9.5" cy="9" r=".6" fill="${c}"/><circle cx="10.5" cy="3" r=".35" fill="${c}"/><circle cx="4" cy="10.5" r=".4" fill="${c}"/></pattern>`,wave:c=>`<pattern id="p" width="12" height="6" patternUnits="userSpaceOnUse"><path d="M0 6a6 6 0 0 1 12 0M2 6a4 4 0 0 1 8 0M4 6a2 2 0 0 1 4 0" fill="none" stroke="${c}" stroke-width=".6" opacity=".6"/></pattern>`,comb:c=>`<pattern id="p" width="8.66" height="15" patternUnits="userSpaceOnUse"><path d="M4.33 0v2.5L0 5v5l4.33 2.5V15M4.33 2.5L8.66 5v5l-4.33 2.5" fill="none" stroke="${c}" stroke-width=".8" opacity=".65"/></pattern>`,
 plaid:c=>`<pattern id="p" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M4 0V18M0 4H18" stroke="${c}" stroke-width="4.4" opacity=".2"/><path d="M11 0V18M0 11H18" stroke="${c}" stroke-width=".9" opacity=".75"/><path d="M13.4 0V18M0 13.4H18" stroke="#fff" stroke-width=".4" opacity=".6"/></pattern>`,weave:c=>`<pattern id="p" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 0h3v3H0zM3 3h3v3H3z" fill="${c}" opacity=".13"/><path d="M0 .5h3M0 1.5h3M0 2.5h3M3 3.5h3M3 4.5h3M3 5.5h3" stroke="${c}" stroke-width=".35" opacity=".4"/></pattern>`,rays:()=>'',heart:c=>`<pattern id="p" width="11" height="11" patternUnits="userSpaceOnUse"><path d="M3 5.4C.4 3.6.6 1.4 2 1.4c.6 0 1 .5 1 .9 0-.4.4-.9 1-.9 1.400 0 1.600 2.200-1 4zM8.500 10.900C5.900 9.100 6.100 6.900 7.500 6.900c.6 0 1 .5 1 .9 0-.4.4-.9 1-.9 1.400 0 1.600 2.200-1 4z" fill="${c}" opacity=".5"/></pattern>`};
const ART={banners:['#8a1c34','#2c0612','#ffcf4a','lattice','banner'],bingo:['#2f8ab0','#0a2c40','#ffe45c','dots','bingo'],navy:["#34579e","#0e1a3a","#cfdcff","pin",12],emerald:["#24a469","#073a26","#dcf7c0","lattice",16],gold:["#ffe28f","#a06a12","#5a3606","rays",24],stars:["#333c8c","#090a26","#ffe9a0","star","moon"],tartan:["#a02a38","#3a0c1a","#ffd98a","plaid",8],carbon:["#454b57","#111318","#d0d8e4","weave",20],sunset:["#ffb45a","#c8325a","#fff0c8","rays",14],royal:["#6a2aa8","#22083e","#f6cf6a","lattice","crowns"],galaxy:["#7a2fae","#0a0626","#8ff0ff","star",30],hearts:["#d83a68","#5c0e2c","#ffd0dc","heart","hearts"],pizza:["#2f8a58","#0e3a24","#ffe08a","dots","pizza"],paws:["#a8623a","#4a2410","#ffe0bc","dots","paws"],spooks:["#5a3a94","#170c30","#d8c8ff","star","spooks"],skulls:["#3a3a48","#0a0a0f","#e8dcc0","lattice","skulls"],fishes:["#1f86ac","#06283c","#a8e8ff","wave","fishes"],crowns:["#7a2cb4","#28094a","#ffd76a","lattice","crowns"],
 ducks:["#3aa8dc","#0c4668","#e0f6ff","wave","ducks"],clouds:["#9ad4fa","#3a7fc0","#ffffff","dots","clouds"],cherry:["#fff2ec","#f0b8c0","#c02a48","heart","cherry"],shrooms:["#3a8050","#0f2e1c","#f0e6b8","dots","shrooms"],cats:["#8a62c8","#34185c","#ffe9a0","star","cats"],rockets:["#2c3c8c","#090c28","#9ad0ff","star","rockets"],waves:["#2f8ac8","#0a2c4c","#d0f2ff","wave","shell"],bees:["#ffcb45","#b06a10","#5a3206","comb","bees"],unis:["#ffc8ea","#9a8aec","#ffffff","star","unis"],lightning:["#3a2c80","#0c0828","#ffe45c","rays","lightning"],holo:["#9ae8ff","#d08aff","#ffffff","comb",36]};
/* the spirograph rose in the middle, two layers of fine line */
const rose=(n,c)=>{let o="";for(const[R,d,w,q]of[[23,.42,.55,0],[23,.42,.55,.5],[14,.5,.5,0]]){let p="";for(let i=0;i<=n*12;i++){const t=i/(n*12)*Math.PI*2,r=R*(1-d/2+d/2*Math.cos(n*t+q*Math.PI*2));p+=(i?"L":"M")+(50+r*Math.cos(t)).toFixed(1)+" "+(70+r*Math.sin(t)).toFixed(1)}o+=`<path d="${p}z" fill="none" stroke="${c}" stroke-width="${w}"/>`}return o+`<circle cx="50" cy="70" r="5.500" fill="${c}"/><circle cx="50" cy="70" r="3.200" fill="none" stroke="#000" stroke-opacity=".35" stroke-width=".8"/>`};
const pic=(k,cx,cy,w,al)=>{const[R,P]=EM[k],W=R[0].length,u=w/W;let o=`<g shape-rendering="crispEdges" opacity="${al||1}">`,x0=cx-w/2,y0=cy-R.length*u/2;R.forEach((l,y)=>{for(let x=0;x<l.length;x++)if(P[l[x]])o+=`<path d="M${(x0+x*u).toFixed(2)} ${(y0+y*u).toFixed(2)}h${(u+.06).toFixed(2)}v${(u+.06).toFixed(2)}h${(-u-.06).toFixed(2)}z" fill="${P[l[x]]}"/>`});return o+"</g>"};
function backArt(id){const[a,b,c,pt,m]=ART[id];let o=`<defs><radialGradient id="g" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><radialGradient id="m"><stop offset="0" stop-color="${shadeHex(a,1.12)}"/><stop offset="1" stop-color="${b}"/></radialGradient><linearGradient id="s" x1="0" y1="0" x2="1" y2="1"><stop offset=".3" stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".2"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient>${PT[pt](c)}</defs><rect width="100" height="140" fill="url(#g)"/>`;
  if(pt==="rays")for(let i=0;i<24;i++){const t=i/24*Math.PI*2,u=t+.13;o+=`<path d="M50 70L${(50+99*Math.cos(t)).toFixed(1)} ${(70+99*Math.sin(t)).toFixed(1)}L${(50+99*Math.cos(u)).toFixed(1)} ${(70+99*Math.sin(u)).toFixed(1)}z" fill="${c}" opacity=".17"/>`}else o+='<rect width="100" height="140" fill="url(#p)"/>';
  if(id==="holo")o+=["#ff8ad8","#ffe08a","#8affc0","#8ab8ff"].map((h,i)=>`<path d="M${-40+i*44} 140L${24+i*44} 0h22L${-18+i*44} 140z" fill="${h}" opacity=".4"/>`).join("");
  const cn=(x,y,sx,sy)=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="none" stroke="${c}" stroke-width="1"><path d="M0 15C0 7 7 0 15 0M0 10C5 10 10 5 10 0"/><circle cx="4" cy="4" r="1.500" fill="${c}"/></g>`;
  o+=`<rect x="4" y="4" width="92" height="132" rx="4" fill="none" stroke="${c}" stroke-width="1.700"/><rect x="7" y="7" width="86" height="126" rx="2.500" fill="none" stroke="${c}" stroke-width=".6"/>`+cn(9,9,1,1)+cn(91,9,-1,1)+cn(9,131,1,-1)+cn(91,131,-1,-1);
  o+=`<ellipse cx="50" cy="70" rx="32" ry="37" fill="url(#m)" stroke="${c}" stroke-width="1.700"/><ellipse cx="50" cy="70" rx="28.500" ry="33.500" fill="none" stroke="${c}" stroke-width=".55" stroke-dasharray="1.600 1.300"/>`;
  o+=typeof m==="number"?rose(m,c):pic(m,50,70,40);for(const y of[22,118])o+=typeof m==="number"?`<path d="M50 ${y-6}l3 6-3 6-3-6zM38 ${y}h7M55 ${y}h7" fill="${c}" stroke="${c}" stroke-width=".7"/>`:pic(m,50,y,13,.95)+`<path d="M32 ${y}h8M60 ${y}h8" stroke="${c}" stroke-width=".8"/>`;
  return`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 140" preserveAspectRatio="none">${o}<rect width="100" height="140" fill="url(#s)"/></svg>`).replace(/'/g,"%27")}') 50% 50%/100% 100% no-repeat,${b}`}
for(const b of BACKS)if(ART[b.id]){let v="";Object.defineProperty(b,"bg",{get:()=>v||(v=backArt(b.id)),enumerable:true});b.fg="transparent"}
/* cloth with a woven pattern, faint enough to play on: [pattern, how strong] */
const CLOTH={suits:'<path d="M9 14C4 10 5 5 8 5c1 0 1 1 1 1s0-1 1-1c3 0 4 5-1 9zM29 25l5 7-5 7-5-7zM29 5c-4 4-6 5-6 8 0 2 3 3 5 1l-1 4h4l-1-4c2 2 5 1 5-1 0-3-2-4-6-8zM9 25a3 3 0 0 0-2.500 4.500A3 3 0 1 0 8 34l-1 4h4l-1-4a3 3 0 1 0 1.500-4.500A3 3 0 0 0 9 25z"/>',damask:'<path d="M20 2c5 6 5 9 0 16-5-7-5-10 0-16zM20 22c5 6 5 9 0 16-5-7-5-10 0-16zM2 20c6-5 9-5 16 0-7 5-10 5-16 0zM22 20c6-5 9-5 16 0-7 5-10 5-16 0z"/><circle cx="0" cy="0" r="3"/><circle cx="40" cy="0" r="3"/><circle cx="0" cy="40" r="3"/><circle cx="40" cy="40" r="3"/>',dia:'<path d="M20 0L40 20 20 40 0 20zM20 5L5 20l15 15 15-15zM20 15l5 5-5 5-5-5z" fill-rule="evenodd"/>',stars:'<path d="M10 3l1.800 5.200L17 10l-5.200 1.800L10 17l-1.800-5.200L3 10l5.200-1.800zM30 24l1.500 4.500L36 30l-4.500 1.500L30 36l-1.500-4.500L24 30l4.500-1.500z"/><circle cx="30" cy="9" r="1.200"/><circle cx="9" cy="30" r="1.200"/>',waves:'<path d="M0 10q10-9 20 0t20 0v3q-10 9-20 0t-20 0zM0 30q10-9 20 0t20 0v3q-10 9-20 0t-20 0z"/>',scales:'<path d="M0 20a20 20 0 0 1 40 0h-3a17 17 0 0 0-34 0zM-20 40a20 20 0 0 1 40 0h-3a17 17 0 0 0-34 0zM20 40a20 20 0 0 1 40 0h-3a17 17 0 0 0-34 0z"/>'};
const FEP={ink:"suits",prince:"scales",blue:"waves",burgundy:"damask",charcoal:"dia",purple:"stars",teal:"scales",sand:"waves",black:"suits",crimson:"damask",mint:"scales",rose:"damask",slate:"dia",copper:"scales",royalblue:"suits",lavender:"stars",midnight:"stars",goldroom:"damask"};
for(const f of FELTS)f.pt=FEP[f.id]?`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" width="56" height="56"><g fill="#fff" opacity=".085">${CLOTH[FEP[f.id]]}</g></svg>`).replace(/'/g,"%27")}')`:"";
/* what a board is made of: grain, veins, frost or grass laid over the colours */
const TEX={wood:['.006 .07',2,'0 0 0 0 .1  0 0 0 0 .04  0 0 0 0 .01  0 0 0 .34 -.1'],marble:['.022 .05',4,'0 0 0 0 .25  0 0 0 0 .25  0 0 0 0 .3  0 0 0 1.100 -.44'],stone:['.5',2,'0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .6 -.2'],ice:['.03 .09',3,'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.300 -.5'],grass:['.55 .12',2,'0 0 0 0 .02  0 0 0 0 .16  0 0 0 0 .02  0 0 0 1 -.32']};
const BTX={forged:"stone",tournament:"stone",walnut:"wood",ice:"ice",marble:"marble",candy:"ice",forest:"wood",lava:"stone",space:"ice",royal:"marble",mint:"marble",choc:"wood",lavender:"marble",pitch:"grass",desert:"stone",cherry:"wood",emerald:"marble",obsidian:"marble"};
for(const b of BOARDS){const t=TEX[BTX[b.id]];b.tx=t?`url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320"><filter id="f" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${t[0]}" numOctaves="${t[1]}" seed="4"/><feColorMatrix values="${t[2]}"/></filter><rect width="320" height="320" filter="url(#f)"/></svg>`).replace(/'/g,"%27")}')`:""}

const CAT={
  av:{label:"Characters",key:"avatar",items:AVATARS,blurb:"Who you are: pick one ready made, or make your own. Friends see you in parties, and you can take yourself through a career in every head sport.",used:["Home page","Parties","Casino","Noggin League","Head Basketball","Head Tennis","Head Hockey","Head Volleyball","Head Boxing"]},
  ht:{label:"Hats",key:"hat",items:HATS,wear:1,blurb:"On any character, ready-made or your own. Many come in twelve colours.",used:["Wherever you see your character"]},
  gl:{label:"Glasses",key:"specs",items:SPECS,wear:1,blurb:"Specs, shades and stranger things, on any character.",used:["Wherever you see your character"]},
  jw:{label:"Extras",key:"extra",items:EXTRAS,wear:1,blurb:"Studs, face paint, a stick-on moustache.",used:["Wherever you see your character"]},
  nk:{label:"Neck",key:"neck",items:NECKS,wear:1,blurb:"Scarves, bow ties, medals and capes.",used:["Wherever you see your character"]},
  er:{label:"Ears",key:"ears",items:EARS,wear:1,blurb:"Animal ears, and a few stranger ones.",used:["Wherever you see your character"]},
  ey:{label:"Eyes",key:"eyes",items:PEEPERS,wear:1,blurb:"A new pair of eyes. They still blink.",used:["Wherever you see your character"]},
  ns:{label:"Noses",key:"nose",items:NOSES,wear:1,blurb:"Snouts, beaks and one very long fib.",used:["Wherever you see your character"]},
  hr:{label:"Hair",key:"hair",items:HAIR,wear:1,blurb:"A whole new head of hair, on anybody. Most come in twelve colours.",used:["Wherever you see your character"]},
  ms:{label:"Moustaches and beards",key:"beard",items:BEARDS,wear:1,blurb:"From a neat pencil to a beard with beads in.",used:["Wherever you see your character"]},
  pt:{label:"Pets",key:"pet",items:PETS,wear:1,blurb:"Somebody small for your shoulder.",used:["Wherever you see your character"]},
  au:{label:"Auras",key:"aura",items:AURAS,wear:1,blurb:"Something behind you, so everybody knows you are here.",used:["Wherever you see your character"]},
  bt:{label:"Football boots",key:"boots",items:BOOTS,gear:1,blurb:"For your player in Noggin League. Friends see them in parties too.",used:["Noggin League"]},
  hs:{label:"Hockey sticks",key:"stick",items:STICKS,gear:1,blurb:"For Head Hockey. They all hit the same.",used:["Head Hockey"]},
  rk:{label:"Rackets",key:"racket",items:RACKETS,gear:1,blurb:"For Head Tennis. Yes, one is a frying pan.",used:["Head Tennis"]},
  gv:{label:"Boxing gloves",key:"gloves",items:GLOVES,gear:1,blurb:"For Head Boxing. No extra punch, just extra style.",used:["Head Boxing"]},
  hw:{label:"Hands",key:"hands",items:HANDS,gear:1,blurb:"Wristbands, gloves and a giant foam finger.",used:["Head Basketball","Head Volleyball"]},
  th:{label:"Themes",key:"theme",items:THEMES,blurb:"A moving scene behind the home page and the shop.",used:["Home page","Shop"]},
  kit:{label:"Kit",key:"kit",items:KITS,blurb:"Headband, helmet, glove and gear colours for your player in the head sports games.",used:["Head Basketball","Head Tennis","Head Hockey","Head Volleyball","Head Boxing"]},
  cb:{label:"Card backs",key:"back",items:BACKS,blurb:"The back of every card you deal. House design keeps each game's own.",used:["Solitaire","Gin Rummy","Shed","Cheat","Cambio","Blackjack","Hold'em"]},
  ch:{label:"Win party",key:"cheer",items:CHEERS,blurb:"What bursts across the screen when you win, in nearly every game.",used:["Every win, in nearly every game"]},
  fe:{label:"Table felt",key:"felt",items:FELTS,blurb:"The cloth under your cards. House table keeps each game's own.",used:["Solitaire","Gin Rummy","Shed","Cheat","Cambio","Blackjack","Hold'em"]},
  bs:{label:"Board sets",key:"board",items:BOARDS,blurb:"Squares, frame and pieces for the board games.",used:["Chess","Checkers"]}};
const USES={wonderkid:["av"],solitaire:["cb","fe"],rummy:["cb","fe"],shed:["cb","fe"],cheat:["cb","fe"],cambio:["cb","fe"],chess:["bs"],checkers:["bs"],basketball:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","hw","kit"],tennis:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","rk","kit"],hockey:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","hs","kit"],volleyball:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","hw","kit"],boxing:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","gv","kit"],noggin:["av","ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au","bt"]};
const FELTPANEL={solitaire:["#app",860],rummy:["#app",900]};
const BACKSEL={solitaire:".card .bk",rummy:".back .f",shed:".card.back",cheat:".card.back",cambio:".card.bk,.bk"};

/* ---------- the wallet (shared with the casino) ---------- */
const KEY="rio-casino-v1",WIN_BONUS=25,DAY_CAP=600;
/* Creator mode: unlimited play chips on this device only. On with ?creator=<pass>, off with ?creator=off. */
const CREATOR_HASH=3650552491,FULL=1e9;
function fnv(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
const CREATOR_CODES=[3650552491,3049810306];
function creatorSet(on){try{const raw=()=>{try{return JSON.parse(localStorage.getItem(KEY))||null}catch(e){return null}};
  if(!on){const w=raw(),prev=+localStorage.getItem("eg.creator.prev");if(w&&localStorage.getItem("eg.creator")==="1"){w.bal=isFinite(prev)&&prev>=0?prev:1000;localStorage.setItem(KEY,JSON.stringify(w))}localStorage.removeItem("eg.creator");localStorage.removeItem("eg.creator.prev")}
  else{if(localStorage.getItem("eg.creator")!=="1"){const w=raw();localStorage.setItem("eg.creator.prev",String(w&&typeof w.bal==="number"?w.bal:1000))}localStorage.setItem("eg.creator","1")}}catch(e){}}
(function(){try{const u=new URL(location.href),v=u.searchParams.get("creator");if(v==null)return;
  if(v==="off")creatorSet(false);else if(CREATOR_CODES.includes(fnv(v)))creatorSet(true);
  u.searchParams.delete("creator");history.replaceState(null,"",u.pathname+u.search+u.hash)}catch(e){}})();
const CREATOR=(()=>{try{return localStorage.getItem("eg.creator")==="1"}catch(e){return false}})();
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function load(){let w=null;try{w=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!w||typeof w.bal!=="number")w={bal:1000,day:"",peak:1000,biggest:0,topAt:0,games:{},won:0,lost:0,xp:0,streak:0,lastDay:"",name:"Player",avatar:"rookie",back:"classic",felt:"green",owned:{av:[],cb:[],fe:[]},at:Date.now()};
  w.owned=w.owned||{};for(const k in CAT)w.owned[k]=w.owned[k]||[];
  w.theme=w.theme||"midnight";w.kit=w.kit||"nation";w.cheer=w.cheer||"confetti";w.board=w.board||"house";
  if(CREATOR&&w.bal<FULL){w.bal=FULL;w.peak=Math.max(w.peak||0,FULL);try{localStorage.setItem(KEY,JSON.stringify(w))}catch(e){}}return w}
function save(w){w.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(w))}catch(e){}fire()}
function fire(){try{dispatchEvent(new CustomEvent("eg-store"))}catch(e){}}
const item=(cat,id)=>CAT[cat].items.find(x=>x.id===id);
const EGS={CAT,USES,isNew:(c,id)=>!!NEW[c]&&NEW[c].has(id),creator:CREATOR,
  /* returns "on", "off" or "" (not a creator code) */
  creatorCode(t){const c=String(t||"").trim().toLowerCase();if(!CREATOR_CODES.includes(fnv(c)))return "";const on=localStorage.getItem("eg.creator")!=="1";creatorSet(on);return on?"on":"off"},
  wallet:load,
  balance:()=>load().bal,
  owns(cat,id){const it=item(cat,id);return !!it&&(it.earn?EGS.prog(it).done:it.price===0&&!it.secret||load().owned[cat].includes(id))},
  /* how far somebody is with a thing that is earned; less: as if this "game.achievement" had not happened */
  prog(it,less){let U={};try{U=JSON.parse(localStorage.getItem("eg.ach"))||{}}catch(e){}const e=it.earn,on=s=>{const[g,a]=s.split(".");return s!==less&&!!(U[g]&&U[g][a])};let have,need;if(e.n){need=e.n;have=0;for(const g in U)for(const a in U[g])if(on(g+"."+a))have++}else{const L=e.g.split(" ");need=e.k||L.length;have=L.filter(on).length}have=Math.min(have,need);return{have,need,done:have>=need}},
  /* [category, item] for everything that is earned */earned(){const o=[];for(const c in CAT)for(const it of CAT[c].items)if(it.earn)o.push([c,it]);return o},
  /* what the shop may show */items:cat=>CAT[cat].items.filter(i=>!i.secret||EGS.owns(cat,i.id)),
  /* a secret character's name typed in the note box: its item the first time, "mine" after that, or null */
  secret(t){const c=String(t||"").toLowerCase().replace(/[^a-z]/g,""),it=AVATARS.find(a=>a.secret&&a.id===c);if(!it)return null;if(EGS.owns("av",c))return"mine";const w=load();w.owned.av.push(c);save(w);return it},
  equippedId(cat){const w=load(),id=w[CAT[cat].key],it=item(cat,id);return it&&(!it.secret||w.owned[cat].includes(id))&&(!it.earn||EGS.prog(it).done)?id:CAT[cat].items[0].id},
  equipped(cat){return item(cat,EGS.equippedId(cat))},
  /* everything you are wearing as one code: what parties send and shared/people.js draws. o tries something else on: {av, ht, gl, jw, nk, er, ey, ns, hr, ms, pt, au, face} */
  look(o){o=o||{};const w=load(),g=c=>o[c]!==undefined?o[c]:EGS.equippedId(c),av=g("av"),t=w.tone||{},p=["ht","gl","jw","nk","er","ey","ns","hr","ms","pt","au"].map(c=>{const id=g(c);return id==="none"?"":id+(t[id]!=null?t[id].toString(36):"")});p.splice(4,0,av==="me"?o.face||w.face||"":"");return av==="me"||p.some(Boolean)?[av,...p].join(".").replace(/\.+$/,""):av},
  me(){const id=EGS.look(),a=byCode(id);return a.id===id?a:Object.assign({},a,{id})},
  tone(id,n){const w=load();w.tone=w.tone||{};w.tone[id]=n;save(w)},toneOf:id=>(load().tone||{})[id],
  face(c){const w=load();if(c!==undefined){w.face=c;save(w)}return w.face||""},
  /* put on a whole look from its code, and own what is in it: for somebody getting back a character they had (shared/backup.js). Things that are earned still have to be */
  wear(code){const p=String(code||"").slice(0,150).split("."),w=load(),av=AVATARS.find(a=>a.id===p[0]);if(!av)return false;const own=(c,i)=>{if((i.price>0||i.secret)&&!i.earn&&!w.owned[c].includes(i.id))w.owned[c].push(i.id)};own("av",av);w.avatar=av.id;w.tone=w.tone||{};
    ["ht","gl","jw","nk","","er","ey","ns","hr","ms","pt","au"].forEach((c,n)=>{if(!c)return;const s=p[n+1]||"",it=s&&(item(c,s)||item(c,s.slice(0,-1)));w[CAT[c].key]=it?it.id:"none";if(it){own(c,it);if(it.id!==s&&/^[0-9a-z]$/.test(s.slice(-1)))w.tone[it.id]=parseInt(s.slice(-1),36)}});if(p[0]==="me"&&/^[0-9a-z]{0,60}$/i.test(p[5]||""))w.face=p[5]||"";save(w);return true},
  /* the wardrobe: whole looks (codes) kept to put on again */
  looks(L){const w=load();if(L){w.looks=L.slice(0,8);save(w)}return w.looks||[]},
  /* put on a whole look: only what is owned goes on */
  dress(code){const p=String(code||"").split("."),w=load();if(!AVATARS.some(a=>a.id===p[0])||!EGS.owns("av",p[0]))return false;w.avatar=p[0];w.tone=w.tone||{};["ht","gl","jw","nk","","er","ey","ns","hr","ms","pt","au"].forEach((c,n)=>{if(!c)return;const s=p[n+1]||"",it=s&&(item(c,s)||item(c,s.slice(0,-1)));w[CAT[c].key]=it&&EGS.owns(c,it.id)?it.id:"none";if(it&&it.id!==s&&/^[0-9a-z]$/.test(s.slice(-1)))w.tone[it.id]=parseInt(s.slice(-1),36)});if(p[0]==="me"&&/^[0-9a-z]{0,60}$/i.test(p[5]||""))w.face=p[5]||"";save(w);return true},
  isCustom(cat){return EGS.equippedId(cat)!==CAT[cat].items[0].id},
  /* one thing a day is 30% off, the same for everybody that day */
  deal(){const d=today(),L=[];for(const c in CAT)for(const it of CAT[c].items)if(it.price>=500&&it.price<=15000)L.push([c,it]);const[cat,it]=L[fnv("deal"+d)%L.length];return{cat,id:it.id,was:it.price,price:Math.round(it.price*.07)*10}},
  price(cat,id){const it=item(cat,id),d=EGS.deal();return !it?0:d.cat===cat&&d.id===id?d.price:it.price},
  buy(cat,id){const w=load(),it=item(cat,id);if(it&&it.secret&&!w.owned[cat].includes(id))return false;if(it&&it.earn)return EGS.owns(cat,id);if(!it||w.owned[cat].includes(id)||it.price===0)return true;const cost=EGS.price(cat,id);if(w.bal<cost)return false;
    w.bal-=cost;w.owned[cat].push(id);w[CAT[cat].key]=id;save(w);return true},
  equip(cat,id){const w=load();if(!EGS.owns(cat,id))return false;w[CAT[cat].key]=id;save(w);return true},
  earn(n,why){if(!(n>0))return 0;const w=load(),d=today();if(w.earnDay!==d){w.earnDay=d;w.earnToday=0}const room=Math.max(0,DAY_CAP-w.earnToday),amt=Math.min(n,room);
    if(amt<=0)return 0;w.bal+=amt;w.earnToday+=amt;w.peak=Math.max(w.peak||0,w.bal);save(w);toast(`+${amt} chips${why?" · "+why:""}`);return amt},
  /* one-off rewards (achievements): not counted against the daily earning cap */
  grant(n,why){n=Math.max(0,Math.round(n));if(!n)return 0;const w=load();w.bal+=n;w.peak=Math.max(w.peak||0,w.bal);save(w);if(why)toast(`+${n} chips · ${why}`);return n},
  /* money made or spent inside a game, out of the same wallet: n may be negative. Not capped like earn() */
  adjust(n,why){n=Math.round(n);if(!n)return load().bal;const w=load();w.bal=Math.max(0,w.bal+n);w.peak=Math.max(w.peak||0,w.bal);save(w);if(why&&n>0)toast(`+${n} chips · ${why}`);return w.bal},
  /* coins a game kept for itself before there was one wallet: added to it, once per game */
  move(id,n){const w=load();w.moved=w.moved||{};if(w.moved[id])return 0;w.moved[id]=1;n=Math.max(0,Math.round(+n||0));w.bal+=n;w.peak=Math.max(w.peak||0,w.bal);save(w);return n},
  /* a game's own o.coins becomes the wallet itself: reading it is the balance, += and -= pay in and out, and it is left out of the game's save */
  link(o,key,id){if(!o)return o;const d=Object.getOwnPropertyDescriptor(o,key);if(d&&d.get)return o;const n=o[key];delete o[key];EGS.move(id,n);Object.defineProperty(o,key,{enumerable:false,configurable:true,get:()=>load().bal,set:v=>EGS.adjust(v-load().bal)});return o},
  /* a game's own coins (eg.purse): earned by playing that game and spent only on its upgrades, looks and extras. Chips are for the shop and the casino (owner's rule). The first look inside finds 100 to start with, plus whatever old: the game had kept for itself. The creator code doesn't fill these */
  purse(id,old){const K2="eg.purse",rd=()=>{try{return JSON.parse(localStorage.getItem(K2))||{}}catch(e){return{}}},wr=(p,n)=>{p[id]=Math.max(0,Math.round(n));try{localStorage.setItem(K2,JSON.stringify(p))}catch(e){}fire()};{const p=rd();if(typeof p[id]!=="number")wr(p,100+((load().moved||{})[id]?0:Math.max(0,+old||0)))}
    return{get n(){return rd()[id]||0},add(n){const p=rd();if(n)wr(p,(p[id]||0)+n);return p[id]||0},can(n){return(rd()[id]||0)>=n},spend(n){const p=rd();if((p[id]||0)<n)return false;wr(p,p[id]-n);return true}}},
  /* a game's own o.coins is its purse: reading it is what is inside, += and -= pay in and out, and it is left out of the game's save */
  own(o,key,id){if(!o)return o;const d=Object.getOwnPropertyDescriptor(o,key);if(d&&d.get)return o;const n=o[key];delete o[key];const p=EGS.purse(id,n);Object.defineProperty(o,key,{enumerable:false,configurable:true,get:()=>p.n,set:v=>p.add(v-p.n)});return o},
  avatarSVG,bigHead,faceInner:a=>avatarSVG(a,{inner:1,bare:1}),
  fmt:n=>CREATOR&&n>=FULL/2?"∞":Math.round(n).toLocaleString("en-GB"),
  rarity(p){return p===-2?["Trophy","#ffd23f"]:p<0?["Secret","#ff9de2"]:p===0?["Starter","#8e8a85"]:p<1000?["Common","#7fb3d5"]:p<3000?["Rare","#4dabf7"]:p<8000?["Epic","#c77dff"]:["Legendary","#ffc94a"]}
};
window.EGS=EGS;
/* an achievement that has just finished something off says so */
addEventListener("eg-ach",e=>{const d=e.detail||{},k=d.game+"."+d.id;for(const[c,it]of EGS.earned())if(EGS.prog(it).done&&!EGS.prog(it,k).done&&window.EGA&&EGA.show)EGA.show({n:it.name,d:"It's yours: shop, Trophies",t:"You earned something"})});

/* ---------- small toast for chips earned ---------- */
function toast(msg){const t=document.createElement("div");t.className="egs-toast";t.setAttribute("role","status");t.innerHTML=`<i></i>${msg}`;document.body.appendChild(t);
  requestAnimationFrame(()=>t.classList.add("in"));setTimeout(()=>{t.classList.remove("in");setTimeout(()=>t.remove(),400)},2600)}
const CSS=`.egs-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translate(-50%,30px);opacity:0;z-index:100000;display:flex;align-items:center;gap:8px;padding:10px 16px 10px 10px;border-radius:999px;background:#14161d;color:#f8ecd0;font:800 14px/1 system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 0 0 1.5px rgba(216,178,106,.6);transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .3s;pointer-events:none}
.egs-toast.in{transform:translate(-50%,0);opacity:1}
.egs-toast i,.egs-coin{width:20px;height:20px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#fff3b0,#f2c230 45%,#b8860b);box-shadow:inset 0 0 0 2px rgba(120,80,0,.35)}
.egs-shop{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:999px;flex:none;color:inherit;background:rgba(127,127,127,.16);border:1.5px solid rgba(127,127,127,.35);cursor:pointer;padding:0;margin-left:8px;position:relative;-webkit-tap-highlight-color:transparent;transition:transform .12s}
.egs-shop:active{transform:scale(.9)}.egs-shop svg{width:18px;height:18px}
.egs-shop.float{position:fixed;z-index:9000;top:calc(10px + env(safe-area-inset-top,0px));left:calc(54px + env(safe-area-inset-left,0px));margin:0;background:rgba(10,10,14,.62);color:#fff;border-color:rgba(255,255,255,.25);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}
.egs-ov{position:fixed;inset:0;z-index:100001;display:grid;place-items:center;background:rgba(4,5,10,.6);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);opacity:0;transition:opacity .25s}
.egs-ov.in{opacity:1}.egs-ov iframe{width:min(980px,100vw);height:min(760px,100dvh);border:0;border-radius:22px;background:#0d0d10;box-shadow:0 30px 80px rgba(0,0,0,.6);transform:translateY(20px) scale(.98);transition:transform .3s cubic-bezier(.2,1.2,.4,1)}
.egs-ov.in iframe{transform:none}
@media (max-width:700px){.egs-ov iframe{border-radius:0;width:100vw;height:100dvh}}`;
function css(){if(document.getElementById("egs-base"))return;const s=document.createElement("style");s.id="egs-base";s.textContent=CSS;(document.head||document.documentElement).appendChild(s)}

/* ---------- applying what's equipped to the page ---------- */
const GAME=document.documentElement.dataset.game||"";
function gameCSS(g){let o="";const U=USES[g]||[];
  if(U.includes("cb")&&EGS.isCustom("cb")){const b=EGS.equipped("cb"),S=BACKSEL[g];
    o+=`${S.split(",").map(x=>x.trim()).join(",")}{background:${b.bg}!important}`+S.split(",").map(x=>x.trim()+"::after").join(",")+`{content:""!important;position:absolute!important;inset:26%!important;border-radius:50%!important;background:none!important;box-shadow:inset 0 0 0 2px ${b.fg}!important;opacity:.75!important;font-size:0!important;display:block!important}`}
  if(U.includes("fe")&&EGS.isCustom("fe")){const f=EGS.equipped("fe");
    const pt=f.pt?f.pt+",":"",bodyFelt=`body{background:${pt}radial-gradient(120% 80% at 50% 40%,${f.a} 0%,${f.b} 70%,#050505 140%)!important;background-attachment:fixed!important}`,P=FELTPANEL[g];
    o+=P?`@media (max-width:${P[1]-1}px){${bodyFelt}}${P[0]}{background:${pt}radial-gradient(120% 80% at 50% 10%,${f.a},${f.b} 80%)!important}`:bodyFelt;
    o+=`body{--felt:${f.a}!important;--felt2:${f.b}!important;--felt-2:${f.b}!important;--baize:${f.a}!important}`}
  if(U.includes("bs")&&EGS.isCustom("bs")){const b=EGS.equipped("bs");
    o+=`.chips:has([data-th]){display:none!important}.lab:has(+.chips [data-th]){display:none!important}body{--light:${b.light}!important;--dark:${b.dark}!important;--frame:${b.frame}!important}.sq:not(.d){background-image:none!important}`;if(b.tx)o+=`.sq,.sq:not(.d){background-image:${b.tx}!important;background-size:400% 400%!important}`+[2,3,5,7].map((n,i)=>`.sq:nth-child(${n}n){background-position:${[33,66,100,12][i]}% ${[70,20,48,90][i]}%!important}`).join("");
    o+=`.disc:not(.b){--top:${b.red[0]}!important;--edge:${b.red[1]}!important}.disc.b{--top:${b.blk[0]}!important;--edge:${b.blk[1]}!important}`;
    if(b.glow)o+=`svg.pc:has(use[href^="#pc-w"]){filter:drop-shadow(0 0 3px #22e5ff) drop-shadow(0 2px 1px rgba(0,0,0,.4))!important}svg.pc:has(use[href^="#pc-b"]){filter:drop-shadow(0 0 2px #ff2bd6) drop-shadow(0 0 4px #ff2bd6)!important}`;
    if(b.gold)o+=`svg.pc:has(use[href^="#pc-w"]){filter:brightness(.8) sepia(1) saturate(3.4) hue-rotate(-6deg) drop-shadow(0 2px 1.5px rgba(0,0,0,.35))!important}`}
  return o}
/* the moving scene of a theme (shared/scenes.js), fetched the first time one is needed */
/* how much of the scene shows behind the page: soft (the default, a faint backdrop: at full strength the owner found it too much), full or off */
const bgMode=()=>{try{const m=localStorage.getItem('eg.bg');return m==='full'||m==='off'?m:'soft'}catch(e){return 'soft'}};
let sceneAsked=false;function scene(id){if(!document.body){addEventListener("DOMContentLoaded",()=>scene(id));return}if(window.EGSCENE){const m=bgMode();id&&m!=='off'?EGSCENE.on(id,m==='full'?1:.13):EGSCENE.off();return}if(!id||sceneAsked||bgMode()==='off')return;sceneAsked=true;const s=document.createElement("script");s.src=here+"shared/scenes.js";s.onload=()=>scene(EGS.equipped("th").sc);document.head.appendChild(s)}
/* words on the home page stay readable over the scene */
const READ=`.az,main footer{background:color-mix(in srgb,var(--bg) 88%,transparent)!important;border-radius:22px;padding:18px 16px!important}.feat .sechead,.cont .sechead,.today2 .sechead,.chapter{background:color-mix(in srgb,var(--bg) 82%,transparent);border-radius:16px;padding:8px 14px!important;width:fit-content;max-width:100%}`;
function themeCSS(t=EGS.equipped("th")){const r=document.documentElement;
  for(const k in t.v)r.style.setProperty("--"+k,t.v[k]);r.style.setProperty("--acc",t.acc);r.style.colorScheme=t.dark?"dark":"light";r.dataset.th=t.id;
  scene(t.sc);const full=bgMode()==='full';return t.id==="midnight"?"":`body:not([class*="v-"]){background:${t.sc&&!full?`radial-gradient(90% 420px at 50% 0,color-mix(in srgb,${t.acc} 11%,transparent),transparent),${t.v.bg}`:t.back}!important;background-attachment:fixed!important}`+(t.sc&&full&&GAME==='hub'?READ:'')}
function apply(){css();let el=document.getElementById("egs-style");if(!el){el=document.createElement("style");el.id="egs-style";(document.head||document.documentElement).appendChild(el)}
  el.textContent=(GAME==="hub"||GAME==="shop"?themeCSS():"")+gameCSS(GAME);try{dispatchEvent(new CustomEvent("eg-equip"))}catch(e){}}
EGS.apply=apply;
/* the home page's settings: soft, full or off */
EGS.bg=m=>{if(m){try{localStorage.setItem('eg.bg',m)}catch(e){}apply()}return bgMode()};
/* the shop: see a theme before buying it (apply() goes back to your own) */
EGS.tryTheme=id=>{const el=document.getElementById("egs-style"),t=item("th",id);if(el&&t)el.textContent=themeCSS(t)+gameCSS(GAME)};

/* ---------- the shop, opened over a game ---------- */
const here=(()=>{const s=document.currentScript&&document.currentScript.src;return s?s.replace(/shared\/store\.js.*$/,""):"../"})();
EGS.shopURL=(cats)=>here+"shop/index.html"+(cats?`?embed=1&cats=${cats.join(",")}`:"");
EGS.openShop=function(cats){css();if(document.querySelector(".egs-ov"))return;const ov=document.createElement("div");ov.className="egs-ov";ov.setAttribute("role","dialog");ov.setAttribute("aria-label","Shop");
  const f=document.createElement("iframe");f.src=EGS.shopURL(cats||USES[GAME]||null);f.title="Shop";ov.appendChild(f);document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add("in"));
  const close=()=>{ov.classList.remove("in");setTimeout(()=>ov.remove(),260);removeEventListener("message",msg);apply();try{window.RG&&RG.sfx&&RG.sfx("tap")}catch(e){}};
  const msg=e=>{if(e.data&&e.data.eg==="shop-close")close()};addEventListener("message",msg);ov.addEventListener("click",e=>{if(e.target===ov)close()});
  const esc=e=>{if(e.key==="Escape"){close();removeEventListener("keydown",esc)}};addEventListener("keydown",esc)};
const BAG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
function placeButton(){if(!USES[GAME])return;let b=document.querySelector(".egs-shop");const back=document.querySelector(".eg-back"),cam=GAME==="cambio"?document.querySelector('header a[href*="index.html"],a.ib[href*="index.html"]'):null,anchor=back||cam;
  if(!b){b=document.createElement("button");b.type="button";b.className="egs-shop";b.innerHTML=BAG;b.title="Shop";b.setAttribute("aria-label","Open the shop");b.onclick=()=>EGS.openShop()}
  if(anchor&&anchor.getClientRects().length&&!anchor.classList.contains("float")){b.classList.remove("float");if(anchor.nextSibling!==b)anchor.after(b)}
  else{b.classList.add("float");if(b.parentNode!==document.body)document.body.appendChild(b)}}
addEventListener("storage",e=>{if(e.key===KEY)apply()});
addEventListener("eg-store",()=>{});
function boot(){apply();if(USES[GAME]){placeButton();let q=false;new MutationObserver(()=>{if(q)return;q=true;setTimeout(()=>{q=false;placeButton()},120)}).observe(document.body,{childList:true,subtree:true})}}
if(document.body)boot();else addEventListener("DOMContentLoaded",boot);
})();
