#!/usr/bin/env python3
"""Copie de test fidèle à l'accueil : aucun changement du site public."""
from pathlib import Path
import re
BOOT='<script data-signature-preview>var u=new URL(location.href);u.searchParams.set("fete","noel");history.replaceState(null,"",u);</script>'
def preview_html(source):
 source=re.sub(r'<meta\s+name="robots"[^>]*>','',source,flags=re.I)
 return source.replace('<head>','<head>\n<meta name="robots" content="noindex,nofollow">\n'+BOOT,1).replace('assets/js/fetes-medaillon.js?v=202612-snow-v6','previews/fetes-signature-test.js?v=2')
def preview_js(source):
 return source.replace("function hrefDe(f) { return 'assets/cover/' + f.fichier + '?v=' + VERSION; }", "function hrefDe(f) { if(f.id==='noel')return 'previews/medaillon-noel-signature.svg?v=6'; return 'assets/cover/' + f.fichier + '?v=' + VERSION; }")
if __name__=='__main__':
 Path('previews').mkdir(exist_ok=True)
 Path('preview-signature-noel.html').write_text(preview_html(Path('index.html').read_text()))
 Path('previews/fetes-signature-test.js').write_text(preview_js(Path('assets/js/fetes-medaillon.js').read_text()))
 print('✓ Accueil copié à l’identique pour le test ; seul le médaillon Noël est substitué.')
