/* ---------- people and clubs ----------
   Faces are the pixel caricatures from shared/heads.js (HK). Stars and top clubs are spoofs of real ones, like the big-head games;
   everyone else is invented. A club: n name, c code, k kit, k2 second colour, p pattern, s strength, sq squad.
   A squad player: [name, position, rating, face (a number seed, or a star's index as "s3"), goals, assists, games, rating total, age] */
const CLUBS={England:`Manchester Sitty|MSI|#7cc4ee|#ffffff|plain|86
Arsenull|ARS|#e0262d|#ffffff|sleeves|86
Liverpuddle|LIV|#c8102e|#f4f4f4|plain|85
Chelski|CHE|#1b4fbf|#ffffff|plain|83
Tottenham Hotspurt|TOT|#f4f4f4|#132257|plain|82
Manchester Disunited|MNU|#d7263d|#ffffff|plain|82
Newcastle Disjointed|NEW|#151515|#ffffff|stripes|81
Aston Vanilla|AVL|#7a1f3d|#95bfe5|sleeves|81
West Hammer|WHU|#7a263a|#8ac3ee|sleeves|77
Everton Nil|EVE|#1f4fb0|#ffffff|plain|76
Crystal Malice|CRY|#1b4fbf|#d7263d|stripes|77
Wolverhampton Wonderers|WOL|#f5a300|#151515|plain|75`,
Scotland:`Selltick|SEL|#1f9d55|#ffffff|hoops|81
Glasgow Dangers|DAN|#1b4fbf|#ffffff|plain|80
Hearts of Midlothing|HEA|#7a1f3d|#ffffff|plain|72
Aberdone|ABE|#c8102e|#ffffff|plain|71
Hibernating|HIB|#1f8a4c|#ffffff|sleeves|71
Dundee Untied|DUN|#ff7a00|#151515|plain|68
Motherwellies|MOT|#f5a300|#7a1f3d|hoops|67
Kilmarknock|KIL|#1b4fbf|#ffffff|stripes|67
St Mirrored|STM|#151515|#ffffff|stripes|66
Ross Countable|ROS|#132257|#d7263d|plain|64
Livingstone Age|LVG|#f5c400|#151515|plain|64
Falkirked|FAL|#132257|#ffffff|plain|63`,
Spain:`Real Madness|RMA|#f4f4f4|#d4a017|plain|89
Barcelonely|BAR|#1b3a8f|#a50044|stripes|88
Atlético Mattress|ATM|#cb3524|#ffffff|stripes|84
Real Sociable|RSO|#1b6ab0|#ffffff|stripes|80
Athletic Billboard|ATH|#d7263d|#ffffff|stripes|80
Villarreal Ale|VIL|#f5e000|#1b4fbf|plain|81
Real Bettish|BET|#1f9d55|#ffffff|stripes|79
Sevillain|SEV|#f4f4f4|#d7263d|plain|78
Valenciaga|VAL|#f4f4f4|#151515|plain|77
Girona Go|GIR|#d7263d|#ffffff|stripes|76
Celta Eggo|CEG|#8ac3ee|#ffffff|plain|75
Getaface|GET|#1b4fbf|#ffffff|plain|73`,
Italy:`Inter Millions|INT|#1b4fbf|#151515|stripes|87
Napolicious|NAP|#2fa8e0|#ffffff|plain|85
AC Mullet|MUL|#c8102e|#151515|stripes|84
Juventoast|JUV|#151515|#ffffff|stripes|84
Atalantic|ATA|#1b6ab0|#151515|stripes|83
AS Romantic|ROM|#8e1f2f|#f0a000|plain|82
Lazyo|LAZ|#8ac3ee|#ffffff|plain|80
Fiorentinned|FIO|#6b2fa0|#ffffff|plain|79
Bolognese|BOL|#a81f2d|#1b3a8f|stripes|79
Torinose|TOR|#7a1f2f|#ffffff|plain|74
Udinezzz|UDI|#f4f4f4|#151515|stripes|73
Genoalogy|GEN|#a50034|#1b3a8f|halves|73`,
Germany:`Bayern Munchies|BAY|#d7263d|#ffffff|plain|89
Bayer Leverhosen|LEV|#e32221|#151515|plain|85
Borussia Dortmouth|DOR|#f5e000|#151515|plain|84
RB Lipstick|LIP|#f4f4f4|#d7263d|plain|82
Eintracht Frankfurter|FRA|#151515|#d7263d|sash|81
VfB Stutter|STU|#f4f4f4|#d7263d|hoops|80
Wolfsbug|WBG|#65b32e|#ffffff|plain|76
Warder Bremain|BRE|#1d9053|#ffffff|plain|76
Munching-Gladback|MGB|#f4f4f4|#1f9d55|plain|76
Union Burlin|UNB|#d7263d|#f5c400|plain|75
Hamburger mit Cheese|HSV|#f4f4f4|#1b4fbf|plain|74
FC Colognes|KOL|#ed1c24|#ffffff|halves|73`,
France:`Paris Saint-Germs|PSG|#132257|#d7263d|sash|89
AS Moneyco|MON|#d7263d|#ffffff|halves|82
Olympique Marsay|OLM|#f4f4f4|#2faee0|plain|82
Olympique Lyin|LYN|#f4f4f4|#1b4fbf|plain|80
Lille Bit|LIL|#d7263d|#132257|plain|79
RC Lensed|LEN|#f5c400|#d7263d|stripes|78
OGC Nicely|NIC|#c8102e|#151515|stripes|78
Strasbourgeois|STR|#1b8fe0|#ffffff|plain|77
Stade Wrennes|WRE|#d7263d|#151515|plain|77
Stade Brestfast|BRS|#d7263d|#ffffff|plain|75
Toulosers|TLS|#6b2fa0|#ffffff|plain|73
Nantless|NAN|#f5e000|#1f9d55|plain|73`,
USA:`Inter Mayami|MIA|#f7a5c5|#151515|plain|79
Los Angeles FCC|LAF|#151515|#c39e6d|plain|76
Columbus Crewcut|CLB|#f5e000|#151515|plain|75
LA Galaxity|LAG|#f4f4f4|#132257|sash|75
Seattle Soundbites|SEA|#5d9741|#1b4fbf|plain|74
Philadelphia Onion|PHI|#132257|#b19b5f|sash|74
New York Red Bulbs|NYR|#f4f4f4|#d7263d|plain|73
City Slickers NYC|NYC|#6cade4|#132257|plain|73
Atlanta Untied|ATL|#80000a|#151515|stripes|73
Portland Lumbers|PLB|#1f5a34|#f5c400|halves|72
Austin Tacious|AUS|#00a03c|#151515|stripes|71
Toronto Eff Cee|TFC|#b81137|#ffffff|plain|70`,
Netherlands:`Ajaxed|AJX|#f4f4f4|#d7263d|halves|83
PSV Eindhover|PSV|#d7263d|#ffffff|stripes|83
Feyenoodle|FEY|#d7263d|#f4f4f4|halves|82
AZ Alkmarvel|AZA|#e0262d|#ffffff|plain|78
FC Twenty|TWE|#c8102e|#ffffff|plain|77
FC Utretch|UTR|#f4f4f4|#d7263d|sash|75
SC Heerenvan|HEE|#1b4fbf|#ffffff|stripes|73
Vitesse Cheese|VIT|#f5c400|#151515|stripes|72
FC Groaningen|GRO|#1f9d55|#ffffff|plain|71
Sparta Rotterdamp|SPA|#d7263d|#ffffff|stripes|71
NEC Nijmeagain|NEC|#c8102e|#1f8a4c|plain|71
Go Ahead Beagles|GAB|#d7263d|#f5c400|sleeves|70`,
Portugal:`Benfiction|BEN|#d7263d|#ffffff|plain|85
Sporting Lisbonbon|SCP|#1f8a4c|#ffffff|hoops|85
FC Portion|POR|#1b4fbf|#ffffff|stripes|84
SC Bragging|BRA|#c8102e|#ffffff|sleeves|79
Vitória Gummy|VSC|#f4f4f4|#151515|plain|76
Boavista Social Club|BOA|#151515|#ffffff|stripes|72
Famalicious|FAM|#1b6ab0|#ffffff|plain|73
Gil Vicentre|GIL|#d7263d|#1b4fbf|halves|71
Rio Avenue|RIO|#1f9d55|#ffffff|stripes|71
Estorilla|EST|#f5c400|#1b4fbf|plain|71
Santa Clarinet|STC|#e0262d|#ffffff|plain|71
Moreirenaissance|MRE|#1f8a4c|#ffffff|halves|70`,
Turkey:`Galatasarong|GAL|#a32638|#f5a300|halves|83
Fenerbacheese|FEN|#f5e000|#132257|stripes|83
Besiktaste|BES|#151515|#ffffff|stripes|80
Trabzonspur|TRA|#7a1f3d|#8ac3ee|stripes|78
Basaksherbet|BAS|#ff7a00|#132257|plain|76
Antalyasparkle|ANT|#d7263d|#ffffff|plain|72
Konyaspork|KON|#1f8a4c|#ffffff|plain|72
Kayserispoon|KAY|#f5c400|#d7263d|stripes|71
Sivaspear|SIV|#d7263d|#ffffff|sash|71
Alanyaspurt|ALY|#ff7a00|#1f8a4c|plain|71
Gaziantop|GAZ|#c8102e|#151515|halves|70
Kasimpasta|KAS|#132257|#ffffff|plain|70`,
Brazil:`Flamingo|FLA|#d7263d|#151515|hoops|83
Palmtrees|PAL|#1f8a4c|#ffffff|plain|83
Botafogot|BOT|#151515|#ffffff|stripes|80
São Paulolo|SAO|#f4f4f4|#d7263d|hoops|79
Fluminensemble|FLU|#7a1f3d|#1f8a4c|stripes|78
Corinthirsty|COR|#f4f4f4|#151515|plain|78
Atlético Minibus|CAM|#151515|#ffffff|stripes|78
Internacionap|ITN|#c8102e|#ffffff|plain|77
Grêmiow|GRE|#2fa8e0|#151515|stripes|77
Cruzeirocket|CRU|#1b4fbf|#ffffff|plain|77
Santosaurus|SAN|#f4f4f4|#151515|stripes|75
Vasco da Grandma|VAS|#151515|#ffffff|sash|75`,
Argentina:`River Plates|RIV|#f4f4f4|#d7263d|sash|81
Boca Seniors|BOC|#132257|#f5c400|hoops|80
Racing Cub|RCB|#8ac3ee|#ffffff|stripes|78
Independentist|IND|#d7263d|#ffffff|plain|75
Estudiantsy|ESD|#d7263d|#ffffff|stripes|76
Vélez Sarsaparilla|VEL|#f4f4f4|#1b4fbf|sash|75
San Lorenzone|SLO|#1b4fbf|#c8102e|stripes|74
Rosario Centrifuge|ROC|#1b4fbf|#f5c400|stripes|74
Newell's Old Toys|NOT|#d7263d|#151515|halves|73
Lanusual|LAN|#7a1f3d|#ffffff|plain|73
Huracandle|HUR|#f4f4f4|#d7263d|plain|72
Banfield Day|BAN|#1f8a4c|#ffffff|stripes|71`,
'Saudi Arabia':`Al-Hilarious|HIL|#1b4fbf|#ffffff|plain|83
Al-Nosher|NOS|#f5c400|#1b4fbf|plain|82
Al-Ittihattrick|ITT|#f5c400|#151515|stripes|82
Al-Ahliday|AHL|#1f8a4c|#ffffff|plain|80
Al-Shababy|SHA|#f4f4f4|#151515|plain|75
Al-Ettifact|ETT|#d7263d|#1f8a4c|plain|74
Al-Taawoon|TAA|#f5c400|#1b4fbf|halves|73
Al-Fayhalf|FAY|#ff7a00|#1b4fbf|halves|71
Al-Raedio|RAE|#d7263d|#151515|plain|70
Al-Khaleejump|KHA|#f5c400|#1f8a4c|stripes|70
Al-Wehdance|WEH|#c8102e|#ffffff|plain|69
Damacrumb|DAM|#c8102e|#f5c400|sleeves|69`};
/* where the spoof stars play: index in HK.CAST.football -> club code */
const STAR_AT={0:'MNU',1:'BAY',2:'LAG',3:'RMA',4:'ARS',5:'JUV',6:'PSG',7:'INT',8:'BAR',9:'MIA',10:'NAP',11:'MNU',12:'BAR',13:'BAY',14:'MUL',15:'NIC',16:'LIV',17:'MUL',18:'MSI',19:'MSI',20:'RMA',21:'LIV',22:'PSG',23:'TOT'};
const STAR_POS={0:'FW',1:'FW',2:'MF',5:'MF',8:'MF',10:'MF',12:'MF',14:'MF',16:'DF',17:'MF',19:'MF',20:'MF'};
const FN={x:'Alex Ben Cal Dan Eddie Finn Gabe Harry Ike Jake Kit Leo Max Nate Ollie Pat Reece Sam Tom Zak Kofi Dele Yaw Emeka Jamal Omar Tariq Ravi Kenji Min'.split(' '),
  England:'Hughes Okafor Bennett Patel Doyle Mensah Clarke Reid Hartley Fenwick Ashworth Whitlock Kingsley Draper Crane Thornton Adeyemi Barnes Coleman Eze Fletcher Grealey Hollis Iwu Jessop Kelly Lomax Marsh Nwosu Otley'.split(' '),
  Scotland:'McAllan Drummond Geddes Kerr Laidlaw MacBride Nairn Ogilvie Paterson Ramsay Sinclair Tennant Urquhart Weir Baird Cairns Dunbar Forsyth Guthrie Hendry'.split(' '),
  Spain:'Herrera Casals Prieto Ochoa Lozano Ferrán Salvat Molina Navas Pardo Quintana Robles Serrano Tejada Ugarte Vidal Zamora Aranda Benítez Cortés'.split(' '),
  Italy:'Colombo Ferrante Mancuso Galli Bellini Rizzo Marchetti Abate Bruni Conti Donati Esposito Fontana Greco Lombardi Moretti Neri Orsini Parisi Sartori'.split(' '),
  Germany:'Brenner Albrecht Fuchs Dorn Hartung Vogt Kessler Weber Bauer Engel Franke Geiger Hahn Jansen Krause Lorenz Metzger Neumann Pfeiffer Schuster'.split(' '),
  France:'Mercier Laurent Girardot Fontaine Chevalier Rousseau Lemaire Brunet Diallo Traoré Bamba Camara Dubois Garnier Konaté Lefèvre Moreau Ndiaye Perrin Sissoko'.split(' '),
  USA:'Walker Reyes Coleman Brooks Hayes Jennings Ortiz Parker Ramirez Sullivan Torres Whitaker Bishop Carter Delgado Ellis Foster Griffin Hudson Mercer'.split(' '),
  Netherlands:'Visser Bakker Mulder Jansen Smit Meijer Kuiper Brouwer Hendriks Dekker Koster Willems Prins Verhoeven Schouten Postma Hoekstra Kramer Timmer Bosman'.split(' '),
  Portugal:'Almeida Carvalho Teixeira Moreira Tavares Coelho Barros Machado Freitas Antunes Pinto Nogueira Cardoso Matos Vaz Sequeira Faria Magalhães Rocha Lopes'.split(' '),
  Turkey:'Yıldız Demir Kaya Çelik Şahin Aydın Özkan Arslan Doğan Koç Kurt Polat Erdem Aksoy Güneş Tekin Bulut Kaplan Avcı Uysal'.split(' '),
  Brazil:'Oliveira Barbosa Ribeiro Nascimento Cavalcanti Figueiredo Pacheco Azevedo Batista Monteiro Ramos Siqueira Teles Viana Braga Duarte Farias Guedes Leal Xavier'.split(' '),
  Argentina:'Acosta Benegas Cabrera Domínguez Escudero Figueroa Giménez Herrero Iturbe Ledesma Maidana Nievas Ocampo Peralta Quiroga Ruggeri Sosa Toledo Vera Zárate'.split(' '),
  'Saudi Arabia':'Alharbi Alotaibi Alghamdi Alqahtani Alshehri Aldossari Alzahrani Almutairi Alomari Alsubaie Alfaraj Alamri Alasiri Albalawi Alhazmi Almalki Alnajjar Alrashid Alyami Alenezi'.split(' ')};
