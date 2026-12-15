#!/usr/bin/env python3
"""Dérivé Yennayer réversible ; ne modifie jamais le logo source ni le PDF."""
from pathlib import Path
import math
import random
import re
import xml.etree.ElementTree as ET

NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
def tag(name): return '{'+NS+'}'+name
source = Path('assets/cover/medaillon-logo-noir-brillant.svg')
root = ET.parse(source).getroot()
defs = root.find(tag('defs'))
medal = root.find(".//*[@id='medaillon']")
# Le logo d'origine regroupe cercles, arbre et ornements dans le chemin « or ».
# Retirer seulement les deux sous-chemins de l'arbre, garder cercles/ornements.
gold = root.find(".//*[@id='or']")
parts = re.findall(r'[Mm][^Mm]*', gold.get('d'))
assert len(parts) == 12, 'Structure du logo source modifiée : vérifier avant de reconstruire.'
gold.set('d', ''.join(p for i,p in enumerate(parts) if i not in (4,5)))
medal.remove(root.find(".//*[@id='feuillage']"))
medal.remove(medal.find(tag('circle')))
root.find(tag('title')).text = 'Yennayer — La Colline Gambetta'
desc = root.find(tag('desc'))
if desc is not None: root.remove(desc)
extra = '''<defs xmlns="http://www.w3.org/2000/svg">
<clipPath id="y-circle"><circle cx="999.5" cy="999.5" r="999.5"/></clipPath>
<radialGradient id="y-patina" cx="45%" cy="30%" r="75%"><stop stop-color="#191e22" stop-opacity=".08"/><stop offset=".6" stop-color="#191e22" stop-opacity=".25"/><stop offset="1" stop-color="#191518" stop-opacity=".62"/></radialGradient>
<linearGradient id="y-bark" x1="910" y1="0" x2="1090" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#4f4936"/><stop offset=".24" stop-color="#b5ac87"/><stop offset=".44" stop-color="#68684b"/><stop offset=".62" stop-color="#d0c3a0"/><stop offset=".8" stop-color="#7b7657"/><stop offset="1" stop-color="#494e39"/></linearGradient>
<linearGradient id="y-leaf"><stop stop-color="#314c36"/><stop offset=".46" stop-color="#75885b"/><stop offset=".5" stop-color="#b4bf8b"/><stop offset="1" stop-color="#506743"/></linearGradient>
<linearGradient id="y-silver"><stop stop-color="#607463"/><stop offset=".48" stop-color="#c4cfb0"/><stop offset=".52" stop-color="#e0dfbe"/><stop offset="1" stop-color="#81967b"/></linearGradient>
<radialGradient id="y-green-olive" cx="30%" cy="25%"><stop stop-color="#d3cf86"/><stop offset=".4" stop-color="#8d9850"/><stop offset="1" stop-color="#3f522f"/></radialGradient>
<radialGradient id="y-purple-olive" cx="30%" cy="25%"><stop stop-color="#b18b99"/><stop offset=".4" stop-color="#584254"/><stop offset="1" stop-color="#252b31"/></radialGradient>
</defs>'''
for el in ET.fromstring(extra): defs.append(el)
background = ET.Element(tag('g'), {'id':'yennayer-background', 'clip-path':'url(#y-circle)'})
for y, color in [(0,'#289fc2'),(2000/3,'#46a355'),(4000/3,'#edcb43')]:
 ET.SubElement(background,tag('rect'),{'x':'0','y':str(y),'width':'2000','height':str(2000/3+.5),'fill':color})
ET.SubElement(background,tag('circle'),{'cx':'999.5','cy':'999.5','r':'999.5','fill':'url(#y-patina)'})
medal.insert(0,background)
# ⵣ dessiné en courbes, sans dépendance à une police ; incrustation sous l'arbre.
symbol = ET.Element(tag('g'), {'id':'yennayer-yaz','stroke':'#a51f37','stroke-width':'34','stroke-linecap':'round','fill':'none','opacity':'.72'})
ET.SubElement(symbol,tag('path'),{'d':'M1000 440V1070M730 485C730 800 1270 800 1270 485M730 1035C730 720 1270 720 1270 1035'})
medal.insert(1,symbol)
tree = ET.Element(tag('g'),{'id':'yennayer-olive-tree'})
# Branches irrégulières, visibles au travers des feuilles étroites.
branches=[('M1000 1010Q990 790 960 650Q850 520 580 490',40),('M980 790Q840 710 480 690',30),('M990 740Q1010 550 960 360',35),('M1020 860Q1140 640 1470 600',37),('M1020 720Q1210 550 1290 430',26),('M850 650Q700 570 690 410',19),('M1150 650Q1410 770 1560 740',19),('M790 720Q650 770 440 790',17),('M1080 670Q1150 470 1120 340',19)]
for d,w in branches:
 ET.SubElement(tree,tag('path'),{'d':d,'stroke':'url(#y-bark)','stroke-width':str(w),'stroke-linecap':'round','fill':'none'})
