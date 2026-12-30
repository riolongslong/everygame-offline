from obs import *;import unicodedata,csv
SP=str.maketrans({'ø':'o','Ø':'o','đ':'d','Đ':'d','ð':'d','ł':'l','Ł':'l','ß':'ss','æ':'ae','Æ':'ae','œ':'oe','ı':'i','þ':'th','ħ':'h'})
norm=lambda s:re.sub(r'[^a-z ]','',unicodedata.normalize('NFKD',s.translate(SP)).encode('ascii','ignore').decode().lower().replace('-',' ')).strip()
key=lambda s:norm(s).replace(' ','')
D=json.load(open('/home/user/everygame-offline/crossbar/data.json'));PL=D['p'];NAT={n[0]:i for i,n in enumerate(D['nats'])}
IOC=dict(x.split(':') for x in """ENG:England|FRA:France|ESP:Spain|GER:Germany|ITA:Italy|BRA:Brazil|ARG:Argentina|POR:Portugal|NED:Netherlands|BEL:Belgium|NOR:Norway|SWE:Sweden|DEN:Denmark|SCO:Scotland|WAL:Wales|NIR:Northern Ireland|IRL:Ireland|URU:Uruguay|CRO:Croatia|TUR:Turkey|NGA:Nigeria|CZE:Czechia|POL:Poland|AUS:Australia|PER:Peru|SVN:Slovenia|CHI:Chile|USA:USA|GAB:Gabon|KOR:South Korea|MKD:North Macedonia|CIV:Ivory Coast|FIN:Finland|SEN:Senegal|EGY:Egypt|BIH:Bosnia|SRB:Serbia|SUI:Switzerland|AUT:Austria|UKR:Ukraine|RUS:Russia|GHA:Ghana|CMR:Cameroon|MAR:Morocco|ALG:Algeria|TUN:Tunisia|MLI:Mali|COL:Colombia|ECU:Ecuador|PAR:Paraguay|VEN:Venezuela|MEX:Mexico|CAN:Canada|JPN:Japan|GRE:Greece|HUN:Hungary|ROU:Romania|BUL:Bulgaria|SVK:Slovakia|ALB:Albania|KOS:Kosovo|MNE:Montenegro|GEO:Georgia|ARM:Armenia|ISL:Iceland|JAM:Jamaica|COD:DR Congo|CGO:Congo|GUI:Guinea|GNB:Guinea-Bissau|BFA:Burkina Faso|ANG:Angola|CPV:Cape Verde|TOG:Togo|BEN:Benin|GAM:Gambia|MOZ:Mozambique|ZIM:Zimbabwe|ZAM:Zambia|RSA:South Africa|UZB:Uzbekistan|IRN:Iran|IRQ:Iraq|ISR:Israel|LUX:Luxembourg|SUR:Suriname|CUW:Curaçao|HON:Honduras|CRC:Costa Rica|PAN:Panama|DOM:Dominican Republic|HAI:Haiti|NZL:New Zealand|MDA:Moldova|LTU:Lithuania|LVA:Latvia|EST:Estonia|BLR:Belarus|KAZ:Kazakhstan|AZE:Azerbaijan|CYP:Cyprus|EQG:Equatorial Guinea|CTA:Central African Republic|MAD:Madagascar|COM:Comoros|MTN:Mauritania|LBY:Libya|IDN:Indonesia|PHI:Philippines|BOL:Bolivia|SLE:Sierra Leone|LBR:Liberia|KEN:Kenya|TAN:Tanzania|UGA:Uganda|BDI:Burundi|RWA:Rwanda|CUB:Cuba|FRO:Faroe Islands|MLT:Malta|MTQ:Martinique|GLP:Guadeloupe|SKN:St. Kitts & Nevis|TRI:Trinidad|QAT:Qatar|JOR:Jordan|PLE:Palestine|SYR:Syria|LBN:Lebanon|KSA:Saudi Arabia|CHN:China|GUA:Guatemala|SLV:El Salvador|NCA:Nicaragua""".split('|'))
def natof(c):return NAT.get(IOC.get(c or '','?'))
miss=collections.Counter(o['nat'] for o in [] )
IX=collections.defaultdict(list)
for i,p in enumerate(PL):
    for a in [p[0]]+(p[7] if len(p)>7 else []):IX[key(a)].append(i)
def match(t,o,born=0):
    """who in our list is this? returns index, 'new' or 'ask'"""
    c=[]
    for n in (o['n'],re.sub(r' \(.*','',t)):
        for i in IX.get(key(n),[]):
            if i not in c:c.append(i)
    n=natof(o.get('nat'));cl={int(x) for x in o['c']}|set(o.get('loan',[]))
    young=[i for i in c if not PL[i][1] or PL[i][1]>=1984]
    if born:
        g=[i for i in c if PL[i][1]==born] or [i for i in c if PL[i][1] and abs(PL[i][1]-born)==1 and (n is None or PL[i][2]==n or cl&set(PL[i][3]))] or [i for i in c if not PL[i][1] and (n is None or PL[i][2]==n) and len(c)==1]
        return g[0] if g else 'new'
    g=[i for i in young if cl&set(PL[i][3])]
    if len(g)==1:return g[0]
    g=[i for i in young if n is not None and PL[i][2]==n and PL[i][1]>=1984]
    if len(g)==1 and len(norm(o['n']).split())>1:return g[0]
    return 'ask' if young else 'new?'
