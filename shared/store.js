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

function avatarSVG(a,o){o=o||{};
  if(typeof a==="string")a=AVATARS.find(x=>x.id===a)||AVATARS[0];
  const S=a.skin||"#f1c7a3",H=a.hair||"#5a3825";let p=o.bare?"":`<circle cx="50" cy="50" r="50" fill="${a.bg}"/>`;
  if(!o.bare)p+=`<path d="M14 100 Q16 70 50 68 Q84 70 86 100Z" fill="${a.shirt}"/>`;
  if(a.vest&&!o.bare)p+=`<path d="M38 70 L50 100 L62 70 Q56 69 50 69 Q44 69 38 70Z" fill="#f3ead8"/><path d="M30 72 L42 100 M70 72 L58 100" stroke="#3a0d16" stroke-width="6"/>`;
  const face=(eyes=`<circle cx="42" cy="46" r="2.6" fill="#1b1410"/><circle cx="58" cy="46" r="2.6" fill="#1b1410"/>`,mouth=`<path d="M43 56 Q50 61 57 56" stroke="#7a3a2a" stroke-width="2.4" fill="none" stroke-linecap="round"/>`)=>eyes+mouth;
  if(a.type==="fox"){p+=`<path d="M26 30 L36 8 L44 30Z M74 30 L64 8 L56 30Z" fill="#d8641e"/><path d="M50 72 Q24 58 26 34 Q38 22 50 24 Q62 22 74 34 Q76 58 50 72Z" fill="#e8762a"/><path d="M50 72 Q36 62 38 50 L50 56 L62 50 Q64 62 50 72Z" fill="#fbf1e6"/><circle cx="41" cy="44" r="3" fill="#1b1410"/><circle cx="59" cy="44" r="3" fill="#1b1410"/><circle cx="50" cy="60" r="3.5" fill="#1b1410"/>`}
  else if(a.type==="cat"){p+=`<path d="M28 34 L30 10 L46 26Z M72 34 L70 10 L54 26Z" fill="#c9c4bd"/><circle cx="50" cy="46" r="24" fill="#d9d4cc"/><ellipse cx="41" cy="44" rx="4" ry="5" fill="#5bbf6a"/><ellipse cx="59" cy="44" rx="4" ry="5" fill="#5bbf6a"/><ellipse cx="41" cy="44" rx="1.4" ry="4" fill="#111"/><ellipse cx="59" cy="44" rx="1.4" ry="4" fill="#111"/><path d="M47 54 L53 54 L50 57Z" fill="#e88aa0"/><path d="M30 54 L42 56 M30 60 L42 58 M70 54 L58 56 M70 60 L58 58" stroke="#888" stroke-width="1.2"/>`}
  else if(a.type==="robot"){p+=`<rect x="47" y="10" width="6" height="12" fill="#9aa1ba"/><circle cx="50" cy="9" r="5" fill="#ff5c8a"/><rect x="27" y="22" width="46" height="44" rx="9" fill="#b9c2cf"/><rect x="32" y="34" width="36" height="14" rx="7" fill="#14202a"/><circle cx="42" cy="41" r="4" fill="#6fe3ff"/><circle cx="58" cy="41" r="4" fill="#6fe3ff"/><rect x="40" y="54" width="20" height="5" rx="2" fill="#59606c"/>`}
  else if(a.type==="astro"){p+=`<circle cx="50" cy="44" r="29" fill="#e8edf2"/><circle cx="50" cy="46" r="21" fill="#1b2340"/><path d="M36 38 Q44 30 56 32" stroke="#9fb4ff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/><circle cx="50" cy="46" r="21" fill="none" stroke="#d8b26a" stroke-width="3"/>${o.bare?"":`<rect x="30" y="72" width="40" height="8" rx="3" fill="#c8323f"/>`}`}
  else{
    if(!o.bare)p+=`<rect x="44" y="58" width="12" height="12" fill="${S}"/>`;
    if(a.hs==="long")p+=`<path d="M24 46 Q22 18 50 18 Q78 18 76 46 L78 74 Q66 70 62 60 L38 60 Q34 70 22 74Z" fill="${H}"/>`;
    p+=`<circle cx="50" cy="44" r="21" fill="${S}"/><circle cx="29" cy="46" r="4" fill="${S}"/><circle cx="71" cy="46" r="4" fill="${S}"/>`;
    if(a.hs==="short")p+=`<path d="M29 40 Q28 20 50 20 Q72 20 71 40 Q64 30 50 30 Q36 30 29 40Z" fill="${H}"/>`;
    if(a.hs==="slick")p+=`<path d="M29 40 Q30 19 52 21 Q72 22 71 38 Q60 26 40 32 Q33 34 29 40Z" fill="${H}"/>`;
    if(a.hs==="long")p+=`<path d="M29 38 Q30 22 50 22 Q70 22 71 38 Q60 28 48 30 Q36 30 29 38Z" fill="${H}"/>`;
    p+=face();
    if(a.acc==="beard"||a.acc==="longbeard")p+=`<path d="M30 48 Q32 ${a.acc==="longbeard"?84:70} 50 ${a.acc==="longbeard"?90:72} Q68 ${a.acc==="longbeard"?84:70} 70 48 Q66 62 50 62 Q34 62 30 48Z" fill="${H}"/><path d="M44 57 Q50 60 56 57" stroke="#7a3a2a" stroke-width="2" fill="none"/>`;
    if(a.acc==="stubble")p+=`<path d="M33 52 Q36 64 50 65 Q64 64 67 52" stroke="${H}" stroke-width="5" fill="none" opacity=".35"/>`;
    if(a.acc==="shades")p+=`<rect x="34" y="41" width="14" height="9" rx="3" fill="#111"/><rect x="52" y="41" width="14" height="9" rx="3" fill="#111"/><rect x="47" y="44" width="6" height="2" fill="#111"/>`;
    if(a.acc==="monocle")p+=`<circle cx="58" cy="46" r="6" fill="none" stroke="#d8b26a" stroke-width="2"/><path d="M64 48 Q70 60 66 70" stroke="#d8b26a" stroke-width="1.2" fill="none"/>`;
    if(a.acc==="patch")p+=`<circle cx="58" cy="46" r="6" fill="#111"/><path d="M28 36 L72 54" stroke="#111" stroke-width="2"/>`;
    if(a.acc==="earrings")p+=`<circle cx="29" cy="54" r="3" fill="#ffd166"/><circle cx="71" cy="54" r="3" fill="#ffd166"/>`;
    if(a.hat==="visor")p+=`<path d="M27 32 Q50 24 73 32 L75 37 Q50 30 25 37Z" fill="#1f9a5b"/><path d="M25 37 Q50 30 75 37 Q62 46 50 44 Q38 46 25 37Z" fill="rgba(80,220,140,.55)"/>`;
    if(a.hat==="cowboy")p+=`<ellipse cx="50" cy="28" rx="36" ry="7" fill="#7a4a22"/><path d="M34 28 Q34 8 50 10 Q66 8 66 28Z" fill="#8f5a2c"/><rect x="34" y="22" width="32" height="4" fill="#3b2412"/>`;
    if(a.hat==="cap")p+=`<path d="M28 34 Q28 16 50 16 Q72 16 72 34Z" fill="#ffd23f"/><path d="M50 16 L50 34 M38 18 L40 34 M62 18 L60 34" stroke="#c8323f" stroke-width="3"/><path d="M60 33 Q76 32 82 36 L60 37Z" fill="#c8323f"/>`;
    if(a.hat==="captain")p+=`<path d="M26 30 Q50 10 74 30 L72 34 L28 34Z" fill="#f3ead8"/><rect x="28" y="30" width="44" height="6" fill="#16233f"/><path d="M30 36 Q50 42 70 36 L68 39 Q50 44 32 39Z" fill="#111"/><circle cx="50" cy="26" r="4" fill="#d8b26a"/>`;
    if(a.hat==="bandana")p+=`<path d="M28 36 Q28 18 50 18 Q72 18 72 36 Q50 30 28 36Z" fill="#c8323f"/><circle cx="40" cy="27" r="1.6" fill="#fff"/><circle cx="56" cy="24" r="1.6" fill="#fff"/><circle cx="64" cy="30" r="1.6" fill="#fff"/><path d="M72 34 L82 40 L78 30Z" fill="#c8323f"/>`;
    if(a.hat==="crown")p+=`<path d="M30 30 L32 12 L41 22 L50 8 L59 22 L68 12 L70 30Z" fill="#ffd166"/><circle cx="50" cy="20" r="3" fill="#c8323f"/><circle cx="38" cy="25" r="2" fill="#2f6fd8"/><circle cx="62" cy="25" r="2" fill="#1f9a5b"/>`;
    if(a.hat==="wizard")p+=`<path d="M24 32 L50 -6 L76 32Z" fill="#2f3f9e"/><ellipse cx="50" cy="32" rx="30" ry="5" fill="#24307a"/><path d="M44 16 L46 20 L50 20 L47 23 L48 27 L44 24 L40 27 L41 23 L38 20 L42 20Z" fill="#ffd166"/>`;
    if(a.hat==="top")p+=`<rect x="34" y="2" width="32" height="26" rx="2" fill="#16181f"/><rect x="34" y="20" width="32" height="5" fill="#c8323f"/><ellipse cx="50" cy="28" rx="26" ry="5" fill="#16181f"/>`;
  }
  if(a.acc==="bowtie"&&!o.bare)p+=`<path d="M40 70 L50 75 L60 70 L60 80 L50 75 L40 80Z" fill="${a.type?"#c8323f":"#16181f"}"/>`;
  if(a.acc==="pearls"&&!o.bare)p+=[34,40,46,52,58,64].map((x,i)=>`<circle cx="${x+2}" cy="${74+Math.abs(i-2.5)*-1.2+3}" r="2.6" fill="#f3ead8"/>`).join("");
  if(o.inner)return p;if(o.bare)return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 100 110" aria-hidden="true">${p}</svg>`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="avc"><circle cx="50" cy="50" r="50"/></clipPath></defs><g clip-path="url(#avc)">${p}</g></svg>`;
}


/* ---------- extra stock beyond the casino's original range ---------- */
AVATARS.splice(1,0,
  {id:"baller",name:"The Baller",price:400,skin:"#8d5a3b",hair:"#111",hs:"short",acc:"stubble",shirt:"#ff6a1a",bg:"#3a1a06"},
  {id:"ace",name:"The Ace",price:600,skin:"#f6d2b8",hair:"#e0b04a",hs:"long",hat:"visor",shirt:"#7b2cbf",bg:"#2a1846"},
  {id:"skipper",name:"The Skipper",price:900,skin:"#c98b62",hair:"#3a2315",hs:"short",hat:"cap",acc:"beard",shirt:"#1565c0",bg:"#0d2547"});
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
BACKS[0].name="House design";FELTS[0].name="House table";
const THEMES=[
  {id:"midnight",name:"Midnight",price:0,dark:1,v:{bg:"#0d0d10",text:"#f1eee8",muted:"#8e8a85",line:"rgba(255,255,255,.1)"},back:"#0d0d10",acc:"#f1eee8"},
  {id:"daylight",name:"Daylight",price:600,dark:0,v:{bg:"#f4f1ea",text:"#1d1b19",muted:"#6b655d",line:"rgba(0,0,0,.12)"},back:"radial-gradient(90% 60% at 80% -10%,#ffe9c2,transparent 60%),linear-gradient(#faf8f3,#eee8dc)",acc:"#e86a1f"},
  {id:"ocean",name:"Deep ocean",price:900,dark:1,v:{bg:"#06192b",text:"#e8f4ff",muted:"#8fb3cf",line:"rgba(120,200,255,.18)"},back:"radial-gradient(90% 60% at 20% -10%,#0f4c75,transparent 65%),radial-gradient(70% 50% at 100% 100%,#0b3a5c,transparent 70%),#06192b",acc:"#4fc3f7"},
  {id:"forest",name:"Forest",price:900,dark:1,v:{bg:"#0c1a12",text:"#eef7ea",muted:"#9bb89a",line:"rgba(160,230,150,.16)"},back:"radial-gradient(80% 60% at 80% -10%,#1f4d2e,transparent 65%),#0c1a12",acc:"#8fe388"},
  {id:"sunset",name:"Sunset strip",price:1600,dark:1,v:{bg:"#1b0d1f",text:"#fff1ea",muted:"#d7a9b4",line:"rgba(255,170,140,.2)"},back:"radial-gradient(90% 55% at 50% -15%,#ff7e5f,transparent 60%),radial-gradient(80% 60% at 100% 0%,#9b2d6b,transparent 70%),#1b0d1f",acc:"#ff9e6d"},
  {id:"neon",name:"Neon grid",price:2500,dark:1,v:{bg:"#07021a",text:"#f5ecff",muted:"#a99ccf",line:"rgba(255,43,214,.28)"},back:"linear-gradient(rgba(34,229,255,.06) 1px,transparent 1px) 0 0/40px 40px,linear-gradient(90deg,rgba(255,43,214,.06) 1px,transparent 1px) 0 0/40px 40px,radial-gradient(80% 50% at 50% -10%,#3a1466,transparent 70%),#07021a",acc:"#ff2bd6"},
  {id:"royal",name:"Royal gold",price:5000,dark:1,v:{bg:"#120c03",text:"#f8ecd0",muted:"#b9a27a",line:"rgba(216,178,106,.3)"},back:"radial-gradient(80% 50% at 50% -10%,rgba(216,178,106,.35),transparent 70%),repeating-linear-gradient(45deg,rgba(216,178,106,.03) 0 2px,transparent 2px 22px),#120c03",acc:"#d8b26a"},
  {id:"aurora",name:"Aurora",price:8000,dark:1,v:{bg:"#050b16",text:"#effaff",muted:"#9fb7c9",line:"rgba(120,255,210,.18)"},back:"radial-gradient(60% 40% at 20% 0%,rgba(80,255,180,.35),transparent 70%),radial-gradient(60% 40% at 70% 5%,rgba(150,90,255,.35),transparent 70%),radial-gradient(50% 30% at 90% 30%,rgba(60,200,255,.25),transparent 70%),#050b16",acc:"#5effc0"}];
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
  {id:"neon",name:"Neon",price:3500,light:"#262a52",dark:"#11132c",frame:"linear-gradient(145deg,#ff2bd6,#22e5ff)",red:["#22e5ff","#0a7f8f"],blk:["#ff2bd6","#8a0f74"],glow:1},
  {id:"royal",name:"Royal gold",price:6000,light:"#f6e7b4",dark:"#7a4b12",frame:"linear-gradient(145deg,#f3d89a,#9c7428)",red:["#f2c94c","#9a6b00"],blk:["#9b1b30","#4a0a15"],gold:1}];

