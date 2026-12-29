/* =================== THE LEAGUE: CLUBS, PEOPLE, CARDS ===================
   Everybody and every club here is made up. The lists below and one fixed dice give the same league on every device, so a save only has to
   remember a card's number: never reorder the lists, only add at the end. No page code in this file. */
const dice=s=>{let a=s>>>0||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const strN=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return h>>>0};
/* city, nickname, code, two colours, conference, division, what is on the badge (paths on a 48 grid), badge shape */
const TEAMS=[
['Boston','Harriers','BOS','#0f6b4f','#e9d9a6','E','Atlantic','M8 30c6-1 9-5 11-10l6-2 3-7 3 6 8 2-5 5c0 8-5 13-12 14l-2 6h-4l1-6c-4-1-7-3-9-8z',0],
['Brooklyn','Foundry','BKN','#22262d','#f07a2a','E','Atlantic','M8 18h22c2 4 6 6 11 6-2 5-6 7-10 8v4l5 5H15l5-5v-5c-6-1-11-6-12-13z',3],
['New York','Skyline','NYC','#1d4fa3','#f58426','E','Atlantic','M7 41V24h6V14h5v10h3V8l3-4 3 4v16h3v-7h6v7h5v17z',1],
['Philadelphia','Lanterns','PHI','#b3202c','#f3c64a','E','Atlantic','M20 5h8v4h4l4 7v20l-4 5H16l-4-5V16l4-7h4zM17 19v14h5V19zM26 19v14h5V19z',0],
['Toronto','Northmen','TOR','#5a1e6e','#d9dde6','E','Atlantic','M24 5c9 0 14 7 14 16v5h-7l-2 15-5 3-5-3-2-15h-7v-5C10 12 15 5 24 5zM14 21h7v3h-6zM27 21h7l-1 3h-6zM5 8l7 8-4 5zM43 8l-7 8 4 5z',2],
['Chicago','Gales','CHI','#0b2545','#7fd0ff','E','Central','M5 17h22c5 0 6-7 1-7-3 0-4 2-4 4h-4c0-5 4-8 8-8 11 0 10 15-1 15H5zM5 25h31c9 0 8 13 0 13-4 0-7-3-7-6h4c0 1 1 2 3 2 3 0 3-5 0-5H5z',1],
['Cleveland','Anchors','CLE','#7a1f34','#e8c05a','E','Central','M24 4a5 5 0 015 5c0 2-1 4-3 5v3h7v4h-7v16c5-1 9-4 10-9l-4 1 7-8 4 9-3-1c-2 9-9 13-16 13S10 38 8 29l-3 1 4-9 7 8-4-1c1 5 5 8 10 9V21h-7v-4h7v-3c-2-1-3-3-3-5a5 5 0 015-5z',0],
['Detroit','Dynamos','DET','#c22f2f','#1f3f8f','E','Central','M27 3L10 27h11l-4 18 20-26H26z',3],
['Indiana','Outriders','IND','#1c3a6e','#ffc23d','E','Central','M12 42V22C12 11 17 5 24 5s12 6 12 17v20h-7V22c0-6-2-9-5-9s-5 3-5 9v20zM9 38h13v6H9zM26 38h13v6H26z',2],
['Milwaukee','Brewhounds','MIL','#17502f','#f0e2bd','E','Central','M9 9l9 5h12l9-5-1 15-6 8-2 8-6 4-6-4-2-8-6-8zM16 21l5 3-5 2zM32 21l-5 3 5 2zM21 32h6l-3 4z',1],
['Atlanta','Firebirds','ATL','#d6322b','#ffd166','E','Southeast','M24 44C10 36 8 25 14 14c1 5 3 7 5 8-1-8 2-14 8-19-1 7 3 9 6 14 1-2 1-4 0-6 9 10 7 25-9 33zM24 38c5-4 6-8 2-13-1 4-6 6-2 13z',2],
['Charlotte','Copperheads','CHA','#0f7f87','#e58a3c','E','Southeast','M34 11c-3-6-19-6-19 3 0 9 18 6 18 15 0 6-9 7-13 3l-6 5c8 8 27 5 27-9 0-14-18-11-18-15 0-3 6-2 7 1zM34 9l8-3-4 7z',1],
['Miami','Riptide','MIA','#101820','#ff3d7f','E','Southeast','M4 32c8 0 8-9 14-17S35 6 42 13c-6-1-11 2-10 7 1 4 6 5 12 3v9c-5 6-10 3-13 0-5 5-10 5-14 0-4 4-9 4-13 0zM4 40c5 3 9 3 13-1 4 4 9 4 14 0 4 4 9 4 13 0v4H4z',2],
['Orlando','Comets','ORL','#1d2f7c','#9fe0ff','E','Southeast','M33 8l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1zM22 20L4 38l15-12zM25 28L10 44l17-12zM17 17L5 27l12-7z',0],
['Washington','Owls','WAS','#33415c','#d8b26a','E','Southeast','M8 6l9 6h14l9-6-2 13c0 14-5 23-14 25C15 42 10 33 10 19zM17 17a5 5 0 100 10 5 5 0 000-10zM31 17a5 5 0 100 10 5 5 0 000-10zM22 27h4l-2 5z',1],
['Denver','Bighorns','DEN','#123a63','#f2b233','W','Northwest','M18 12h12l3 10-4 14-5 6-5-6-4-14zM16 12C6 8 2 17 5 24c2 5 8 5 9 1 1-3-3-4-4-2-1-5 1-7 5-6zM32 12c10-4 14 5 11 12-2 5-8 5-9 1-1-3 3-4 4-2 1-5-1-7-5-6z',0],
['Minnesota','Icebreakers','MIN','#1b6fae','#e8f6ff','W','Northwest','M22 3h4v9l6-5 3 3-9 8v4l4-2 3-11 4 1-2 8 8-2 1 4-12 3-3 2 3 2 12 3-1 4-8-2 2 8-4 1-3-11-4-2v4l9 8-3 3-6-5v9h-4v-9l-6 5-3-3 9-8v-4l-4 2-3 11-4-1 2-8-8 2-1-4 12-3 3-2-3-2L2 21l1-4 8 2-2-8 4-1 3 11 4 2v-4l-9-8 3-3 6 5z',1],
['Oklahoma','Stampede','OKC','#d9561f','#1f2f4f','W','Northwest','M7 9c-2 12 4 17 11 17l-2 8 4 8h8l4-8-2-8c7 0 13-5 11-17-3 7-7 9-12 8H19c-5 1-9-1-12-8zM18 26l4 2-3 2zM30 26l-4 2 3 2z',3],
['Portland','Timberjacks','POR','#1c1c1f','#d8343b','W','Northwest','M10 6l7 1 23 30-5 5L12 12zM8 9l8 9-3 7C6 23 4 16 8 9zM38 6l-7 1-7 9 4 5zM21 25L8 37l5 5 12-12z',0],
['Utah','Canyons','UTA','#7d3a1d','#ffb45a','W','Northwest','M3 40l8-18h7l3 6 6-17h9l9 29zM15 25l-4 11h9zM31 15l-5 14 8 7z',2],
['San Francisco','Fog','SFO','#24465e','#f3efe2','W','Pacific','M6 28h36v4H6zM10 35h28v4H10zM8 21c2-8 8-13 16-13s14 5 16 13h-5c-1-5-5-8-11-8s-10 3-11 8zM3 21h42v4H3z',1],
['Anaheim','Breakers','ANA','#0a7fc2','#fff1c9','W','Pacific','M5 33C7 17 18 8 31 9c-5 2-7 5-6 8 7-4 16-1 18 6-6-3-12-1-13 4-2 6 4 9 12 8v7H5z',2],
['Los Angeles','Palms','LAP','#3a1a5c','#ff9d3c','W','Pacific','M22 44c0-9 0-16 2-22-5-1-9 1-12 6-1-7 3-11 9-11-3-3-7-3-12-1 3-5 9-6 14-1 1-6 6-9 12-7-5 1-8 4-8 7 7-1 11 3 12 9-4-4-8-5-11-4-3 7-2 15-1 24z',0],
['Phoenix','Mirage','PHX','#c2401c','#ffd87a','W','Pacific','M24 6a10 10 0 0110 10H14A10 10 0 0124 6zM4 20h40v3H4zM9 27h30v3H9zM14 34h20v3H14zM19 40h10v3H19z',3],
['Sacramento','Gold','SAC','#3b2f63','#ffcf4d','W','Pacific','M24 4l17 14-17 27L7 18zM24 9L13 18h22zM14 21l10 17 10-17z',1],
['Dallas','Drifters','DAL','#173f8a','#c9d2de','W','Southwest','M4 31c5 1 8-1 9-5l3-14c3-3 6 0 8 1 2-1 5-4 8-1l3 14c1 4 4 6 9 5-3 7-12 9-20 9S7 38 4 31zM15 25c6 3 12 3 18 0l-1-4c-5 2-11 2-16 0z',2],
['Houston','Launch','HOU','#a3182e','#dfe4ea','W','Southwest','M24 3c6 5 8 12 8 20l5 6v9l-7-4H18l-7 4v-9l5-6c0-8 2-15 8-20zM24 15a3 3 0 100 7 3 3 0 000-7zM20 37h8l-4 9z',0],
['Memphis','Bluesmen','MEM','#23407a','#8fc5ff','W','Southwest','M17 6l22-3v28c0 5-5 8-9 7s-5-6-1-9c2-1 4-1 5-1V13l-12 2v21c0 5-5 8-9 7s-5-6-1-9c2-1 4-1 5-1z',1],
['New Orleans','Krewe','NOL','#1f5c3a','#e2b13c','W','Southwest','M24 3c5 5 6 10 2 17 6-7 16-6 16 2 0 6-7 8-10 4 4 0 5-4 2-5-4 0-6 4-7 8h6v5h-5c1 5 4 7-4 11-8-4-5-6-4-11h-5v-5h6c-1-4-3-8-7-8-3 1-2 5 2 5-3 4-10 2-10-4 0-8 10-9 16-2-4-7-3-12 2-17z',2],
['San Antonio','Scorpions','SAT','#26282c','#c8ccd2','W','Southwest','M24 5c8 0 13 5 12 12-1 5-7 6-9 2 3 1 5 0 5-3 0-4-4-6-8-6-3 0-4 2-4 4l4 4c5 0 7 4 7 9s-3 9-7 9-7-4-7-9 2-7 4-8l-4-5c0-6 2-9 7-9zM13 23l-8-4 2 8 7 2zM35 23l8-4-2 8-7 2zM14 33l-8 3 5 6 6-5zM34 33l8 3-5 6-6-5z',0]
].map((t,i)=>({i,city:t[0],nick:t[1],code:t[2],c1:t[3],c2:t[4],conf:t[5],div:t[6],ic:t[7],sh:t[8],name:t[0]+' '+t[1]}));
const POSX=['PG','SG','SF','PF','C'],POSN={PG:'Point guard',SG:'Shooting guard',SF:'Small forward',PF:'Power forward',C:'Centre'};
/* ---------- ratings: 28 of them, in five groups ---------- */
const AT=['mid','thr','ft','siq','odr','con','lay','dnk','pst','pas','hnd','swb','vis','oaw','prd','ind','stl','blk','daw','lat','spd','acc','str','vrt','sta','agi','orb','drb'];
const ATN={mid:'Mid-range',thr:'Three-point',ft:'Free throw',siq:'Shot IQ',odr:'Shot off the dribble',con:'Contested shot',lay:'Layup',dnk:'Dunk',pst:'Post scoring',pas:'Passing',hnd:'Ball handling',swb:'Speed with the ball',vis:'Court vision',oaw:'Attacking sense',prd:'Perimeter defence',ind:'Interior defence',stl:'Steal',blk:'Block',daw:'Defensive sense',lat:'Side to side',spd:'Speed',acc:'Acceleration',str:'Strength',vrt:'Leap',sta:'Stamina',agi:'Agility',orb:'Offensive rebound',drb:'Defensive rebound'};
const ATG=[['Shooting',['mid','thr','ft','siq','odr','con','lay','dnk','pst']],['Playmaking',['pas','hnd','swb','vis','oaw']],['Defence',['prd','ind','stl','blk','daw','lat']],['Physical',['spd','acc','str','vrt','sta','agi']],['Rebounding',['orb','drb']]];
const PB={PG:[0,0,4,0,2,-4,0,-18,-25,6,7,7,6,3,0,-22,2,-28,0,3,8,8,-14,-2,4,7,-25,-14],SG:[3,3,3,3,3,0,0,-8,-18,-3,2,3,-4,2,1,-18,1,-20,0,2,5,5,-8,2,3,5,-20,-10],SF:[1,1,0,1,-1,1,2,1,-8,-5,-3,-1,-6,1,2,-7,0,-10,1,1,2,2,0,3,3,2,-9,-3],PF:[0,-5,-3,0,-7,0,2,3,3,-9,-11,-8,-10,0,-6,4,-6,1,1,-6,-5,-5,7,1,1,-5,4,5],C:[-8,-22,-8,-2,-18,0,3,6,6,-11,-19,-16,-12,0,-14,7,-12,7,2,-12,-13,-13,12,0,-1,-12,8,8]};
/* playing styles: what each is better and worse at, and what he likes to do. t: three, d: drive, p: post up, s: pass, c: cut, k: set screens, h: help near the hoop, g: gamble for steals, b: crash the boards (1 is ordinary) */
const ARCH={
floor:{n:'Floor General',p:'PG',a:{pas:6,vis:7,hnd:2,thr:-4,con:-4},t:.8,d:.9,s:1.5,w:'Runs the offence and finds the open man.'},
creator:{n:'Shot Creator',p:'PG',a:{odr:7,mid:5,con:5,hnd:3,vis:-5,prd:-5},t:1.1,d:1.1,s:.8,w:'Makes his own shot off the dribble.'},
lockg:{n:'Defensive Guard',p:'PG',a:{prd:9,stl:8,lat:7,daw:5,thr:-7,odr:-6,con:-4},t:.8,d:.9,s:1.1,g:1.6,w:'Picks pockets and never lets you breathe.'},
snipp:{n:'Sharpshooter',p:'PG',a:{thr:9,mid:5,ft:5,siq:4,lay:-6,str:-5,prd:-5},t:1.7,d:.6,s:.95,w:'Leave him open once and it is three.'},
three:{n:'Three-Level Scorer',p:'SG',a:{mid:4,thr:3,lay:4,con:4,odr:3,prd:-5,vis:-4},t:1,d:1.1,s:.8,w:'Scores from anywhere.'},
snips:{n:'Sharpshooter',p:'SG',a:{thr:9,mid:5,siq:5,ft:5,lay:-7,dnk:-8,str:-6},t:1.8,d:.5,s:.9,w:'Lives behind the line.'},
slash:{n:'Slasher',p:'SG',a:{lay:8,dnk:9,vrt:7,acc:5,spd:4,thr:-9,mid:-4},t:.5,d:1.7,s:.8,c:1.5,w:'Head down, straight at the hoop.'},
twog:{n:'Two-Way Guard',p:'SG',a:{prd:7,lat:5,stl:5,daw:4,odr:-5,mid:-3},t:1.1,d:.9,g:1.2,w:'Guards the best man and hits the open shot.'},
pointf:{n:'Point Forward',p:'SF',a:{pas:9,vis:10,hnd:7,swb:5,thr:-4,con:-3},t:.8,d:1.1,s:1.45,w:'A forward who thinks like a guard.'},
twow:{n:'Two-Way Wing',p:'SF',a:{prd:7,daw:6,lat:5,ind:4,thr:3,odr:-7,hnd:-5},t:1.2,d:.8,c:1.1,h:1.2,w:'Defends every position and spaces the floor.'},
ath:{n:'Athletic Finisher',p:'SF',a:{dnk:9,vrt:9,lay:6,spd:5,acc:4,thr:-10,mid:-5},t:.45,d:1.5,c:1.7,b:1.2,w:'Lives above the rim.'},
wing:{n:'Scoring Wing',p:'SF',a:{mid:5,thr:4,con:5,odr:4,siq:3,prd:-5,drb:-4},t:1.2,d:1.1,s:.8,w:'Give him the ball and get out of the way.'},
str4:{n:'Stretch Four',p:'PF',a:{thr:14,mid:7,siq:4,ft:5,ind:-7,pst:-6,orb:-8,str:-4},t:1.8,d:.6,p:.4,k:1.1,b:.6,w:'Drags a big man out to the line.'},
insd:{n:'Inside Scorer',p:'PF',a:{pst:9,lay:6,dnk:5,con:4,thr:-12,prd:-5},t:.3,d:1.1,p:1.8,b:1.1,w:'Back to the basket, over either shoulder.'},
glass:{n:'Glass Cleaner',p:'PF',a:{orb:11,drb:10,str:5,vrt:3,thr:-12,mid:-7,pas:-3},t:.3,d:.8,p:.9,b:1.8,k:1.2,w:'If it comes off the rim it is his.'},
anch4:{n:'Defensive Anchor',p:'PF',a:{ind:9,blk:9,daw:7,str:4,thr:-9,odr:-8,mid:-5},t:.4,d:.7,p:.7,h:1.6,k:1.2,w:'The last man between you and the hoop.'},
rim:{n:'Rim Protector',p:'C',a:{blk:11,ind:8,vrt:5,daw:5,pst:-6,ft:-6,mid:-8},t:.1,d:.7,p:.6,h:1.8,k:1.2,c:1.2,w:'Swats what comes near him.'},
post:{n:'Post Scorer',p:'C',a:{pst:10,con:5,str:4,lay:3,ft:5,mid:5,blk:-7,lat:-4},t:.1,d:.6,p:2,w:'Feed him on the block.'},
str5:{n:'Stretch Five',p:'C',a:{thr:26,mid:14,ft:8,siq:5,ind:-7,blk:-5,orb:-8,dnk:-6},t:1.7,d:.5,p:.6,b:.7,w:'Seven feet tall and hits threes.'},
reb5:{n:'Rebounding Specialist',p:'C',a:{orb:11,drb:11,str:4,sta:4,pst:-5,blk:-3},t:.1,d:.6,p:.8,b:2,k:1.2,w:'Every miss is a second chance.'},
play5:{n:'Playmaking Big',p:'C',a:{pas:19,vis:20,hnd:12,oaw:5,mid:8,dnk:-6,blk:-6},t:.6,d:.8,p:1,s:1.6,k:1.3,w:'Runs the offence from the elbow.'}};
const archOf={PG:['floor','creator','lockg','snipp'],SG:['three','snips','slash','twog'],SF:['pointf','twow','ath','wing'],PF:['str4','insd','glass','anch4'],C:['rim','post','str5','reb5','play5']};
const rate=(pos,ar,ovr,sd)=>{const r=dice(sd),D=ARCH[ar].a,hi=ovr>88?.8:1;return Object.fromEntries(AT.map((k,i)=>[k,Math.round(clamp(ovr+PB[pos][i]*hi+(D[k]||0)*(D[k]<0?hi:1)+(r()+r()-1)*5,25,99))]))};
/* ---------- people. A letter before the names says which look goes with them: e pale, l olive, b dark, o east Asian, none any ---------- */
const NF=`Marcus Darnell Trey Jalen Andre Tyrone Malik Desmond Corey Terrence Isaiah Xavier Quincy Rashad Devin Kendrick Lamar Omari Darius Jamal Elijah Micah Trevon Dante Khalil Antoine Reggie Curtis Leon Winston Everett Clifton Jerome Nate Calvin Roscoe Amir Zeke Tobias Julius Deshawn Kareem Lionel Percy Booker Thaddeus Vernon Alonzo Emmett Garrison Hollis Dorian Keenan Cedric Marlon Dexter Rodrick Tavian Jaxon Kobe Brayden Cole Wyatt Grant Mason Brock Tanner Hudson Riley Caleb Drew Garrett Owen Chase Parker`.split(' ').filter(n=>n!=='Kobe'&&n!=='Kareem');
const NL=`Ransome Bellweather Crowder Oakes Hargrove Pettiway Lovelace Vance Merriweather Boone Delacroix Holloway Stackhurst Winfield Tolliver Beauford Prentiss Maddox Sorrell Gaines Whitlock Easley Broadnax Fontaine Kinsley Ambrose Dupree Hightower Langston Mabry Nettles Pickett Quarles Rutledge Shelby Thibault Underhill Vickers Wardlow Yancey Ashford Blackmon Caldwell Drayton Ellison Fairley Goodwin Hairston Ingersoll Jessup Kirkland Lattimore Mosley Northcutt Overton Pinkney Radcliffe Satterfield Tillman Upchurch Vaughan Westbrooke Yarborough Zimmer Archibald Birdsong Cobbins Dorsett Eastman Frazer Gladney Haywood Isom Joyner Kendall Lockett McRae Nance Odom Purnell Rountree Spratt Treadwell Usher Venable Womack Youngblood Alston Braxton Chatman Dancy Epps Flagg Greer Hollins Ivory Jarrell Kimbrough Ledbetter Mayfield Newsome Orr Peebles Ragland Sizemore Teague Vinson Wainwright Yates`.split(' ').filter(n=>n!=='Westbrooke');
const NX=`e|Matej Horvatin,Luka Brankovic,Nikolas Verhoeven,Jonas Lindqvist,Tomas Kazlauskas,Pavel Dvorsky,Emil Sorensen,Ilya Morozenko,Stefan Radulovic,Mikkel Aagaard,Bogdan Illescu,Janis Ozolins,Goran Petkovic,Lukas Brandauer,Andrej Zupancic,Viktor Halasz,Sander Dijkstra,Marko Jelenic,Oskar Nowakowski,Dario Bellucci
l|Mateo Villanueva,Rafael Quintanilha,Santiago Ferreyra,Thiago Bragança,Leandro Escobedo,Nicolas Arrieta,Joaquin Baldessari,Bruno Cavalheiro,Hector Marquina,Alvaro Ibarreta
b|Kwame Asantewa,Moussa Diabaté-Roy,Ousmane Keitala,Chidi Okonjo,Emeka Nwachukwu-Bell,Serge Mbalenga,Ibrahima Sarrault,Tendai Moyana,Abdou Ndoyelle,Pascal Kabongo-Lee,Yannick Toussainte,Mamadou Cisselle,Kofi Boatenga,Amadou Traorelle,Jordan Achebe-Fox
o|Daichi Morikawa,Wei Zhonghao,Min-jun Baek,Ren Takashiro,Li Jianfeng`;
const SPECIAL=NX.split('\n').flatMap(l=>{const[k,v]=l.split('|');return v.split(',').map(n=>[n,k])});
const LEGN=`Augustus Freeborn|C|post|Bill Hanratty|SG|snips|Leroy Quickstep|PG|creator|Moses Ironwood|C|reb5|Earl Fontenot|SF|ath|Hank Dombrowski|PF|insd|Clyde Mercer-Jones|PG|floor|Otis Thundercliff|C|rim|Gene Pellegrino|SF|wing|Walt Kingsbury|SF|pointf|Sonny Delgadillo|SG|three|Roland Bridgewater|PF|anch4|Dizzy Calloway|SG|slash|Big Sam Attaway|C|play5`.split('|');
const SLOT=['PG','SG','SF','PF','C','G','W','B'];
/* 240 players, eight to a club: five starters, a guard, a wing and a big man. Then fourteen legends of long ago */
const PEOPLE=(()=>{const r=dice(20181019),P=[],used=new Set;const sp=SPECIAL.slice();const nm=()=>{if(sp.length&&r()<.24)return sp.splice(Math.floor(r()*sp.length),1)[0];for(let i=0;i<200;i++){const f=NF[Math.floor(r()*NF.length)],l=NL[Math.floor(r()*NL.length)];if(used.has(l)&&used.size<NL.length-4||P.some(p=>p.n===f+' '+l))continue;used.add(l);return[f+' '+l,'']}return['Player '+P.length,'']};
  const tq=TEAMS.map(()=>r()*9-4.5);for(let t=0;t<30;t++)for(let s=0;s<8;s++){const[n,g]=nm(),pos=s<5?SLOT[s]:s===5?r()<.5?'PG':'SG':s===6?r()<.5?'SF':'PF':r()<.6?'C':'PF',A=archOf[pos],ar=A[Math.floor(r()*A.length)],b=s<5?69.5:61,u=(r()+r()+r()-1.5)*8.2,ovr=Math.round(clamp(b+u+tq[t]*.8+(s<5&&r()<.24?9:0),51,90)),age=19+Math.floor(r()*r()*19);
    P.push({i:P.length,n,g,t,s,pos,ar,ovr,age,num:Math.floor(r()*56),p2:pos==='PG'?'SG':pos==='SG'?r()<.5?'PG':'SF':pos==='SF'?r()<.5?'SG':'PF':pos==='PF'?r()<.5?'SF':'C':'PF'})}
  for(let t=0;t<30;t++){const S=new Set;for(const p of P.filter(p=>p.t===t)){while(S.has(p.num))p.num=(p.num+7)%56;S.add(p.num)}}
  for(let i=0;i<LEGN.length;i+=3){const pos=LEGN[i+1];P.push({i:P.length,n:LEGN[i],g:'',t:(i*7)%30,s:0,pos,ar:LEGN[i+2],ovr:95,age:30,num:[33,11,1,31,24,44,10,13,42,20,7,50,3,34][i/3],p2:{PG:'SG',SG:'SF',SF:'PF',PF:'C',C:'PF'}[pos],leg:1})}
  return P})();
