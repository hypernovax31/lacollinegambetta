#!/usr/bin/env python3
"""Dérivé Yennayer réversible ; ne modifie jamais le logo source ni le PDF."""
from pathlib import Path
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
original_foliage = root.find(".//*[@id='feuillage']")
medal.remove(original_foliage)
medal.remove(medal.find(tag('circle')))
root.find(tag('title')).text = 'Yennayer — La Colline Gambetta'
desc = root.find(tag('desc'))
if desc is not None: root.remove(desc)
extra = '''<defs xmlns="http://www.w3.org/2000/svg">
<clipPath id="y-circle"><circle cx="999.5" cy="999.5" r="999.5"/></clipPath>
<radialGradient id="y-green-olive" cx="30%" cy="25%"><stop stop-color="#d3cf86"/><stop offset=".4" stop-color="#8d9850"/><stop offset="1" stop-color="#3f522f"/></radialGradient>
<radialGradient id="y-purple-olive" cx="30%" cy="25%"><stop stop-color="#b18b99"/><stop offset=".4" stop-color="#584254"/><stop offset="1" stop-color="#252b31"/></radialGradient>
</defs>'''
for el in ET.fromstring(extra): defs.append(el)
background = ET.Element(tag('g'), {'id':'yennayer-background', 'clip-path':'url(#y-circle)'})
for y, color in [(0,'#0099cc'),(2000/3,'#009933'),(4000/3,'#ffdd00')]:
 ET.SubElement(background,tag('rect'),{'x':'0','y':str(y),'width':'2000','height':str(2000/3+.5),'fill':color})
# Couleurs franches : aucun voile ou dégradé au-dessus du drapeau.
medal.insert(0,background)
# Tronc et ⵣ fusionnés : les bras du signe deviennent les charpentières et les racines.
tree = ET.Element(tag('g'),{'id':'yennayer-olive-tree'})
yaz = ET.SubElement(tree,tag('g'),{'id':'yennayer-yaz'})
# Branches effilées, articulées au tronc plutôt que des rayons rectilignes.
branches = [
 'M967 817C881 743 768 778 644 736C548 703 473 737 413 703C563 729 625 679 735 707C845 740 889 679 948 678Z',
 'M1033 817C1119 743 1232 778 1356 736C1452 703 1527 737 1587 703C1437 729 1375 679 1265 707C1155 740 1111 679 1052 678Z',
 'M960 755C850 690 818 570 730 540C651 514 626 451 608 425C663 473 702 493 763 507C874 533 894 645 985 657Z',
 'M1040 755C1150 690 1182 570 1270 540C1349 514 1374 451 1392 425C1337 473 1298 493 1237 507C1126 533 1106 645 1015 657Z',
 'M965 692C887 573 918 452 848 363C943 428 917 558 990 595Z',
 'M1035 692C1113 573 1082 452 1152 363C1057 428 1083 558 1010 595Z',
 'M977 643Q951 467 1000 300Q985 482 1023 643Z',
 'M770 681Q650 615 480 595Q630 604 737 634Z',
 'M1230 681Q1350 615 1520 595Q1370 604 1263 634Z']
for d in branches:
 ET.SubElement(yaz,tag('path'),{'d':d,'fill':'url(#lcgGold)'})