const CAT={
  av:{label:"Faces",key:"avatar",items:AVATARS,blurb:"Your character. You'll see it at the casino tables, and as your player in the head sports games.",used:["Casino","Head Basketball","Head Tennis","Head Hockey","Head Volleyball"]},
  th:{label:"Themes",key:"theme",items:THEMES,blurb:"The look of the games hub and the shop.",used:["Games hub","Shop"]},
  kit:{label:"Kit",key:"kit",items:KITS,blurb:"Headband, helmet and gear colours for your player in the head sports games.",used:["Head Basketball","Head Tennis","Head Hockey","Head Volleyball"]},
  cb:{label:"Card backs",key:"back",items:BACKS,blurb:"The back of every card you deal. House design keeps each game's own.",used:["Solitaire","Gin Rummy","Shed","Cheat","Cambio","Blackjack","Hold'em"]},
  fe:{label:"Table felt",key:"felt",items:FELTS,blurb:"The cloth under your cards. House table keeps each game's own.",used:["Solitaire","Gin Rummy","Shed","Cheat","Cambio","Blackjack","Hold'em"]},
  bs:{label:"Board sets",key:"board",items:BOARDS,blurb:"Squares, frame and pieces for the board games.",used:["Chess","Checkers"]}};
const USES={solitaire:["cb","fe"],rummy:["cb","fe"],shed:["cb","fe"],cheat:["cb","fe"],cambio:["cb","fe"],chess:["bs"],checkers:["bs"],basketball:["av","kit"],tennis:["av","kit"],hockey:["av","kit"],volleyball:["av","kit"]};
const FELTPANEL={solitaire:["#app",860],rummy:["#app",900]};
const BACKSEL={solitaire:".card .bk",rummy:".back .f",shed:".card.back",cheat:".card.back",cambio:".card.bk,.bk"};