/* ---------- how high and heavy, and what they look like ---------- */
const NAMES={phys:{},faces:{}};
for(const p of PEOPLE){const r=dice(strN(p.n)),ht=Math.round({PG:74.5,SG:77,SF:79.4,PF:81.4,C:84}[p.pos]+(r()+r()-1)*3.6+({str5:.6,rim:.8,floor:-.4}[p.ar]||0)),bulk=ARCH[p.ar].a.str||0,lb=Math.round(ht*ht/6084*206+(r()-.5)*22+bulk*1.6);p.ht=ht;p.lb=lb;NAMES.phys[p.n]=ht+'|'+lb;
  const sk=p.g==='e'?r()<.75?0:1:p.g==='l'?1+(r()<.5?1:0):p.g==='b'?4+(r()<.5?1:0):p.g==='o'?r()<.6?0:1:[2,3,4,5,3,4,3,2,4,5,1,0][Math.floor(r()*12)],pale=sk<2,hair=p.g==='o'?[0,4][Math.floor(r()*2)]:pale?[1,2,3,2,1,5][Math.floor(r()*6)]:[0,4,1,0][Math.floor(r()*4)],st=p.g==='o'?'sws'[Math.floor(r()*3)]:pale?'swbszmsw'[Math.floor(r()*8)]:'zshcrdDatzcd'[Math.floor(r()*12)];
  NAMES.faces[p.n]=''+sk+hair+(p.leg&&!pale?'aahz'[p.i%4]:'zshabocrdDwmt'.includes(st)?st:'s')+'--uugmfB'[Math.floor(r()*(p.age>24?8:5))]+(r()<.13?'H':r()<.07?'K':'')+(r()<.16?'S':'')}
