from match import *
import sys
O=json.load(open('obs.json'));WC=json.load(open('wc.json'));B=json.load(open('born.json')) if os.path.exists('born.json') else {}
for t,v in WC.items():
    if v['b']:B[t]=[v['b'],'']
for y,ci,t,v in json.load(open('season.json')):
    if v['tot']>0:o=O.setdefault(t,{'n':v['n'],'c':{str(ci):'played'},'nat':v['nat'],'pos':v['pos'],'loan':[]})
T=[t for t,o in O.items() if t not in B and isinstance(match(t,o),str)];print('ask',len(T),flush=True)
for i in range(0,len(T),50):
    q=api(action='query',prop='description',redirects=1,titles='|'.join(T[i:i+50]))['query'];back={}
    for m in q.get('normalized',[]):back[m['to']]=m['from']
    for m in q.get('redirects',[]):back[m['to']]=back.get(m['from'],m['from'])
    for p in q['pages']:
        d=p.get('description','');y=re.search(r'born[^)]*?(\d{4})',d) or re.search(r'\((\d{4})[–-]',d) or re.search(r'born[^)]*?(\d{4})',p['title']);B[back.get(p['title'],p['title'])]=[int(y[1]) if y else 0,'MISSING' if p.get('missing') else d]
    json.dump(B,open('born.json','w'),ensure_ascii=False);print(i,len(B),flush=True);time.sleep(6)
print('done')