/* ---------- the wallet (shared with the casino) ---------- */
const KEY="rio-casino-v1",WIN_BONUS=25,DAY_CAP=600;
function today(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
function load(){let w=null;try{w=JSON.parse(localStorage.getItem(KEY))}catch(e){}
  if(!w||typeof w.bal!=="number")w={bal:1000,day:"",peak:1000,biggest:0,topAt:0,games:{},won:0,lost:0,xp:0,streak:0,lastDay:"",name:"Player",avatar:"rookie",back:"classic",felt:"green",owned:{av:[],cb:[],fe:[]},at:Date.now()};
  w.owned=w.owned||{};for(const k in CAT)w.owned[k]=w.owned[k]||[];
  w.theme=w.theme||"midnight";w.kit=w.kit||"nation";w.board=w.board||"house";return w}
function save(w){w.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(w))}catch(e){}fire()}
function fire(){try{dispatchEvent(new CustomEvent("eg-store"))}catch(e){}}
const item=(cat,id)=>CAT[cat].items.find(x=>x.id===id);
const EGS={CAT,USES,
  wallet:load,
  balance:()=>load().bal,
  owns(cat,id){const it=item(cat,id);return !!it&&(it.price===0||load().owned[cat].includes(id))},
  equippedId(cat){const w=load(),id=w[CAT[cat].key];return item(cat,id)?id:CAT[cat].items[0].id},
  equipped(cat){return item(cat,EGS.equippedId(cat))},
  isCustom(cat){return EGS.equippedId(cat)!==CAT[cat].items[0].id},
  buy(cat,id){const w=load(),it=item(cat,id);if(!it||w.owned[cat].includes(id)||it.price===0)return true;if(w.bal<it.price)return false;
    w.bal-=it.price;w.owned[cat].push(id);w[CAT[cat].key]=id;save(w);return true},
  equip(cat,id){const w=load();if(!EGS.owns(cat,id))return false;w[CAT[cat].key]=id;save(w);return true},
  earn(n,why){const w=load(),d=today();if(w.earnDay!==d){w.earnDay=d;w.earnToday=0}const room=Math.max(0,DAY_CAP-w.earnToday),amt=Math.min(n,room);
    if(amt<=0)return 0;w.bal+=amt;w.earnToday+=amt;w.peak=Math.max(w.peak||0,w.bal);save(w);toast(`+${amt} chips${why?" · "+why:""}`);return amt},
  avatarSVG,faceInner:a=>avatarSVG(a,{inner:1,bare:1}),
  fmt:n=>Math.round(n).toLocaleString("en-GB"),
  rarity(p){return p===0?["Starter","#8e8a85"]:p<1000?["Common","#7fb3d5"]:p<3000?["Rare","#4dabf7"]:p<8000?["Epic","#c77dff"]:["Legendary","#ffc94a"]}
};
window.EGS=EGS;