/* ---------- cards ---------- */
const RAR=[{k:'bronze',n:'Bronze',lo:50,c:['#8a4b22','#e0995c','#5a2c10']},{k:'silver',n:'Silver',lo:65,c:['#6d7886','#e8eef4','#3a424d']},{k:'gold',n:'Gold',lo:75,c:['#a87412','#ffe07a','#5e3d05']},{k:'elite',n:'Elite',lo:85,c:['#a3121f','#ff5a5f','#4a0610']},{k:'super',n:'Superstar',lo:90,c:['#1746c9','#63d5ff','#071a55']},{k:'legend',n:'Legendary',lo:95,c:['#6a1fc2','#e79bff','#260850']},{k:'icon',n:'Icon',lo:99,c:['#111318','#ffd970','#000000']}];
const rarOf=o=>{let r=0;RAR.forEach((q,i)=>{if(o>=q.lo)r=i});return r};
/* programmes: special editions with their own art, tokens, tasks and sets */
const PROG={
core:{n:'Core',ed:'Season',c:['#16202f','#2b3d57','#8fa7c4']},
open:{n:'Opening Night',ed:'Opener',tok:'Tip-off token',c:['#0c2b6b','#1f7bff','#9fe8ff'],pt:'rays',w:'The first night of the season, and everybody is unbeaten.'},
rook:{n:'Rookie Revolution',ed:'Rookie',tok:'Rookie token',c:['#0f5a2c','#39d06b','#f4ff7a'],pt:'pop',w:'Young legs, no fear.'},
star:{n:'All-Star Weekend',ed:'All-Star',tok:'Star token',c:['#5a0f2e','#ff2f6d','#ffd36b'],pt:'stars',w:'The best in the league, showing off.'},
dunk:{n:'Dunk Contest',ed:'Above the Rim',tok:'Slam token',c:['#5b1c00','#ff7a1a','#ffe27a'],pt:'burst',w:'Fifties across the board.'},
spla:{n:'Splash Masters',ed:'Splash',tok:'Splash token',c:['#013a56','#00b7e8','#eafcff'],pt:'waves',w:'Three-point specialists. Bring a towel.'},
wall:{n:'Defensive Wall',ed:'Lockdown',tok:'Wall token',c:['#26292f','#8d97a6','#ffb22e'],pt:'bricks',w:'Nothing easy, ever.'},
bigs:{n:'Big Man Nation',ed:'Giant',tok:'Giant token',c:['#3b1f0a','#b9712f','#ffe0a8'],pt:'towers',w:'The paint belongs to them.'},
flas:{n:'Flashback',ed:'Flashback',tok:'Retro token',c:['#4b1a5c','#ff6fb1','#3ff0e0'],pt:'retro',w:'The same players, thirty years too late.'},
play:{n:'Playoff Heroes',ed:'Playoff',tok:'Trophy token',c:['#1a1a1f','#d4a52a','#fff3c4'],pt:'laurel',w:'They were good all year. Then they got better.'},
lege:{n:'Court Legends',ed:'Legend',tok:'Legend token',c:['#0d0d10','#a98cff','#ffe9a8'],pt:'marble',w:'The old men your grandad goes on about. He is right.'}};
const PROGS=Object.keys(PROG).filter(k=>k!=='core');
const LADDER=[80,81,82,83,84,85,86,87,88,90,91,92,94,96];
const CARDS=[],CARD={};
function addCard(id,p,prog,ovr){const c={id,p:p.i,prog,ovr,pos:p.pos,p2:p.p2,ar:p.ar,t:p.t,rar:rarOf(ovr)};let a=null;Object.defineProperty(c,'a',{get:()=>a||(a=rate(p.pos,p.ar,ovr,strN(id)))});CARDS.push(c);CARD[id]=c}
PEOPLE.filter(p=>!p.leg).forEach(p=>addCard('c'+p.i,p,'core',p.ovr));
{const cur=PEOPLE.filter(p=>!p.leg),used={},by=(f,n=14)=>{const L=cur.map(p=>[p,f(p)-(used[p.i]||0)*7]).filter(x=>x[1]>-900).sort((a,b)=>b[1]-a[1]||a[0].i-b[0].i).slice(0,n).map(x=>x[0]);L.forEach(p=>used[p.i]=(used[p.i]||0)+1);return L.sort((a,b)=>a.ovr-b.ovr||a.i-b.i)};
  const A=(p,k)=>CARD['c'+p.i].a[k],P={star:by(p=>p.ovr),rook:by(p=>p.age<=22?p.ovr:-999),spla:by(p=>A(p,'thr')+p.ovr*.2),dunk:by(p=>A(p,'dnk')+A(p,'vrt')*.6),wall:by(p=>A(p,'daw')+Math.max(A(p,'prd'),A(p,'ind'))),bigs:by(p=>p.ht+p.ovr*.35+(p.pos==='C'?8:p.pos==='PF'?0:-60)),play:by(p=>p.ovr+(p.age>25?5:0)),flas:by(p=>p.age>26?p.ovr:-999),open:by(p=>p.ovr+(p.s<5?2:0))};
  for(const k of PROGS){if(k==='lege'){PEOPLE.filter(p=>p.leg).forEach((p,i)=>addCard('lege'+i,p,'lege',[92,92,93,93,94,94,95,95,96,96,97,97,98,99][i]));continue}P[k].forEach((p,i)=>addCard(k+i,p,k,Math.max(LADDER[i],Math.min(97,p.ovr+3))))}}
