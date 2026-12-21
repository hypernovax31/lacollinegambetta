#!/usr/bin/env python3
"""Contrôle du PDF final. --generated/--reference : preuves visuelles optionnelles."""
import argparse
from pathlib import Path
import re
import pymupdf as fitz

ROOT=Path(__file__).resolve().parents[1]
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('--generated',type=Path)
p.add_argument('--reference',type=Path)
a=p.parse_args()
doc=fitz.open(ROOT/'Carte_LaCollineGambetta.pdf')
assert len(doc)==9
for page in doc:
    assert abs(page.rect.width-595.3)<1 and abs(page.rect.height-841.9)<1
    pix=page.get_pixmap(matrix=fitz.Matrix(.25,.25))
    assert max(pix.samples)-min(pix.samples)>100, 'Page vide'
text=doc[7].get_text()
for price in ['3,00','3,50','4,00','5,00','5,50','6,50','7,50']:
    assert price in text,price
assert not re.search(r'\d+\.\d{2}',text)
if a.generated:
    generated=fitz.open(a.generated)
    for i in range(9):
        if i == 7: continue
        assert doc[i].get_pixmap().samples==generated[i].get_pixmap().samples,f'Page {i+1} publiée différente du rendu vérifié'
if a.reference:
    reference=fitz.open(a.reference)
    assert doc[7].get_pixmap().samples==reference[7].get_pixmap().samples,'Page crêpes approuvée modifiée'
print('✓ PDF final : neuf pages A4 non vides, sept prix crêpes avec virgule, comparaisons visuelles demandées validées')

for i,page in enumerate(doc):
    assert len(page.get_text().strip())>100,f'Page {i+1} non vectorielle / texte absent'
    assert page.get_fonts(), f'Page {i+1} : fontes absentes'
assert doc[2].get_text().casefold().index('couscous') < doc[2].get_text().casefold().index('assiette de frites')
assert '22,90' in doc[2].get_text()
print('✓ Textes sélectionnables et fontes embarquées sur les neuf pages ; frites après couscous')
for page in list(doc)[1:]:
    assert page.get_pixmap().pixel(29,450)==(255,255,255), 'Le papier doit rester blanc'
print('✓ Papier blanc vérifié sur les huit pages de contenu')

links=[link for link in doc[0].get_links() if link.get('uri')=='https://lacollinegambetta.com/index.html#menu-nav-anchor']
assert len(links)==1, 'Un lien invisible doit couvrir le bouton Menu & Carte'
assert 'MENU' in doc[0].get_text(clip=links[0]['from']).upper(), 'Lien mal positionné'
assert 'https://lacollinegambetta.com' not in doc[0].get_text(), 'URL ne doit pas être imprimée'
print('✓ Lien PDF invisible réellement présent et positionné sur le bouton Menu & Carte')