const FACES={};
/* a face from what is stored: "s5" a star, a number a made-up one, "me" you */
function faceBy(f){if(f==='me')return myFace();if(f==='mum')return{key:'mum'+G.look.sk,sk:G.look.sk,w:.88,h:.98,jaw:.1,hair:'long',hc:G.look.sk>2?'#1a120d':'#8a5a2b',hc2:'#c98a3a',ear:.8,brow:{a:.6,t:1},eye:{h:3,c:'#3a2a1c'},nose:{w:0,l:.95},mouth:'smile',beard:'',extra:[]};const k=String(f);if(FACES[k])return FACES[k];return FACES[k]=k[0]==='s'&&HK.CAST.football[+k.slice(1)]?HK.CAST.football[+k.slice(1)].face:HK.random(+f||1)}
/* you: chosen when you start, changed at the barber's */
const HAIRN={short:'Short',crop:'Crop',buzz:'Buzz cut',fringe:'Fringe',quiff:'Quiff',swept:'Swept back',parting:'Side parting',curtains:'Curtains',mohawk:'Mohawk',curls:'Curls',afro:'Afro',mop:'Mop top',long:'Long',tied:'Man bun',topknot:'Top knot',braids:'Braids',dreads:'Dreads',mullet:'Mullet',receding:'Receding',moon:'Half moon',bald:'Bald'};
const HCOL=['#17110d','#2a1c12','#5a3f28','#8a5a2b','#c98a3a','#e0c070','#b5452a','#9aa0a6','#f4f4f4','#ff5fa2','#3a86ff','#3ec46a'],BEARDN={'':'None',stubble:'Stubble',goatee:'Goatee',mous:'Moustache',chin:'Chin strip',full:'Full beard',big:'Big beard'},BANDS=['','#f4f4f4','#1a1a1a','#d7263d','#1b4fbf','#f5c400'];
const CELEB={slide:'Knee slide',plane:'Aeroplane',leap:'Leap and turn',robot:'The robot',bow:'Take a bow',shush:'Shush'};
const lookFor=n=>{const h=hash(n||'x');return{sk:h%5,hair:['short','crop','swept','curls','quiff','fringe'][h%6],hc:HCOL[(h>>4)%4],beard:'',band:'',cel:'slide'}};
function lookFace(k){return{key:'me'+JSON.stringify(k),name:'me',sk:k.sk,w:.95,h:1.01,jaw:.5,hair:k.hair,hc:k.hc,hc2:k.hc,ear:1.2,brow:{a:.7,t:2,c:k.hc==='#f4f4f4'||k.hc[1]==='f'||k.hc==='#3a86ff'||k.hc==='#3ec46a'?'#2a1c12':undefined},eye:{h:2,c:'#3a2a1c'},nose:{w:1,l:1},mouth:'smirk',beard:k.beard||'',extra:k.band?['band:'+k.band]:[]}}
const myFace=()=>lookFace(G.look||(G.look=lookFor(G.name)));
/* small copies of the heads, sharp at the size they are drawn */
const SMALL={};
function headSprite(f,view,mood,px){const w=Math.max(12,Math.round(px)),k=(f.key||f.name)+view+mood+w;let c=SMALL[k];if(c)return c;const src=view==='back'?HK.back(f):HK.face(f,mood);c=document.createElement('canvas');c.width=w;c.height=Math.round(w*HK.GH/HK.GW);let a=src,sw=src.width;while(sw>w*2.2){const q=document.createElement('canvas');q.width=Math.round(sw/2);q.height=Math.round(q.width*HK.GH/HK.GW);q.getContext('2d').drawImage(a,0,0,q.width,q.height);a=q;sw=q.width}
  const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,0,0,c.width,c.height);const ks=Object.keys(SMALL);if(ks.length>260)for(const x of ks.slice(0,90))delete SMALL[x];return SMALL[k]=c}
const faceImg=(f,mood,cls)=>`<img class="pf ${cls||''}" src="${HK.url?HK.url(Object.assign({},f,{name:f.key||f.name}),mood):HK.face(f,mood||'n').toDataURL()}" alt="">`;
const shortN=n=>{const p=n.split(' ');return p.length>1?p[0][0]+'. '+p.slice(1).join(' '):n},lastN=n=>n.split(' ').slice(1).join(' ')||n;
function mkSquad(lg,code,str){const sq=[],S0=FN[lg]||FN.England,used=new Set();for(const i in STAR_AT)if(STAR_AT[i]===code){const c=HK.CAST.football[i];sq.push([c.name,STAR_POS[i]||'FW',Math.min(96,Math.round(str+7)),'s'+i,0,0,0,0,ri(24,32)])}
  const need={FW:2,MF:2,DF:2,GK:1};for(const p in need){let n=need[p]-sq.filter(x=>x[1]===p).length;while(n-->0){let nm;do nm=pick(FN.x)+' '+pick(S0);while(used.has(nm));used.add(nm);sq.push([nm,p,Math.round(clamp(str+rnd(-6,5),35,93)),ri(1,1e6),0,0,0,0,ri(18,33)])}}return sq}
