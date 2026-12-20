#!/usr/bin/env python3
"""Neige originale, réversible, sans modifier les tracés du logo Noël."""
from pathlib import Path
import math,re,xml.etree.ElementTree as E
NS='http://www.w3.org/2000/svg'
E.register_namespace('',NS)
def t(n):return '{'+NS+'}'+n
def add(p,n,**a):return E.SubElement(p,t(n),{k.replace('_','-'):str(v) for k,v in a.items()})
def apply_snow(root):
 # Anciennes courbes blanches devant les collines : retirées à la demande du propriétaire.
 obsolete={'M520,1050 Q760,985 1000,1040 Q1240,985 1480,1050','M620,1080 Q800,1035 1000,1070 Q1200,1035 1380,1080'}
 for parent in root.iter():
  for child in list(parent):
   if child.get('d') in obsolete:parent.remove(child)
 for p in root.iter():
  for c in list(p):
   if c.get('id') in ('christmas-snow-defs','christmas-snow'):p.remove(c)
 defs=add(root,'defs',id='christmas-snow-defs')
 g=add(defs,'linearGradient',id='snow-volume',x1='0',y1='0',x2='0',y2='1')
 for offset,color in [('0','#fffefa'),('.6','#f4f8fa'),('1','#b9cfdc')]:add(g,'stop',offset=offset,stop_color=color)
 snow=add(root,'g',id='christmas-snow',aria_hidden='true',pointer_events='none')
 leaves=root.find(".//*[@id='feuillage']")
 # Chaque feuille garde son dessous vert ; le croissant supérieur retient une couche épaisse.
 mask=add(defs,'mask',id='snow-leaf-tops',maskUnits='userSpaceOnUse',x='400',y='180',width='1200',height='680')
 add(mask,'path',d=leaves.get('d'),fill='white')
 add(mask,'path',d=leaves.get('d'),fill='black',transform='translate(1 17)')
 add(snow,'path',d=leaves.get('d'),fill='url(#snow-volume)',mask='url(#snow-leaf-tops)')
 # Petites congères sur les branches porteuses : longueurs et épaisseurs variées.
 branches=[('M566 712Q659 750 746 725',8),('M638 608Q721 654 810 642',10),('M689 517Q770 534 824 521',9),('M799 423Q826 451 851 458',7),('M910 320Q908 346 894 371',7),('M1057 348Q1081 326 1084 306',7),('M1119 456Q1173 431 1194 405',8),('M1176 522Q1255 526 1335 515',10),('M1191 641Q1271 621 1324 592',9),('M1285 719Q1361 722 1416 684',8),('M845 713Q900 701 940 720',8),('M1060 712Q1116 686 1175 671',8)]
 for d,w in branches:
  add(snow,'path',d=d,fill='none',stroke='#bfd1dc',stroke_width=w+3,stroke_linecap='round',transform='translate(0 3)')
  add(snow,'path',d=d,fill='none',stroke='#fffdf5',stroke_width=w,stroke_linecap='round')
 # Trois dépôts asymétriques épousent exactement la courbure du bord supérieur.
 def curve(points):
  out='M%.2f %.2f'%points[0]
  for i in range(1,len(points)-1):
   x,y=points[i];nx,ny=points[i+1];out+='Q%.2f %.2f %.2f %.2f'%(x,y,(x+nx)/2,(y+ny)/2)
  return out+'L%.2f %.2f'%points[-1]
 for start,end,phase in [(425,742,.3),(759,1267,1.4),(1300,1530,2.1)]:
  top=[];bottom=[]
  for i in range(33):
   u=i/32;x=start+(end-start)*u;y=1000-math.sqrt(997**2-(x-1000)**2)
   taper=math.sin(math.pi*u)**.5
   depth=taper*(15+7*math.sin(u*19+phase)+4*math.sin(u*37))
   top.append((x,max(1,y-depth)));bottom.append((x,y+taper*(13+6*math.sin(u*24+phase))))
  d=curve(top)+curve(list(reversed(bottom))).replace('M','L',1)+'Z'
  add(snow,'path',d=d,fill='url(#snow-volume)',stroke='#d4e2e8',stroke_width='.8')
 return root
if __name__=='__main__':
 p=Path('assets/cover/medaillon-logo-noel-full.svg');root=E.parse(p).getroot();apply_snow(root);E.ElementTree(root).write(p,encoding='utf-8',xml_declaration=True)
 print('✓ Neige sur feuillage, branches et couronne Noël ; tracés d’origine conservés.')