const WHO=c=>PEOPLE[c.p],lastN=n=>n.split(' ').slice(-1)[0],firstN=n=>n.split(' ').slice(0,-1).join(' ');
/* ---------- coaches: a system each. Suit your players to it and they play a little better ---------- */
const SYS={bal:{n:'Balanced',w:'No holes, no fuss. Suits everybody a little.',ar:null},run:{n:'Run and Gun',w:'Push after every rebound and shoot early.',ar:['floor','slash','ath','creator','pointf','twog'],off:{pace:1.35,three:1.05,drive:1.15},def:{press:1.1}},shoot:{n:'Sharpshooter',w:'Spread the floor. Threes, and the pass that makes them.',ar:['snipp','snips','wing','str4','str5','three'],off:{three:1.5,post:.5,pass:1.15,pace:1.05}},lock:{n:'Lockdown',w:'Slow it down, crowd the ball, help early.',ar:['lockg','twog','twow','anch4','rim'],off:{pace:.85},def:{press:1.35,help:1.3}},big:{n:'Big Man',w:'Pound it inside and own the boards.',ar:['insd','glass','anch4','post','reb5','rim'],off:{post:1.9,three:.65,pace:.9},def:{board:1.3}},small:{n:'Small Ball',w:'Five men who can run, switch and shoot.',ar:['creator','three','pointf','twow','str4','play5','twog'],off:{pace:1.2,three:1.25,drive:1.2,post:.4},def:{sw:1.6,board:.85}}};
const SYSK=Object.keys(SYS);
const COACHES=`Hal Brannigan|Rudy Okafor-Lane|Dino Castellaro|Bo Stratton|Wendell Pike|Gus Tremaine|Mack Doyle|Clarence Whitcomb|Ty Rosario|Nicu Petrescu|Big Ed Lomax|Colm Fitzgibbon|Yago Reyes|Archie Van Dorn|Solomon Wright|Ingmar Halvorsen|Mickey Tran|Delbert Hopkins|Roy Kettleman|Farid Nazari|Carmine Abruzzo|Lionel Swope|Patrice Laurier|Gordy McAllister|Tariq Rhodes|Otto Breuer|Desmond Achterberg|Shane Vandermeer|Jackie Boudreaux|Emeritus Cole`.split('|').map((n,i)=>{const o=[60,62,63,61,64,62,66,68,70,67,72,71,69,76,78,80,77,82,81,79,85,86,87,88,86,91,92,90,95,99][i];return{i,id:'k'+i,n,ovr:o,rar:rarOf(o),sys:SYSK[(i*5+(i>5?1:0)+(i>17?2:0))%6]}});
/* what a card is worth, before the market has its say */
const baseVal=o=>Math.round(90*Math.exp((o-55)*.142)*(o>=95?1.35:1)*(o>=99?1.7:1));
const nice=n=>{const s=n<500?10:n<5000?50:n<50000?500:n<500000?1000:5000;return Math.max(20,Math.round(n/s)*s)};
