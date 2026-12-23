"""Writes ../r0_names.js, the one file that holds every real name in Prospect.
   To release with original names: swap the lists in teams.py, nba.txt and ncaa.txt (same layout), empty heights.txt and faces.txt
   (both are keyed by the real names), then run this again."""
import json,os,re
from teams import *
H=os.path.dirname(os.path.abspath(__file__));J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':'))
def squads(fn):
    o={};c=None
    for l in open(os.path.join(H,fn),encoding='utf-8'):
        l=l.strip()
        if not l or l[0]=='#':continue
        if l[0]=='=':c=l[1:];o[c]=[];continue
        o[c].append(l)
    return o
info={}
for l in open(os.path.join(H,'nba_info.txt'),encoding='utf-8'):
    n,a,u=l.rstrip('\n').split('|');info[n]=(a,u)
def table(fn):
    return dict(l.rstrip('\n').split('|',1) for l in open(os.path.join(H,fn),encoding='utf-8') if '|' in l and l[0]!='#')
phys,faces=table('heights.txt'),table('faces.txt')
nba={}
for c,L in squads('nba.txt').items():
    r=[]
    for l in L:
        n,p,ov,pt,rb,a,y,f=(l.split('|')+['']*8)[:8];pt,rb,a=[x if re.fullmatch(r'\d*\.?\d+',x) else '' for x in(pt,rb,a)]
        r.append('|'.join([n,p,*info.get(n,('','')),ov,pt,rb,a,y,f]))
    nba[c]=r
ncaa=squads('ncaa.txt')
teams=[[[c,n,k,cf,'',int(q),n] for c,n,k,cf,q in ACAD],[],[[c,n,k,cf,d,0,s] for c,n,k,cf,d,s in NBA]]
conf=[[{'k':'E','n':'East region','side':'E'},{'k':'W','n':'West region','side':'W'}],[],[{'k':'E','n':'Eastern Conference','side':'E'},{'k':'W','n':'Western Conference','side':'W'}]]
for cf,(sd,b,tx) in NCAA.items():
    conf[1].append({'k':cf,'n':cf,'side':sd})
    for l in tx.splitlines():
        c,s,nk,k,adj=l.split('|');teams[1].append([c,s+' '+nk,k,cf,'',b+int(adj),s])
