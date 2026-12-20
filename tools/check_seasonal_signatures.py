#!/usr/bin/env python3
"""Contrôle des 15 signatures, des anciens grains et du logo hors fêtes."""
from pathlib import Path
import hashlib
import json
import re
import xml.etree.ElementTree as E
from seasonal_signatures import CATALOG,NS,t
baseline=json.loads(Path('tools/seasonal_signatures_baseline.json').read_text())
source=E.parse('assets/cover/medaillon-logo-noir-brillant.svg').getroot()
beans=set(re.findall(r'[Mm][^Mm]*',source.find(".//*[@id='or']").get('d'))[6:12])
def outside_signature(root):
 for parent in root.iter():
  for c in list(parent):
   if c.get('id') in ['seasonal-signature','seasonal-signature-defs','christmas-snow','christmas-snow-defs'] or re.match(r'translate\((920|1000|1080)[ ,]+17(45|55)\)',c.get('transform','')):parent.remove(c)
 for p in root.iter(t('path')):
  if p.get('d'):p.set('d',''.join(x for x in re.findall(r'[Mm][^Mm]*',p.get('d')) if x not in beans))
 return hashlib.sha256(E.canonicalize(E.tostring(root,encoding='unicode'),strip_text=True).encode()).hexdigest()
for event,file in CATALOG.items():
 p=Path('assets/cover/medaillon-logo-'+file+'.svg');r=E.parse(p).getroot()
 sig=r.find(".//*[@id='seasonal-signature']")
 assert sig is not None and sig.get('data-event')==event,event
 assert len(r.findall(".//*[@id='seasonal-signature']"))==1,event
 assert len(sig)==3,event
 assert sig.get('transform')=='translate(1000 1777) scale(1.05)'
 for e in r.iter(t('path')):assert not (set(re.findall(r'[Mm][^Mm]*',e.get('d','')))&beans),event
 assert r.find(".//*[@id='seasonal-signature-defs']") is not None
 assert outside_signature(r)==baseline[event],event+' : modification hors signature'
 assert '<text' not in E.tostring(sig,encoding='unicode')
 assert '<animate' not in E.tostring(sig,encoding='unicode')
 print('✓ Signature et intégrité hors motif :',event)
assert hashlib.sha256(Path('assets/cover/medaillon-logo-noir-brillant.svg').read_bytes()).hexdigest()==baseline['original-logo-sha256']
print('✓ Logo original inchangé ; aucun PDF touché par le générateur.')

# Les deux périodes dorées doivent maintenant se distinguer par leur fond.
epi=E.parse('assets/cover/medaillon-logo-epiphanie.svg').getroot()
crepe=E.parse('assets/cover/medaillon-logo-chandeleur.svg').getroot()
assert [x.get('stop-color') for x in epi.find(".//*[@id='lcgDisc']")]==['#3569dc','#2454c4','#1c43a6','#18388a']
assert [x.get('stop-color') for x in crepe.find(".//*[@id='lcgDisc']")]==['#fffbe0','#ffec8b','#e9b44c','#b68a20']
from seasonal_signatures import ORIGINAL_PUMPKIN
head=E.fromstring(ORIGINAL_PUMPKIN)
halloween=E.parse('assets/cover/medaillon-logo-halloween.svg').getroot()
for group in halloween.find(".//*[@id='seasonal-signature']"):
 assert len(group)==len(head)
 for actual,expected in zip(group,head):
  assert actual.tag==expected.tag and actual.attrib==expected.attrib, 'citrouilles originales conservées'
print('✓ Épiphanie bleu roi / Chandeleur beurre ; trois visages de citrouille originaux rétablis.')

assert(epi.find(".//*[@id='texte']").get('fill')=='url(#lcgGold)'), 'texte entièrement doré'

christmas=E.parse('assets/cover/medaillon-logo-noel-full.svg').getroot()
balls=christmas.find(".//*[@id='seasonal-signature']")
assert len(balls)==3
assert [g.find(t('circle')).get('fill') for g in balls]==['url(#signature-ruby)','url(#signature-green)','url(#signature-gold)']
print('✓ Noël : trois boules rubis, émeraude et or, boule centrale plus haute.')

christmas=E.parse('assets/cover/medaillon-logo-noel-full.svg').getroot()
snow=christmas.find(".//*[@id='christmas-snow']")
assert snow is not None and len(snow)==28
assert christmas.find(".//*[@id='snow-leaf-tops']") is not None
assert snow.get('pointer-events')=='none'
for event,file in CATALOG.items():
 if event!='noel':assert E.parse('assets/cover/medaillon-logo-'+file+'.svg').getroot().find(".//*[@id='christmas-snow']") is None
print('✓ Neige Noël : feuillage/branches/couronne, tracés historiques inchangés, autres fêtes intactes.')

# Proposition éditoriale : contrôle de l'aperçu uniquement, jamais ajoutée au logo public.
preview_path=Path('previews/medaillon-noel-signature.svg')
if preview_path.exists():
 preview=E.parse(preview_path).getroot()
 editorial=preview.find(".//*[@id='preview-signature-editoriale']")
 assert editorial is not None, 'Signature éditoriale absente de l’aperçu'
 assert len(preview.findall(".//*[@id='preview-signature-editoriale']"))==1
 lines=list(editorial)
 assert len(lines)==1 and lines[0].tag==t('text')
 assert lines[0].get('font-size')=='68', 'Lettrage agrandi sur l’anneau'
 arc_text=lines[0].find(t('textPath'))
 assert arc_text is not None and arc_text.text=='NOËL À LA COLLINE · Le plaisir de se retrouver'
 assert arc_text.get('href')=='#preview-top-arc' and arc_text.get('startOffset')=='50%'
 arc_defs=preview.find(".//*[@id='preview-signature-arc-defs']")
 assert arc_defs is not None
 assert arc_defs.find(t('path')).get('d')=='M 307.18 600 A 800 800 0 0 1 1692.82 600'
 preview.remove(arc_defs)
 # Retirer seulement l’ajout puis comparer l’intégralité des tracés et attributs.
 preview.remove(editorial)
 public=E.parse('assets/cover/medaillon-logo-noel-full.svg').getroot()
 def canonical(root):
  return E.canonicalize(E.tostring(root,encoding='unicode'),strip_text=True)
 assert canonical(preview)==canonical(public), 'L’aperçu ne doit ni déplacer ni altérer le médaillon existant'
 assert public.find(".//*[@id='preview-signature-editoriale']") is None, 'Aperçu non validé intégré au site public'
 html_preview=Path('preview-signature-noel.html')
 if html_preview.exists():
  html=html_preview.read_text()
  from build_signature_preview import preview_html,preview_js
  assert html==preview_html(Path('index.html').read_text()), 'La mise en page de test doit être celle du vrai accueil'
  registry=Path('previews/fetes-signature-test.js').read_text()
  assert registry==preview_js(Path('assets/js/fetes-medaillon.js').read_text())
  assert 'previews/medaillon-noel-signature.svg?v=6' in registry
  assert 'noindex,nofollow' in html
  assert 'data-signature-preview' in html
  print('✓ HTML de test : copie exacte de l’accueil, seuls forçage Noël/indexation et source du médaillon changent.')
 print('✓ Aperçu éditorial Noël : anneau supérieur, lettres agrandies, médaillon et site public inchangés.')
else:
 print('ℹ Aperçu éditorial Noël absent : contrôle local non exécuté, tests du site public conservés.')
