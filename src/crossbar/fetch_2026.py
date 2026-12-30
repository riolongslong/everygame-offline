from wp import *;from clubs import ART
import re
SE="Arsenal F.C.|Manchester City F.C.|Aston Villa F.C.|FC Barcelona|Real Madrid CF|Inter Milan|SSC Napoli|FC Bayern Munich|Paris Saint-Germain FC|RC Lens"
X=["List of men's footballers with 100 or more international caps","List of men's footballers with 50 or more international goals","Premier League Golden Boot","Premier League records and statistics","List of Premier League hat-tricks","List of La Liga hat-tricks","List of Serie A hat-tricks","List of Bundesliga hat-tricks","List of Ligue 1 hat-tricks","List of UEFA Champions League hat-tricks","List of footballers with 100 or more Premier League goals","List of La Liga top scorers","List of Serie A players with 100 or more goals","List of Ligue 1 top scorers","List of Bundesliga top scorers","2026–27 Premier League","2026–27 La Liga","2026–27 Serie A","2026–27 Bundesliga","2026–27 Ligue 1","2026–27 UEFA Champions League league phase","2025–26 Segunda División","List of Spanish football transfers winter 2026","List of Portuguese football transfers winter 2026","2025–26 UEFA Champions League knockout phase","2025–26 UEFA Champions League league phase"]
pages(X);print('lists');pages(ART);print('clubs')
def fc(t):return re.sub(r" \(football\)$","",t)
S=[]
for y in ("2025–26","2026–27"):
    for t in ART:S.append(f"{y} {fc(t)} season")
P=pages(S);print("seasons",sum(len(v)>3000 for v in P.values()),[t for t in S if len(P[t])<3000])