/* ---------- small toast for chips earned ---------- */
function toast(msg){const t=document.createElement("div");t.className="egs-toast";t.setAttribute("role","status");t.innerHTML=`<i></i>${msg}`;document.body.appendChild(t);
  requestAnimationFrame(()=>t.classList.add("in"));setTimeout(()=>{t.classList.remove("in");setTimeout(()=>t.remove(),400)},2600)}
const CSS=`.egs-toast{position:fixed;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translate(-50%,30px);opacity:0;z-index:100000;display:flex;align-items:center;gap:8px;padding:10px 16px 10px 10px;border-radius:999px;background:#14161d;color:#f8ecd0;font:800 14px/1 system-ui,-apple-system,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.45),inset 0 0 0 1.5px rgba(216,178,106,.6);transition:transform .35s cubic-bezier(.2,1.4,.4,1),opacity .3s;pointer-events:none}
.egs-toast.in{transform:translate(-50%,0);opacity:1}
.egs-toast i,.egs-coin{width:20px;height:20px;border-radius:50%;flex:none;background:radial-gradient(circle at 35% 30%,#fff3b0,#f2c230 45%,#b8860b);box-shadow:inset 0 0 0 2px rgba(120,80,0,.35)}
.egs-shop{display:inline-grid;place-items:center;width:36px;height:36px;border-radius:999px;flex:none;color:inherit;background:rgba(127,127,127,.16);border:1.5px solid rgba(127,127,127,.35);cursor:pointer;padding:0;margin-left:8px;position:relative;z-index:9001;-webkit-tap-highlight-color:transparent;transition:transform .12s}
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
    const bodyFelt=`body{background:radial-gradient(120% 80% at 50% 40%,${f.a} 0%,${f.b} 70%,#050505 140%)!important;background-attachment:fixed!important}`,P=FELTPANEL[g];
    o+=P?`@media (max-width:${P[1]-1}px){${bodyFelt}}${P[0]}{background:radial-gradient(120% 80% at 50% 10%,${f.a},${f.b} 80%)!important}`:bodyFelt;
    o+=`body{--felt:${f.a}!important;--felt2:${f.b}!important;--felt-2:${f.b}!important;--baize:${f.a}!important}`}
  if(U.includes("bs")&&EGS.isCustom("bs")){const b=EGS.equipped("bs");
    o+=`.chips:has([data-th]){display:none!important}.lab:has(+.chips [data-th]){display:none!important}body{--light:${b.light}!important;--dark:${b.dark}!important;--frame:${b.frame}!important}.sq:not(.d){background-image:none!important}`;
    o+=`.disc:not(.b){--top:${b.red[0]}!important;--edge:${b.red[1]}!important}.disc.b{--top:${b.blk[0]}!important;--edge:${b.blk[1]}!important}`;
    if(b.glow)o+=`svg.pc:has(use[href^="#pc-w"]){filter:drop-shadow(0 0 3px #22e5ff) drop-shadow(0 2px 1px rgba(0,0,0,.4))!important}svg.pc:has(use[href^="#pc-b"]){filter:drop-shadow(0 0 2px #ff2bd6) drop-shadow(0 0 4px #ff2bd6)!important}`;
    if(b.gold)o+=`svg.pc:has(use[href^="#pc-w"]){filter:brightness(.8) sepia(1) saturate(3.4) hue-rotate(-6deg) drop-shadow(0 2px 1.5px rgba(0,0,0,.35))!important}`}
  return o}
function themeCSS(){const t=EGS.equipped("th"),r=document.documentElement;
  for(const k in t.v)r.style.setProperty("--"+k,t.v[k]);r.style.setProperty("--acc",t.acc);r.style.colorScheme=t.dark?"dark":"light";r.dataset.th=t.id;
  return t.id==="midnight"?"":`body:not([class*="v-"]){background:${t.back}!important;background-attachment:fixed!important}`}
function apply(){css();let el=document.getElementById("egs-style");if(!el){el=document.createElement("style");el.id="egs-style";(document.head||document.documentElement).appendChild(el)}
  el.textContent=(GAME==="hub"||GAME==="shop"?themeCSS():"")+gameCSS(GAME);try{dispatchEvent(new CustomEvent("eg-equip"))}catch(e){}}
EGS.apply=apply;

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
