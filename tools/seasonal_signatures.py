#!/usr/bin/env python3
"""Signatures SVG de fêtes, séparées et régénérables. Aucun texte ni animation."""
from pathlib import Path
import math
import re
import xml.etree.ElementTree as E
NS='http://www.w3.org/2000/svg'
E.register_namespace('',NS)
def t(n):return '{'+NS+'}'+n
def el(parent,name,**attrs):return E.SubElement(parent,t(name),{k.replace('_','-'):str(v) for k,v in attrs.items()})
G='url(#signature-gold)';GREEN='url(#signature-green)';RED='url(#signature-ruby)';IVORY='url(#signature-ivory)'
CATALOG={'nouvel-an':'nouvel-an','epiphanie':'epiphanie','yennayer':'yennayer','chandeleur':'chandeleur','saint-valentin':'saint-valentin','mardi-gras':'mardi-gras','saint-patrick':'saint-patrick','paques':'paques','fete-des-meres':'fete-des-meres','fete-de-la-musique':'fete-de-la-musique','14-juillet':'14-juillet','oktoberfest':'oktoberfest','halloween':'halloween','beaujolais-nouveau':'beaujolais-nouveau','noel':'noel-full'}
DEFS='''<defs xmlns="http://www.w3.org/2000/svg" id="seasonal-signature-defs">
<linearGradient id="signature-gold" x2=".8" y2="1"><stop stop-color="#fff1b5"/><stop offset=".45" stop-color="#dfb45b"/><stop offset="1" stop-color="#956026"/></linearGradient>
<radialGradient id="signature-green" cx="30%" cy="20%"><stop stop-color="#b3d28b"/><stop offset=".45" stop-color="#548350"/><stop offset="1" stop-color="#204b34"/></radialGradient>
<radialGradient id="signature-ruby" cx="30%" cy="20%"><stop stop-color="#ffabb5"/><stop offset=".35" stop-color="#be3559"/><stop offset="1" stop-color="#571e39"/></radialGradient>
<linearGradient id="signature-ivory" x2="1" y2="1"><stop stop-color="#fff9e6"/><stop offset=".5" stop-color="#e7dfc8"/><stop offset="1" stop-color="#a9a6a4"/></linearGradient>
<radialGradient id="signature-grape" cx="30%" cy="20%"><stop stop-color="#d2a8ce"/><stop offset=".4" stop-color="#824b8c"/><stop offset="1" stop-color="#382443"/></radialGradient>
<radialGradient id="signature-amber" cx="30%" cy="20%"><stop stop-color="#ffd08a"/><stop offset=".5" stop-color="#d98737"/><stop offset="1" stop-color="#874623"/></radialGradient>
<radialGradient id="signature-black" cx="30%" cy="20%"><stop stop-color="#8b8393"/><stop offset=".4" stop-color="#3c3543"/><stop offset="1" stop-color="#17161f"/></radialGradient>
</defs>'''
def path(p,d,fill=G,**kw):return el(p,'path',d=d,fill=fill,**kw)
def line(p,d,color='#987038',width=1.3,**kw):return path(p,d,'none',stroke=color,stroke_width=width,stroke_linecap='round',**kw)
def leaf(p,fill=GREEN):
 path(p,'M0 26C-34 7-24-28 0-29C24-28 34 7 0 26Z',fill)
 line(p,'M0 25V-20M0 8L-14-3M0-4L12-13','#d6d5a2',1,opacity='.65')
def almond(p):
 path(p,'M0-29C-26-11-24 17 0 29C24 17 26-11 0-29Z','url(#signature-amber)',stroke='#a57036',stroke_width='1')
 for x in [-8,0,8]:line(p,f'M{x} -17Q{x-7} 1 {x} 18','#f9d199',.9)
