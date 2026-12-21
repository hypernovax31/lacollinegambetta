#!/usr/bin/env python3
"""PDF A4 haute définition : textes et dessins vectoriels, crêpes approuvées conservées.

npm run build:download : composition, rendu vectoriel, contrôles et assemblage.
Dépendances : pip install -r tools/requirements-pdf.txt
La page crêpes est reprise du PDF publié, sans perdre sa mise en page.
"""
from pathlib import Path
import argparse
import io
import json
import re
import subprocess
import pymupdf as fitz
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parents[1]


def commas(page):
    changes = []
    for block in page.get_text('rawdict')['blocks']:
        for line in block.get('lines', []):
            for span in line['spans']:
                chars = span['chars']
                text = ''.join(c['c'] for c in chars)
                if not re.fullmatch(r'\d+\.\d{2}', text):
                    continue
                family = 'cinzel' if 'Cinzel' in span['font'] else 'montserrat'
                rect = fitz.Rect(span['bbox'])
                # Réécrire le prix entier : les boîtes des glyphes de ce PDF
                # se chevauchent (une redaction du point seul effacerait le 7).
                page.add_redact_annot(rect, fill=False)
                changes.append((span['origin'], span['size'], span['color'], family, text.replace('.', ','), rect))
    if changes:
        page.apply_redactions(images=0, graphics=0)
        for family in {c[3] for c in changes}:
            font = TTFont(ROOT / f'assets/fonts/{family}-700.woff2')
            font.flavor = None
            buffer = io.BytesIO()
            font.save(buffer)
            page.insert_font(fontname='Comma'+family, fontbuffer=buffer.getvalue())
        for origin, size, color, family, text, rect in changes:
            rgb = tuple(((color >> shift) & 255) / 255 for shift in [16, 8, 0])
            page.insert_text(origin, text, fontsize=size, fontname='Comma'+family, color=rgb)
    return len(changes)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source', type=Path, default=ROOT/'Carte_LaCollineGambetta.pdf')
    parser.add_argument('--generated', type=Path, default=ROOT/'.cache/pdf-download/generated.pdf')
    parser.add_argument('--out', type=Path, default=ROOT/'Carte_LaCollineGambetta.pdf')
    parser.add_argument('--build', action='store_true', help='Recomposer et rendre avant publication')
    args = parser.parse_args()
    if args.build:
        args.generated.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(['python3', str(ROOT/'tools/build_carte.py')], cwd=ROOT, check=True)
        vector_dir = args.generated.parent/'vector-pages'
        subprocess.run(['node', str(ROOT/'tools/render_carte_vector.mjs'), str(vector_dir)], cwd=ROOT, check=True)
        vector = fitz.open()
        for number in range(1, 10):
            sheet = fitz.open(vector_dir/f'page-{number}.pdf')
            assert len(sheet) == 1, 'Une seule feuille par capture vectorielle'
            page = vector.new_page(width=595.276, height=841.89)
            page.show_pdf_page(page.rect, sheet, clip=fitz.Rect(0, 0, 595.276, 841.89))
            sheet.close()
        # show_pdf_page conserve les dessins mais pas les annotations :
        # rétablir explicitement le lien invisible sur la surface du bouton.
        link = json.loads((vector_dir/'cover-link.json').read_text())
        assert link['uri'] == 'https://lacollinegambetta.com/index.html#menu-nav-anchor'
        vector[0].insert_link({'kind':fitz.LINK_URI, 'from':fitz.Rect(link['rect']), 'uri':link['uri']})
        vector.save(args.generated, garbage=4, deflate=True)
        vector.close()
        subprocess.run(['node', str(ROOT/'tools/check_download_pdf.cjs')], cwd=ROOT, check=True)
    baseline, generated = fitz.open(args.source), fitz.open(args.generated)
    assert len(baseline) == len(generated) == 9, 'La carte doit conserver ses neuf pages'
    changed = commas(baseline[7])
    out = fitz.open()
    for i in range(9):
        doc = baseline if i == 7 else generated
        out.insert_pdf(doc, from_page=i, to_page=i)
    out.set_metadata({'title':'La Colline Gambetta — Menu & Carte', 'author':'La Colline Gambetta'})
    args.out.parent.mkdir(parents=True, exist_ok=True)
    temporary = args.out.with_suffix('.tmp.pdf')
    out.subset_fonts()
    out.save(temporary, garbage=4, deflate=True)
    out.close()
    baseline.close()
    generated.close()
    temporary.replace(args.out)
    if args.build and args.out.resolve() == (ROOT/'Carte_LaCollineGambetta.pdf').resolve():
        subprocess.run(['python3', str(ROOT/'tools/check_download_pdf.py'), '--generated', str(args.generated)], cwd=ROOT, check=True)
    print(f'✓ {args.out.name} : 9 pages, textes vectoriels et médaillon original, bandeau après couscous, {changed} points remplacés par des virgules sur la page crêpes')


if __name__ == '__main__':
    main()