FIRST="Jordan Kai Theo Malik Ezra Leon Aaron Dami Callum Isaac Jaden Luca Marcus Noah Owen Reece Tobi Zane Femi Kofi Mason Darnell Andre Bryce Caleb Dante Elijah Finn Gavin Hassan Ivan Jalen Keenan Lamar Micah Nolan Omar Preston Quincy Rashad Silas Trent Uriah Vince Wesley Xavier Yusuf Zeke Amari Brandon Corey Devon Emmett Franklin Grant Hugo Isaiah Jonah Khalil Landon Miles Nico Otis Parker Quentin Rowan Simeon Tyrell Victor Winston Ace Blake Camden Dorian Ellis Gideon Harlan Jamal Kendrick Lorenzo Mateo Nasir Oscar Phoenix Reggie Stefan Terrance Uche Walker Adrian Boris Cedric Drew Emeka Felix Gael Ibrahim Jules Keon Leif Milo Naz Olu Pavel Rory Sekou Tariq".split()
LAST="Okafor Bennett Hale Mensah Clarke Doyle Ferreira Grant Hughes Iwobi Kerr Lowe Moss Osei Price Quinn Reid Shaw Turner Vance Walsh Young Abbott Barlow Carver Delgado Easton Fontaine Garrison Holloway Ingles Jessup Kimball Langford Mercer Norwood Oduya Pruitt Rawlings Sterling Tillman Underwood Vaughn Whitlock Yates Ziegler Ashford Beckett Coleridge Dawkins Ellison Farrow Goodwin Hargrove Irving-Cole Jeffers Kingsley Lockhart Maddox Nwosu Ogunleye Pemberton Ransom Sinclair Thorne Upshaw Varga Wainwright Adeyemi Bristow Chukwu Dupree Eastwood Fairchild Gentry Hawthorne Ivory Jarrell Kowalski Lattimore McCray Novak Oliveira Pettway Rockwell Stanton Tremaine Ulrich Villanueva Weatherby Achebe Broussard Crenshaw Diallo-Reed Emerson Faulkner Gillard Huxley Isley Jovanovic Kincaid Ledger Merritt Nakamura Ortega Pickering Rutledge Sorrell Talbot Valentine Wilder".split()
lg=['Academy','NCAA','NBA']
N={'phys':phys,'faces':faces,'year':2026,'real':True,'lg':['US Academy League','NCAA Division I','NBA'],'lgs':lg,'teams':teams,'conf':conf,'squads':[{},ncaa,nba],
 'cup':[{'n':n,'cf':cf,'t':t.split()} for n,cf,t in CUP],
 'sides':[[{'k':'E','n':'East All-Stars','c':'EAST','col':'#1d4ed8'},{'k':'W','n':'West All-Stars','c':'WEST','col':'#c2321f'}],[{'k':'E','n':'Team East','c':'EAST','col':'#1d4ed8'},{'k':'W','n':'Team West','c':'WEST','col':'#c2321f'}],[{'k':'E','n':'Team East','c':'EAST','col':'#1d4ed8'},{'k':'W','n':'Team West','c':'WEST','col':'#c2321f'}]],
 'award':{'mvp':['Academy Player of the Year','NCAA Player of the Year','NBA Most Valuable Player'],'dpoy':['Academy Defensive Player of the Year','NCAA Defensive Player of the Year','NBA Defensive Player of the Year'],'roy':['Academy Newcomer of the Year','NCAA Freshman of the Year','NBA Rookie of the Year'],'six':['Academy Sixth Man','NCAA Sixth Man of the Year','NBA Sixth Man of the Year'],'mip':['Academy Most Improved','NCAA Most Improved Player','NBA Most Improved Player'],
  'all':['All-Academy','All-American','All-NBA'],'alld':['All-Academy Defensive Team','All-America Defensive Team','All-Defensive'],'allr':['All-Newcomer Team','All-Freshman Team','All-Rookie'],
  'star':['Academy All-Star','College All-Star','NBA All-Star'],'asmvp':['Academy All-Star Game MVP','College All-Star Game MVP','All-Star Game MVP'],'rsmvp':['Rising Stars MVP','Freshman Showcase MVP','Rising Stars MVP'],'three':['Academy Three-Point Contest','College Three-Point Contest','NBA Three-Point Contest'],'dunk':['Academy Dunk Contest','College Dunk Contest','NBA Slam Dunk Contest'],
  'champs':['Academy National Champions','NCAA Champions','NBA Champions'],'fmvp':['Academy Finals MVP','March Madness Most Outstanding Player','NBA Finals MVP'],'finals':'NBA Finals','cup':'NBA Cup','cupw':'NBA Cup winners','cupmvp':'NBA Cup MVP','madness':'March Madness'},
 'gen':{'first':FIRST,'last':LAST}}
N['source']='Rosters: Wikipedia, December 2026. Ratings are our own estimates.'
open(os.path.join(H,'..','r0_names.js'),'w',encoding='utf-8').write('/* Written by data/make_names.py: do not edit by hand. Every real name lives here. */\nconst NAMES='+J(N)+';\n')
print('teams',[len(t) for t in teams],'players',sum(map(len,ncaa.values())),sum(map(len,nba.values())))
miss=[n.split('|')[0] for c in nba for n in nba[c] if n.split('|')[2]==''];print('no age:',miss)
bad=[c for c in ncaa if c not in [t[0] for t in teams[1]]];print('unknown college codes',bad)