def crown(p):
 path(p,'M-28 12L-35-19L-16-7L0-31L16-7L35-19L28 12Q0 24-28 12Z',G,stroke='#956026',stroke_width='1.4')
 path(p,'M-28 10Q0 20 28 10L27 21Q0 29-27 21Z',G)
 for x,y in [(-35,-19),(0,-31),(35,-19)]:el(p,'circle',cx=x,cy=y,r=2.8,fill=IVORY)
 el(p,'ellipse',cx=0,cy=6,rx=4,ry=6,fill=RED)
def olive(p,purple=False):
 line(p,'M0-23Q-8-32 0-37','#7d8d44',2)
 path(p,'M0-28Q17-46 26-32Q18-19 0-28Z',GREEN)
 el(p,'ellipse',cx=0,cy=4,rx=17,ry=24,fill='url(#signature-grape)' if purple else GREEN)
 line(p,'M-9-6Q-8-13-3-15','#f4e9b2',2,opacity='.5')
def wheat(p):
 line(p,'M0 31V-30','#bb9245',2)
 for y in [-20,-9,2,13]:
  for sign in [-1,1]:
   path(p,f'M0 {y+8}Q{sign*20} {y+3} {sign*15} {y-10}Q{sign*1} {y-8} 0 {y+8}Z',G)
   line(p,f'M{sign*15} {y-10}L{sign*20} {y-20}','#dabb72',.8)
def rose(p,bud=False):
 if bud:
  path(p,'M0 25Q-27-3-12-21Q0-32 12-21Q27-3 0 25Z',RED)
  line(p,'M-8-18Q15-8-2 13','#f4a7af',1.4)
 else:
  for i in range(5):
   g=el(p,'g',transform=f'rotate({i*72})')
   path(g,'M0 6C-34 6-31-22-10-27C9-32 25-13 12 2Z',RED,stroke='#8c2947',stroke_width='.7')
  path(p,'M-12 0Q-8-22 10-13Q23 4 3 14Q-15 18-12 0Z',RED)
  line(p,'M-7-5Q9-13 9 1Q7 10-2 7Q-9 5-3-1','#f7b7bd',1.5)
 path(p,'M-3 25Q-28 29-25 9Q-9 10-3 25ZM3 25Q28 29 25 9Q9 10 3 25Z',GREEN)
def petal(p):
 path(p,'M0 29C-8 17-26 1-19-17Q-7-33 0-23Q12-32 20-13Q24 8 0 29Z',RED)
 line(p,'M0 23Q4-1 0-17','#ffb9c4',1,opacity='.5')
def ribbon(p,fill=G):
 line(p,'M-9-30C-30-14 23-9 4 7S-14 25 6 31',fill,5)
 line(p,'M-9-30Q-18-20-6-16M4 7Q-8 17-3 22','#fff0bf',1,opacity='.7')
def mask(p):
 path(p,'M-36-17Q-20-31 0-11Q20-31 36-17L30 12Q18 29 3 11L0 23L-3 11Q-18 29-30 12ZM-27-5Q-18-14-7-3Q-18 7-27-5ZM7-3Q18-14 27-5Q18 7 7-3Z','url(#signature-grape)',fill_rule='evenodd',stroke=G,stroke_width='2')
 el(p,'circle',cx=0,cy=-8,r=3.5,fill=G)
def clover(p):
 for a in [0,120,240]:
  g=el(p,'g',transform=f'rotate({a})')
  path(g,'M0 4Q-27-8-20-24Q-10-35 0-22Q10-35 20-24Q27-8 0 4Z',GREEN)
  line(g,'M0 2V-20','#bfd79d',1)
 line(p,'M0 0Q7 20-5 30','#4b8747',3)
