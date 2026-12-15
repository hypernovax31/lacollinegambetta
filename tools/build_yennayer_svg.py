#!/usr/bin/env python3
"""Variante Yennayer de l'arbre original ; aucun changement du logo source/PDF."""
from pathlib import Path
import re
import xml.etree.ElementTree as ET
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
def tag(name): return '{'+NS+'}'+name
root = ET.parse('assets/cover/medaillon-logo-noir-brillant.svg').getroot()
defs = root.find(tag('defs'))
medal = root.find(".//*[@id='medaillon']")
gold = root.find(".//*[@id='or']")
parts = re.findall(r'[Mm][^Mm]*', gold.get('d'))
assert len(parts) == 12, 'Structure source modifiée : vérifier avant de reconstruire.'
# Conserver les tracés exacts : bordure, collines, branches et feuillage d'origine.
gold.set('d', ''.join(p for i,p in enumerate(parts) if i not in (4,5)))
medal.remove(medal.find(tag('circle')))
root.find(tag('title')).text = 'Yennayer — La Colline Gambetta'
desc=root.find(tag('desc'))
if desc is not None: root.remove(desc)
clip=ET.SubElement(defs,tag('clipPath'),{'id':'y-circle'})
ET.SubElement(clip,tag('circle'),{'cx':'999.5','cy':'999.5','r':'999.5'})
background=ET.Element(tag('g'),{'id':'yennayer-background','clip-path':'url(#y-circle)'})
for y,color in [(0,'#0099cc'),(2000/3,'#009933'),(4000/3,'#ffdd00')]:
 ET.SubElement(background,tag('rect'),{'x':'0','y':str(y),'width':'2000','height':str(2000/3+.5),'fill':color})
medal.insert(0,background)
tree=ET.Element(tag('g'),{'id':'yennayer-original-tree'})
yaz=ET.SubElement(tree,tag('g'),{'id':'yennayer-yaz'})
ET.SubElement(yaz,tag('path'),{'id':'yennayer-trunk','d':parts[4]+parts[5],'fill':'url(#lcgGold)','fill-rule':'evenodd'})
# Fusion graphique, pas de symbole rapporté : les mêmes filets d'or deviennent ⵣ.
# Les deux bras se raccordent aux fibres du tronc, la verticale reste sinueuse.
ET.SubElement(yaz,tag('path'),{
 'id':'yennayer-yaz-fibres',
 'd':'M1000 691C979 783 1021 884 1000 977M944 727C944 818 1056 818 1056 727M944 957C944 866 1056 866 1056 957',
 'stroke':'url(#lcgGold)','stroke-width':'10','stroke-linecap':'round','stroke-linejoin':'round','fill':'none'})
medal.insert(1,tree)
# Feuillage et typographie restent strictement ceux du restaurant.
text=root.find(".//*[@id='texte']")
text.set('stroke','#342916');text.set('stroke-width','3');text.set('paint-order','stroke fill');text.set('stroke-linejoin','round')
# Conserver aussi la signature de fête lors d’une reconstruction.
from seasonal_signatures import decorate
decorate(root, 'yennayer')
output=Path('assets/cover/medaillon-logo-yennayer.svg')
ET.ElementTree(root).write(output,encoding='utf-8',xml_declaration=True)
print(f'✓ {output} ({output.stat().st_size:,} octets) ; arbre original, fond tricolore et fibres ⵣ')
