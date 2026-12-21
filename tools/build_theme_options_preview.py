#!/usr/bin/env python3
from pathlib import Path
import re,xml.etree.ElementTree as E
NS='http://www.w3.org/2000/svg';E.register_namespace('',NS)
def add(p,n,**attrs):return E.SubElement(p,'{'+NS+'}'+n,{k.replace('_','-'):str(v) for k,v in attrs.items()})
for variant in ('sceau','ruban'):
 r=E.parse('assets/cover/medaillon-logo-noel-full.svg').getroot();g=add(r,'g',id='preview-theme-'+variant)
 if variant=='sceau':
  add(g,'circle',cx=1640,cy=330,r=190,fill='#551523',stroke='#e8c985',stroke_width=7)
  add(g,'circle',cx=1640,cy=330,r=169,fill='none',stroke='#e8c985',stroke_width=2)
  for text,y,size in [('✧',270,70),('JOYEUX',342,53),('NOËL',420,77)]:
   t=add(g,'text',x=1640,y=y,fill='#ffedc4',font_family='Georgia,serif',font_size=size,text_anchor='middle',letter_spacing=3);t.text=text
 else:
  add(g,'path',d='M540 105H1460L1430 160L1460 215H540L570 160Z',fill='#5e1826',stroke='#e6c37c',stroke_width=3)
  t=add(g,'text',x=1000,y=182,fill='#ffedc4',font_family='Georgia,serif',font_size=65,text_anchor='middle',letter_spacing=5);t.text='JOYEUX NOËL'
 E.ElementTree(r).write('previews/noel-'+variant+'.svg',encoding='utf-8',xml_declaration=True)
source=Path('index.html').read_text();source=re.sub(r'<meta\s+name="robots"[^>]*>','',source,flags=re.I)
source=source.replace('<head>','<head><meta name="robots" content="noindex,nofollow"><script>var u=new URL(location.href);u.searchParams.set("fete","noel");history.replaceState(null,"",u);</script>',1)
source=source.replace('assets/js/fetes-medaillon.js?v=202612-snow-v6','previews/fetes-options-test.js?v=1')
source=source.replace('</body>','''<script>
if(new URLSearchParams(location.search).get('option')==='bouton'){
 var b=document.querySelector('#cover-section .cover-action');
 if(b){b.innerHTML='<span style="display:flex;flex-direction:column;align-items:center;line-height:1.25"><span>Menu &amp; Carte</span><span style="font:10px/1.3 Georgia,serif;letter-spacing:1.3px;text-transform:none;color:inherit">✧ Noël à La Colline ✧</span></span>';}
}
</script></body>''')
Path('preview-theme-canvas.html').write_text(source)
s=Path('assets/js/fetes-medaillon.js').read_text().replace("function hrefDe(f) { return 'assets/cover/' + f.fichier + '?v=' + VERSION; }", "function hrefDe(f) { var mode=new URLSearchParams(location.search).get('option'); if(f.id==='noel'&&(mode==='sceau'||mode==='ruban'))return 'previews/noel-'+mode+'.svg?v=1'; return 'assets/cover/' + f.fichier + '?v=' + VERSION; }")
Path('previews/fetes-options-test.js').write_text(s)
print('✓ Trois variantes de test générées, accueil public inchangé.')
