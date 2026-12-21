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
    for i in [1,2,4]:
        assert doc[i].get_pixmap().samples==generated[i].get_pixmap().samples,f'Page {i+1} publiée différente du rendu vérifié'
if a.reference:
    reference=fitz.open(a.reference)
    for i in [0,3,5,6,8]:
        assert doc[i].get_pixmap().samples==reference[i].get_pixmap().samples,f'Page approuvée {i+1} modifiée'
print('✓ PDF final : neuf pages A4 non vides, sept prix crêpes avec virgule, comparaisons visuelles demandées validées')