def egg(p,fill=IVORY,pattern=0):
 path(p,'M0-31C-12-31-25-9-24 7C-23 34 23 34 24 7C25-9 12-31 0-31Z',fill,stroke='#beaa79',stroke_width='1')
 if pattern:line(p,'M-21 2L-11-4L0 3L11-4L21 2M-21 11L-11 5L0 12L11 5L21 11',G,2)
 else:
  for x in [-12,0,12]:el(p,'circle',cx=x,cy=4,r=2,fill=G)
 line(p,'M-13-13Q-9-22-4-23','#fff7df',2,opacity='.6')
def balloon(p,fill=G):
 path(p,'M0 18C-12 13-23-2-23-15C-23-46 23-46 23-15C23-2 12 13 0 18Z',fill)
 path(p,'M-3 22L0 17L3 22Z',fill)
 line(p,'M0 23Q-10 31 1 37','#c8b78b',1)
 line(p,'M-13-17Q-13-26-7-28','#fff9e8',2,opacity='.6')
def bauble(p,fill=G):
 # Boule sphérique, collerette métallique et anneau de suspension.
 el(p,'circle',cx=0,cy=6,r=24,fill=fill)
 path(p,'M-7-18V-24Q0-27 7-24V-18Z',G,stroke='#9d7339',stroke_width='.7')
 line(p,'M-3-25V-29Q0-35 3-29V-25',G,1.4)
 line(p,'M-14-1Q-14-10-7-12','#fff0c8',2.5,opacity='.65')
 line(p,'M-22 10Q-11 19 0 10Q11 1 22 10',G,1.3,opacity='.85')
 for x,y in [(-12,15),(0,6),(12,15)]:
  path(p,f'M{x} {y-2}l2 2-2 2-2-2Z','#f8df9b')
 line(p,'M-14 24Q0 32 14 24','#704e29',.8,opacity='.3')
def crepe(p):
 path(p,'M-31 25Q-25-5 1-29Q24-8 32 25Q0 33-31 25Z','url(#signature-amber)',stroke='#ae7832',stroke_width='1')
 path(p,'M-26 23Q-18-1 1-23L1 25Z',G)
 line(p,'M1-23Q7-3 27 24','#ffe3a1',1.5)
 for x,y in [(-12,13),(9,6),(15,20),(-5,-2)]:el(p,'ellipse',cx=x,cy=y,rx=2.3,ry=1.4,fill='#aa6934',opacity='.55')
def note(p,clef=False):
 if clef:
  line(p,'M4 29C-16 16-4-2 8-17Q19-37 4-35Q-8-32-4-14L9 28Q10 40-1 36Q-11 32-4 26M0 17C-25 12-16-13 3-10Q21-6 13 9Q7 20-4 9',G,4)
 else:
  path(p,'M5-25H10V15Q5 33-13 28Q-26 20-13 11Q-4 6 5 11Z',G)
  path(p,'M10-25Q38-10 16 4Q23-9 10-11Z',G)
def cockade(p):
 for i in range(16):
  g=el(p,'g',transform=f'rotate({i*22.5})');path(g,'M0 0L-6-27L0-33L6-27Z','#2257a0',stroke='#143b75',stroke_width='.5')
 el(p,'circle',cx=0,cy=0,r=22,fill=IVORY)
 el(p,'circle',cx=0,cy=0,r=12,fill=RED)
def hop(p):
 for row,(y,n) in enumerate([(-21,2),(-9,3),(3,3),(15,2)]):
  for i in range(n):
   x=(i-(n-1)/2)*12
   path(p,f'M{x} {y+18}Q{x-14} {y+3} {x} {y-7}Q{x+14} {y+3} {x} {y+18}Z',GREEN,stroke='#b0bf78',stroke_width='.8')
 line(p,'M0-28V-34','#598048',2)
def pumpkin(p):
 for x,rx in [(-17,12),(17,12),(-8,15),(8,15),(0,13)]:el(p,'ellipse',cx=x,cy=5,rx=rx,ry=24,fill='url(#signature-amber)',stroke='#a55d2e',stroke_width='1')
 path(p,'M-4-17Q-9-30 1-33L7-28Q1-24 4-18Z',GREEN)
 line(p,'M0-17Q-5 4 0 26','#ffe0a1',1,opacity='.5')