trunk='M873 1091Q949 1036 950 951C943 865 985 835 966 752Q954 698 968 658L1003 694Q1037 755 1009 826Q993 880 1030 916Q1061 988 1040 1037Q1076 1065 1141 1091L1048 1080L1011 1097L966 1082Z'
ET.SubElement(tree,tag('path'),{'d':trunk,'fill':'url(#y-bark)','stroke':'#56533d','stroke-width':'3'})
for d in ['M945 1067Q1000 1037 986 965T999 848Q1022 776 989 711','M1002 1080Q1039 1031 1013 975Q975 911 998 878','M973 1043Q1010 1002 980 942','M1005 995Q1039 974 1013 932']:
 ET.SubElement(tree,tag('path'),{'d':d,'fill':'none','stroke':'#4f4d37','stroke-width':'5','stroke-linecap':'round','opacity':'.7'})
ET.SubElement(tree,tag('path'),{'d':'M973 1039Q1001 1017 975 971M1001 821Q1024 766 994 721','stroke':'#d5cba7','stroke-width':'4','fill':'none','opacity':'.7'})
rng=random.Random(2967)
clusters=[(490,654),(565,490),(690,414),(820,401),(973,350),(1120,353),(1275,422),(1435,505),(1510,611),(1550,735),(1375,720),(1210,640),(1030,576),(840,561),(680,620),(490,780),(640,760),(820,733),(1110,753)]
leaves=ET.SubElement(tree,tag('g'),{'id':'yennayer-olive-leaves'})
for cx,cy in clusters:
 for i in range(62):
  a=rng.uniform(0,math.tau);distance=rng.uniform(10,105);x=cx+math.cos(a)*distance;y=cy+math.sin(a)*distance*.72
  length=rng.uniform(30,63);width=rng.uniform(8,14);angle=rng.uniform(-85,85)
  if i%4==0:
   ET.SubElement(leaves,tag('path'),{'d':f'M{cx} {cy}L{x:.1f} {y:.1f}','stroke':'#64734b','stroke-width':'2','opacity':'.85'})
  ET.SubElement(leaves,tag('path'),{'d':f'M{-length/2:.1f} 0Q0 {-width:.1f} {length/2:.1f} 0Q0 {width:.1f} {-length/2:.1f} 0Z','fill':'url(#y-silver)' if i%5==0 else 'url(#y-leaf)','transform':f'translate({x:.1f} {y:.1f}) rotate({angle:.1f})'})
 # Olives par paires, sous des rameaux et non au hasard dans le fond.
 if cy>400:
  x=cx+rng.uniform(-20,20);y=cy+28
  for j in range(2):
   xx=x+j*19;yy=y+j*10
   ET.SubElement(leaves,tag('path'),{'d':f'M{x:.1f} {y-25:.1f}L{xx:.1f} {yy:.1f}','stroke':'#697344','stroke-width':'2'})
   ET.SubElement(leaves,tag('ellipse'),{'cx':f'{xx:.1f}','cy':f'{yy:.1f}','rx':'9','ry':'13','fill':'url(#y-purple-olive)' if rng.random()<.4 else 'url(#y-green-olive)','transform':f'rotate(16 {xx:.1f} {yy:.1f})'})
# Quelques feuilles seulement portent un reflet rare ; aucun décor plein écran.
style=ET.Element(tag('style'));style.text='''#yennayer-olive-leaves>path:nth-child(97n){animation:y-leaf-light 13.7s ease-in-out infinite}#yennayer-olive-leaves>path:nth-child(131n){animation:y-leaf-light 19.1s -6s ease-in-out infinite}@keyframes y-leaf-light{0%,85%,100%{opacity:1}90%{opacity:.58}94%{opacity:1}}@media(prefers-reduced-motion:reduce){#yennayer-olive-leaves>path{animation:none!important}}''';defs.append(style)
medal.insert(2,tree)
text=root.find(".//*[@id='texte']")
text.set('stroke','#342916');text.set('stroke-width','3');text.set('paint-order','stroke fill');text.set('stroke-linejoin','round')
output=Path('assets/cover/medaillon-logo-yennayer.svg')
ET.ElementTree(root).write(output,encoding='utf-8',xml_declaration=True)
print(f'✓ {output} ({output.stat().st_size:,} octets) ; source inchangée')