trunk='M680 1100C749 1077 794 1094 830 1052C878 1028 878 996 894 965C854 911 880 865 917 827C938 799 925 757 914 714L958 660C994 690 991 723 1000 747C1009 723 1006 690 1042 660L1086 714C1075 757 1062 799 1083 827C1120 865 1146 911 1106 965C1122 996 1122 1028 1170 1052C1206 1094 1251 1077 1320 1100L1149 1100C1092 1077 1065 1061 1047 1038C1037 1067 1068 1089 1100 1100L900 1100C932 1089 963 1067 953 1038C935 1061 908 1077 851 1100Z'
ET.SubElement(yaz,tag('path'),{'id':'yennayer-trunk','d':trunk,'fill':'url(#lcgGold)','stroke':'#a77c2e','stroke-width':'2'})
# Deux rubans de bois entrelacés, avec des réserves qui laissent respirer le tronc.
for d in ['M948 723C1002 817 1076 818 1074 906C1075 961 999 987 1007 1035Q1014 1071 1052 1092',
          'M1057 726C1076 796 943 842 930 895C906 962 1019 1008 978 1082']:
 ET.SubElement(yaz,tag('path'),{'d':d,'fill':'none','stroke':'#74501f','stroke-width':'20','stroke-linecap':'round','opacity':'.73'})
for d in ['M940 721C994 817 1066 822 1065 905C1067 958 990 986 998 1035Q1005 1071 1044 1090',
          'M1048 727C1067 796 934 842 921 894C897 961 1010 1007 969 1082']:
 ET.SubElement(yaz,tag('path'),{'d':d,'fill':'none','stroke':'#fff0b2','stroke-width':'8','stroke-linecap':'round','opacity':'.9'})
# Le ⵣ se lit dans les deux fibres enlacées et leurs bifurcations dorées.
# Les bras du signe sont des nervures de bois, dans la même matière que le tronc.
ET.SubElement(yaz,tag('path'),{'id':'yennayer-yaz-carving','d':'M1000 708C973 807 1027 916 1000 1042M918 733C920 850 1080 850 1082 733M918 1014C920 897 1080 897 1082 1014','stroke':'url(#lcgGold)','stroke-width':'26','stroke-linecap':'round','fill':'none'})
rng=random.Random(2967)
leaves=ET.SubElement(tree,tag('g'),{'id':'yennayer-olive-leaves'})
# Réutiliser le dessin végétal d’origine : exactement le langage graphique du logo.
original_foliage.set('id','yennayer-original-style-foliage')
leaves.append(original_foliage)
# Olives : petites grappes vertes/violettes suspendues dans la ramure existante.
positions=[(590,570),(720,445),(920,410),(1120,435),(1320,500),(1450,610),
           (1510,725),(1310,740),(1160,650),(1020,580),(810,590),(650,700),
           (490,735),(860,755),(1230,535)]
for x,y in positions:
 for j in range(2):
  xx=x+9+j*15;yy=y+19+j*7
  ET.SubElement(leaves,tag('path'),{'d':f'M{x} {y}L{xx} {yy}','stroke':'#667431','stroke-width':'2'})
  ET.SubElement(leaves,tag('ellipse'),{'cx':str(xx),'cy':str(yy),'rx':'10','ry':'14','fill':'url(#y-purple-olive)' if rng.random()<.4 else 'url(#y-green-olive)','transform':f'rotate(16 {xx} {yy})'})
# Quelques feuilles seulement portent un reflet rare ; aucun décor plein écran.
style=ET.Element(tag('style'));style.text='''#yennayer-olive-leaves>ellipse:nth-child(11n){animation:y-leaf-light 13.7s ease-in-out infinite}#yennayer-olive-leaves>ellipse:nth-child(17n){animation:y-leaf-light 19.1s -6s ease-in-out infinite}@keyframes y-leaf-light{0%,85%,100%{opacity:1}90%{opacity:.58}94%{opacity:1}}@media(prefers-reduced-motion:reduce){#yennayer-olive-leaves>*{animation:none!important}}''';defs.append(style)
medal.insert(1,tree)
text=root.find(".//*[@id='texte']")
text.set('stroke','#342916');text.set('stroke-width','3');text.set('paint-order','stroke fill');text.set('stroke-linejoin','round')
output=Path('assets/cover/medaillon-logo-yennayer.svg')
ET.ElementTree(root).write(output,encoding='utf-8',xml_declaration=True)
print(f'✓ {output} ({output.stat().st_size:,} octets) ; source inchangée')