def autumn_leaf(p,fill=GREEN):
 path(p,'M0 29L-5 19L-18 19L-15 8L-28 0L-17-7L-20-18L-8-16L0-30L8-16L20-18L17-7L28 0L15 8L18 19L5 19Z',fill)
 line(p,'M0 27V-22M0 12L-15 0M0 1L13-11','#f4cb8c',1,opacity='.7')
def vine(p):
 path(p,'M0 28L-5 14L-22 14L-16 1L-31-9L-12-14L-11-29L0-21L11-29L12-14L31-9L16 1L22 14L5 14Z',GREEN,stroke='#4f7440',stroke_width='.8')
 line(p,'M0 28V-22M0 6L-20-5M0 6L20-5','#c2c990',1)
def grapes(p):
 line(p,'M0-25Q14-34 16-23Q15-14 9-19','#77954e',2)
 for row,n in enumerate([3,3,2,1]):
  for j in range(n):el(p,'circle',cx=(j-(n-1)/2)*15,cy=-14+row*14,r=9,fill='url(#signature-grape)',stroke='#55315c',stroke_width='.7')
def pine(p):
 line(p,'M0 30V-31','#b59c64',2)
 for y in range(-22,24,8):
  line(p,f'M0 {y+8}L-18 {y-6}M0 {y+8}L18 {y-6}',GREEN,3)
def cone(p):
 el(p,'ellipse',cx=0,cy=0,rx=20,ry=31,fill='#835831')
 for row,n in enumerate([1,2,3,3,2,1]):
  y=-27+row*10
  for j in range(n):
   x=(j-(n-1)/2)*12
   path(p,f'M{x-7} {y}Q{x} {y-6} {x+7} {y}Q{x+5} {y+10} {x} {y+10}Q{x-5} {y+10} {x-7} {y}Z',G,stroke='#855b30',stroke_width='.8')
ORIGINAL_PUMPKIN = '<ns0:g xmlns:ns0="http://www.w3.org/2000/svg">\n  <ns0:ellipse rx="14" ry="12" fill="url(#lcgPumpkin)" stroke="#0a0200" stroke-width="0.6" />\n  <ns0:path d="M-10,0 Q0,-2.8 10,0 Q0,2.8 -10,0" fill="none" stroke="#3a1500" stroke-width="0.5" opacity="0.9" />\n  <ns0:rect x="-1.7" y="-13" width="3.4" height="5" rx="1.2" fill="#1e3a0f" stroke="#0f1f05" stroke-width="0.4" />\n  <ns0:path d="M-7,-3 L-4,2 L-2,-1 Z" fill="#0a0000" /><ns0:path d="M7,-3 L2,-1 L4,2 Z" fill="#0a0000" />\n  <ns0:circle cx="-4.5" cy="-0.2" r="1.4" fill="#ffef00" opacity="0.98" /><ns0:circle cx="4.5" cy="-0.2" r="1.4" fill="#ffef00" opacity="0.98" />\n  <ns0:path d="M-6,5.5 Q0,8.5 6,5.5 Q3,7 0,6.8 Q-3,7 -6,5.5 Z" fill="#0a0000" />\n  <ns0:path d="M-3,6.2 L-2,7.5 L-1,6.3 L0,7.6 L1,6.3 L2,7.5 L3,6.2" fill="#f5f5f5" opacity="0.95" />\n</ns0:g>\n'
def original_pumpkin(p):
 for child in E.fromstring(ORIGINAL_PUMPKIN): p.append(child)
