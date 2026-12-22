"""Teams, leagues and awards for Prospect's three leagues. make_names.py turns this and the .txt squads into ../r0_names.js."""
NBA=[l.split('|') for l in """ATL|Atlanta Hawks|#c8102e|E|Southeast|Hawks
BOS|Boston Celtics|#007a33|E|Atlantic|Celtics
BKN|Brooklyn Nets|#2b2b2f|E|Atlantic|Nets
CHA|Charlotte Hornets|#00788c|E|Southeast|Hornets
CHI|Chicago Bulls|#ce1141|E|Central|Bulls
CLE|Cleveland Cavaliers|#860038|E|Central|Cavaliers
DET|Detroit Pistons|#1d42ba|E|Central|Pistons
IND|Indiana Pacers|#002d62|E|Central|Pacers
MIA|Miami Heat|#98002e|E|Southeast|Heat
MIL|Milwaukee Bucks|#00471b|E|Central|Bucks
NYK|New York Knicks|#f58426|E|Atlantic|Knicks
ORL|Orlando Magic|#0077c0|E|Southeast|Magic
PHI|Philadelphia 76ers|#006bb6|E|Atlantic|76ers
TOR|Toronto Raptors|#b4001f|E|Atlantic|Raptors
WAS|Washington Wizards|#e31837|E|Southeast|Wizards
DAL|Dallas Mavericks|#00538c|W|Southwest|Mavericks
DEN|Denver Nuggets|#0e2240|W|Northwest|Nuggets
GSW|Golden State Warriors|#1d428a|W|Pacific|Warriors
HOU|Houston Rockets|#ba0c2f|W|Southwest|Rockets
LAC|LA Clippers|#c8102e|W|Pacific|Clippers
LAL|Los Angeles Lakers|#552583|W|Pacific|Lakers
MEM|Memphis Grizzlies|#5d76a9|W|Southwest|Grizzlies
MIN|Minnesota Timberwolves|#236192|W|Northwest|Timberwolves
NOP|New Orleans Pelicans|#0c2340|W|Southwest|Pelicans
OKC|Oklahoma City Thunder|#007ac1|W|Northwest|Thunder
PHX|Phoenix Suns|#e56020|W|Pacific|Suns
POR|Portland Trail Blazers|#e03a3e|W|Northwest|Trail Blazers
SAC|Sacramento Kings|#5a2d81|W|Pacific|Kings
SAS|San Antonio Spurs|#8a8d8f|W|Southwest|Spurs
UTA|Utah Jazz|#753bbd|W|Northwest|Jazz""".splitlines()]
CUP=[('East A','E','DET TOR ORL MIL BKN'),('East B','E','NYK CLE PHI MIA IND'),('East C','E','BOS ATL CHA CHI WAS'),('West A','W','DEN HOU PHX DAL UTA'),('West B','W','OKC MIN LAC NOP MEM'),('West C','W','SAS LAL POR GSW SAC')]
ACAD=[l.split('|') for l in """MVA|Montverde Academy|#00573f|E|48
IMG|IMG Academy|#1b365d|E|47
CBS|Christopher Columbus|#12284b|E|47
OAK|Oak Hill Academy|#8c1515|E|41
LIL|Long Island Lutheran|#c8102e|E|44
PVI|Paul VI Catholic|#2b2b2f|E|42
BRW|Brewster Academy|#003087|E|43
DME|DME Academy|#6a1b9a|E|38
LNK|Link Academy|#1f7a4d|W|46
PRO|Prolific Prep|#d97706|W|47
SUN|Sunrise Christian|#7b2d26|W|42
AZC|AZ Compass Prep|#c2410c|W|44
WAS|Wasatch Academy|#0e7490|W|42
SCN|Sierra Canyon|#1e3a8a|W|43
LUM|La Lumiere School|#374151|W|41
BGO|Bishop Gorman|#c05621|W|39""".splitlines()]
# conference | side for the all-star game | base strength ; then CODE|School|wiki nickname|colour|strength adjustment
NCAA={
'ACC':('E',57,"""BC|Boston College|Eagles|#8a100b|-3
CAL|California|Golden Bears|#003262|-2
CLEM|Clemson|Tigers|#f56600|1
DUKE|Duke|Blue Devils|#00339b|8
FSU|Florida State|Seminoles|#782f40|-1
GT|Georgia Tech|Yellow Jackets|#a08a3f|-2
LOU|Louisville|Cardinals|#ad0000|6
MIA|Miami|Hurricanes|#f47321|5
NCST|NC State|Wolfpack|#cc0000|2
UNC|North Carolina|Tar Heels|#4b9cd3|4
ND|Notre Dame|Fighting Irish|#0c2340|-1
PITT|Pittsburgh|Panthers|#003594|-2
SMU|SMU|Mustangs|#0033a0|2
STAN|Stanford|Cardinal|#8c1515|-1
SYR|Syracuse|Orange|#f76900|0
UVA|Virginia|Cavaliers|#232d4b|6
VT|Virginia Tech|Hokies|#630031|0
WAKE|Wake Forest|Demon Deacons|#8c734b|0"""),
'SEC':('E',59,"""ALA|Alabama|Crimson Tide|#9e1b32|3
ARK|Arkansas|Razorbacks|#9d2235|5
AUB|Auburn|Tigers|#0c2340|2
FLA|Florida|Gators|#0021a5|8
UGA|Georgia|Bulldogs|#ba0c2f|0
UK|Kentucky|Wildcats|#0033a0|4
LSU|LSU|Tigers|#461d7c|1
MSST|Mississippi State|Bulldogs|#660000|-1
MIZ|Missouri|Tigers|#c49a2a|1
OU|Oklahoma|Sooners|#841617|-1
MISS|Ole Miss|Rebels|#14213d|-1
SC|South Carolina|Gamecocks|#73000a|-3
TENN|Tennessee|Volunteers|#ff8200|6
TEX|Texas|Longhorns|#bf5700|6
TAMU|Texas A&M|Aggies|#500000|1
VAN|Vanderbilt|Commodores|#866d4b|4"""),
'Big Ten':('E',58,"""ILL|Illinois|Fighting Illini|#e84a27|8
IND|Indiana|Hoosiers|#990000|3
IOWA|Iowa|Hawkeyes|#c9a100|2
MD|Maryland|Terrapins|#e03a3e|-1
MICH|Michigan|Wolverines|#00274c|5
MSU|Michigan State|Spartans|#18453b|7
MINN|Minnesota|Golden Gophers|#7a0019|-2
NEB|Nebraska|Cornhuskers|#d00000|3
NW|Northwestern|Wildcats|#4e2a84|-2
OSU|Ohio State|Buckeyes|#bb0000|2
ORE|Oregon|Ducks|#154733|0
PSU|Penn State|Nittany Lions|#041e42|-4
PUR|Purdue|Boilermakers|#a58a4a|4
RUT|Rutgers|Scarlet Knights|#cc0033|-4
UCLA|UCLA|Bruins|#2774ae|3
USC|USC|Trojans|#990000|3
WASH|Washington|Huskies|#4b2e83|0
WIS|Wisconsin|Badgers|#c5050c|3"""),
'Big 12':('W',59,"""ARIZ|Arizona|Wildcats|#ab0520|8
ASU|Arizona State|Sun Devils|#8c1d40|-2
BAY|Baylor|Bears|#154734|1
BYU|BYU|Cougars|#002e5d|4
CIN|Cincinnati|Bearcats|#e00122|-1
COLO|Colorado|Buffaloes|#a68b3c|-2
HOU|Houston|Cougars|#c8102e|7
ISU|Iowa State|Cyclones|#c8102e|4
KU|Kansas|Jayhawks|#0051ba|5
KSU|Kansas State|Wildcats|#512888|-2
OKST|Oklahoma State|Cowboys|#fe5c00|-1
TCU|TCU|Horned Frogs|#4d1979|1
TTU|Texas Tech|Red Raiders|#cc0000|4
UCF|UCF|Knights|#8a7a45|-2
UTAH|Utah|Utes|#cc0000|-3
WVU|West Virginia|Mountaineers|#002855|0"""),
'Big East':('E',57,"""BUT|Butler|Bulldogs|#13294b|-1
CREI|Creighton|Bluejays|#005ca9|2
DEP|DePaul|Blue Demons|#005eb8|-3
GTWN|Georgetown|Hoyas|#041e42|-1
MARQ|Marquette|Golden Eagles|#003366|1
PROV|Providence|Friars|#4a4a4a|0
SJU|St. John's|Red Storm|#d41b2c|7
HALL|Seton Hall|Pirates|#004488|-1
CONN|UConn|Huskies|#000e2f|10
NOVA|Villanova|Wildcats|#00205b|3
XAV|Xavier|Musketeers|#0c2340|0"""),
'Pac-12':('W',54,"""BOIS|Boise State|Broncos|#0033a0|1
CSU|Colorado State|Rams|#1e4d2b|0
FRES|Fresno State|Bulldogs|#db0032|-3
GONZ|Gonzaga|Bulldogs|#041e42|10
ORST|Oregon State|Beavers|#dc4405|-3
SDSU|San Diego State|Aztecs|#a6192e|4
TXST|Texas State|Bobcats|#501214|-4
USU|Utah State|Aggies|#0f2439|3
WSU|Washington State|Cougars|#981e32|-2"""),
'Atlantic 10':('E',51,"""DAV|Davidson|Wildcats|#c8102e|0
DAY|Dayton|Flyers|#ce1141|4
DUQ|Duquesne|Dukes|#041e42|0
FOR|Fordham|Rams|#860038|-2
GMU|George Mason|Patriots|#006633|2
GW|George Washington|Revolutionaries|#033c5a|1
LAS|La Salle|Explorers|#00833e|-3
LUC|Loyola Chicago|Ramblers|#7d2248|0
URI|Rhode Island|Rams|#75b2dd|-1
RICH|Richmond|Spiders|#990000|-1
SBU|St. Bonaventure|Bonnies|#54261a|0
SJO|Saint Joseph's|Hawks|#9e1b32|0
SLU|Saint Louis|Billikens|#003da5|5
VCU|VCU|Rams|#c79a00|5"""),
'American':('W',51,"""CLT|Charlotte|49ers|#046a38|-2
ECU|East Carolina|Pirates|#592a8a|-2
FAU|Florida Atlantic|Owls|#003366|1
MEM|Memphis|Tigers|#003087|5
UNT|North Texas|Mean Green|#00853e|1
RICE|Rice|Owls|#00205b|-3
USF|South Florida|Bulls|#006747|2
TEM|Temple|Owls|#9d2235|0
TUL|Tulane|Green Wave|#006747|0
TLSA|Tulsa|Golden Hurricane|#002d72|2
UAB|UAB|Blazers|#1e6b52|1
UTSA|UTSA|Roadrunners|#0c2340|-4
WICH|Wichita State|Shockers|#a88a1c|1"""),
'Mountain West':('W',51,"""AFA|Air Force|Falcons|#003087|-5
GCU|Grand Canyon|Antelopes|#522398|2
HAW|Hawaii|Rainbow Warriors|#024731|-1
NEV|Nevada|Wolf Pack|#003366|1
UNM|New Mexico|Lobos|#ba0c2f|3
SJSU|San Jose State|Spartans|#0055a2|-4
UNLV|UNLV|Runnin' Rebels|#cf0a2c|1
UTEP|UTEP|Miners|#ff8200|-3
WYO|Wyoming|Cowboys|#6b4a2b|-2"""),
'Missouri Valley':('W',50,"""BEL|Belmont|Bruins|#0c2340|2
BRAD|Bradley|Braves|#a50000|1
DRKE|Drake|Bulldogs|#004477|0
ILST|Illinois State|Redbirds|#ce1126|1
MUR|Murray State|Racers|#002144|1
UNI|Northern Iowa|Panthers|#4b116f|1"""),
'West Coast':('W',50,"""LMU|Loyola Marymount|Lions|#ab0c2f|-1
SMC|Saint Mary's|Gaels|#d80024|6
SF|San Francisco|Dons|#00543c|2
SCU|Santa Clara|Broncos|#862633|4
PEPP|Pepperdine|Waves|#00205c|-3
USD|San Diego|Toreros|#003b70|-3""")}
