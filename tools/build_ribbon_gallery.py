#!/usr/bin/env python3
"""Galerie locale des rubans : les assets publics ne sont jamais modifiés."""
from pathlib import Path
import re,json,xml.etree.ElementTree as E
from seasonal_signatures import CATALOG
NS='http://www.w3.org/2000/svg';E.register_namespace('',NS)
LABELS={'nouvel-an':'BONNE ANNÉE','epiphanie':'ÉPIPHANIE','yennayer':'YENNAYER','chandeleur':'CHANDELEUR','saint-valentin':'SAINT-VALENTIN','mardi-gras':'MARDI GRAS','saint-patrick':'SAINT-PATRICK','paques':'JOYEUSES PÂQUES','fete-des-meres':'BONNE FÊTE MAMAN','fete-de-la-musique':'FÊTE DE LA MUSIQUE','14-juillet':'14 JUILLET','oktoberfest':'OKTOBERFEST','halloween':'HALLOWEEN','beaujolais-nouveau':'BEAUJOLAIS NOUVEAU','noel':'JOYEUX NOËL'}
COLORS={'nouvel-an':'#24203f','epiphanie':'#193987','yennayer':'#284b39','chandeleur':'#80532e','saint-valentin':'#792b48','mardi-gras':'#58356d','saint-patrick':'#24553b','paques':'#735471','fete-des-meres':'#854957','fete-de-la-musique':'#244d64','14-juillet':'#253e69','oktoberfest':'#6c432b','halloween':'#452b46','beaujolais-nouveau':'#642e4c','noel':'#5e1826'}
def add(p,n,**a):return E.SubElement(p,'{'+NS+'}'+n,{k.replace('_','-'):str(v) for k,v in a.items()})
Path('previews/rubans').mkdir(parents=True,exist_ok=True)
for event,file in CATALOG.items():
 original=E.parse('assets/cover/medaillon-logo-'+file+'.svg').getroot()
 root=E.fromstring(E.tostring(original))
 if event=='oktoberfest':
  old=E.parse('previews/medaillon-oktoberfest-signature.svg').getroot().find(".//*[@id='preview-oktoberfest-landscape']")
  if old is not None:
   med=root.find(".//*[@id='medaillon']");med.insert(2,E.fromstring(E.tostring(old)))
 g=add(root,'g',id='preview-theme-ribbon',data_event=event)
 add(g,'path',d='M540 105H1460L1430 160L1460 215H540L570 160Z',fill=COLORS[event],stroke='#e6c37c',stroke_width=3)
 text=add(g,'text',x=1000,y=182,fill='#ffedc4',font_family='Georgia,serif',font_size=59 if len(LABELS[event])>16 else 65,text_anchor='middle',letter_spacing=3)
 text.text=LABELS[event]
 path=Path('previews/rubans/'+event+'.svg');E.ElementTree(root).write(path,encoding='utf-8',xml_declaration=True)
 assert len(root.findall(".//*[@id='preview-theme-ribbon']"))==1
 assert root.get('viewBox')==original.get('viewBox')
 for id in ('or','feuillage','seasonal-signature'):
  assert E.tostring(root.find(".//*[@id='%s']"%id))==E.tostring(original.find(".//*[@id='%s']"%id)),event
source=Path('index.html').read_text();source=re.sub(r'<meta\s+name="robots"[^>]*>','',source,flags=re.I)
source=source.replace('<head>','<head><meta name="robots" content="noindex,nofollow">',1)
source=source.replace('assets/js/fetes-medaillon.js?v=202612-snow-v6','previews/fetes-rubans-test.js?v=2')
Path('preview-rubans-canvas.html').write_text(source)
registry=Path('assets/js/fetes-medaillon.js').read_text().replace("function hrefDe(f) { return 'assets/cover/' + f.fichier + '?v=' + VERSION; }", "function hrefDe(f) { return 'previews/rubans/' + f.id + '.svg?v=2'; }")
Path('previews/fetes-rubans-test.js').write_text(registry)
options=''.join('<option value="'+id+'"'+(' selected' if id=='noel' else '')+'>'+label+'</option>' for id,label in LABELS.items())
cards=''.join('<button type="button" data-event="'+id+'" aria-pressed="'+('true' if id=='noel' else 'false')+'"><img loading="lazy" src="previews/rubans/'+id+'.svg" alt=""><span>'+label+'</span></button>' for id,label in LABELS.items())
html='''<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Atelier — les 15 rubans de fête</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#160d1d;color:#f4e6c7;font-family:system-ui,sans-serif}body{display:flex;flex-direction:column}header{padding:10px 14px;border-bottom:1px solid #c9a66055;flex:none}h1{font:500 15px Georgia,serif;margin:0 0 8px}label{font-size:12px}select{margin-left:8px;background:#281a31;color:#f6dfae;border:1px solid #ad8d53;border-radius:6px;padding:7px;max-width:70vw}p{font-size:11px;color:#c0af99;margin:7px 0 0}.gallery{display:flex;gap:8px;padding:8px 12px;overflow-x:auto;flex:none}button{flex:0 0 110px;background:#24172b;color:#e5d1aa;border:1px solid #bea56d44;border-radius:10px;padding:6px;cursor:pointer}button[aria-pressed=true]{border-color:#f0ce85;background:#493044}button img{display:block;width:96px;height:96px}button span{display:block;font-size:9px;margin:5px 0}iframe{border:0;flex:1;min-height:0;width:100%}button:focus-visible,select:focus-visible{outline:2px solid white;outline-offset:2px}@media(max-height:650px){button img{width:64px;height:64px;margin:auto}button{flex-basis:85px}.gallery{padding:5px}}</style></head><body><header><h1>Les rubans thématiques · 15 propositions</h1><label for="theme">Voir dans l’accueil<select id="theme">OPTIONS</select></label><p>Créations de test · Faites défiler les médaillons pour comparer · Site public inchangé</p></header><nav class="gallery" aria-label="Médaillons thématiques">CARDS</nav><iframe title="Accueil actuel avec le ruban choisi" src="preview-rubans-canvas.html?fete=noel"></iframe><script>
const select=document.getElementById('theme'),frame=document.querySelector('iframe');function show(id){select.value=id;frame.src='preview-rubans-canvas.html?fete='+encodeURIComponent(id);document.querySelectorAll('[data-event]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.event===id)));}select.addEventListener('change',()=>show(select.value));document.querySelectorAll('[data-event]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.event)));
</script></body></html>'''.replace('OPTIONS',options).replace('CARDS',cards)
Path('preview-rubans.html').write_text(html)
print('✓ 15 rubans : XML, dimensions et intégrité des motifs vérifiés ; accueil public inchangé.')