def render(p,event):
 def at(fn,x=0,y=0,scale=1,angle=0,*args,**kwargs):
  g=el(p,'g',transform=f'translate({x} {y}) rotate({angle}) scale({scale})');fn(g,*args,**kwargs)
 if event=='nouvel-an':
  at(balloon,-65,12,.8,-14);at(balloon,65,12,.8,14,fill='url(#signature-black)');at(balloon,fill=IVORY)
 elif event=='epiphanie':at(almond,-67,15,.8,-24);at(almond,67,15,.8,24);at(crown)
 elif event=='yennayer':at(olive,-65,13,.8,-18);at(olive,65,13,.8,18,purple=True);at(wheat)
 elif event=='chandeleur':at(crepe,-65,13,.8,-17);at(crepe,65,13,.8,17);at(crepe)
 elif event=='saint-valentin':at(petal,-65,12,.8,-25);at(petal,65,12,.8,25);at(rose,bud=True)
 elif event=='mardi-gras':at(ribbon,-72,8,.75,-15);at(ribbon,72,8,.75,15);at(mask)
 elif event=='saint-patrick':at(clover,-67,15,.68,-24);at(clover,67,15,.68,24);at(clover,scale=.9)
 elif event=='paques':at(egg,-64,12,.82,-17);at(egg,64,12,.82,17,fill=GREEN);at(egg,fill=G,pattern=1)
 elif event=='fete-des-meres':at(rose,-67,14,.67,-19,bud=True);at(rose,67,14,.67,19,bud=True);at(rose)
 elif event=='fete-de-la-musique':at(note,-65,12,.8,-10);at(note,65,12,.8,10);at(note,scale=.9,clef=True)
 elif event=='14-juillet':at(ribbon,-66,18,.75,-20,fill='#2257a0');at(ribbon,66,18,.75,20,fill=RED);at(cockade)
 elif event=='oktoberfest':at(wheat,-64,10,.8,-24);at(wheat,64,10,.8,24);at(hop)
 elif event=='halloween':
  # Inversion de la transformation de signature : dimensions/positions d’origine.
  at(original_pumpkin,-80/1.05,-22/1.05,3/1.05);at(original_pumpkin,0,-32/1.05,3.5/1.05);at(original_pumpkin,80/1.05,-22/1.05,3/1.05)
 elif event=='beaujolais-nouveau':at(vine,-68,10,.8,-32);at(vine,68,10,.8,32);at(grapes)
 elif event=='noel':at(bauble,-65,12,.82,-12,fill=RED);at(bauble,65,12,.82,12,fill=GREEN);at(bauble)
 else:raise ValueError(event)
def decorate(root,event):
 # Retirer une signature existante ou les anciens motifs au même emplacement.
 for parent in root.iter():
  for child in list(parent):
   tr=child.get('transform','')
   if child.get('id') in ['seasonal-signature','seasonal-signature-defs'] or re.match(r'translate\((920|1000|1080)[ ,]+17(45|55)\)',tr):parent.remove(child)
 original=E.parse('assets/cover/medaillon-logo-noir-brillant.svg').getroot()
 beans=set(re.findall(r'[Mm][^Mm]*',original.find(".//*[@id='or']").get('d'))[6:12])
 for e in root.iter(t('path')):
  d=e.get('d','');pieces=re.findall(r'[Mm][^Mm]*',d)
  if any(p in beans for p in pieces):e.set('d',''.join(p for p in pieces if p not in beans))
 root.append(E.fromstring(DEFS))
 g=el(root,'g',id='seasonal-signature',data_event=event,transform='translate(1000 1777) scale(1.05)',aria_hidden='true')
 render(g,event)
def main():
 for event,file in CATALOG.items():
  p=Path('assets/cover/medaillon-logo-'+file+'.svg');root=E.parse(p).getroot();decorate(root,event)
  if event=='noel':
   from build_christmas_snow import apply_snow
   apply_snow(root)
  E.ElementTree(root).write(p,encoding='utf-8',xml_declaration=True)
 print('✓ 15 signatures SVG régénérées ; logo habituel inchangé.')
if __name__=='__main__':main()
