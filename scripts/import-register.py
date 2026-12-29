"""Build src/data/register.json from the FCCPC full approval PDF.

Usage: python3 -I scripts/import-register.py <pdf> <out.json>   (needs pdfplumber)
"""
import json
import re
import sys

import pdfplumber

rows = []
with pdfplumber.open(sys.argv[1]) as pdf:
    # Only every other row is ruled as a table, so read words by column instead.
    # The ruled rows still give the column edges.
    edges = [cell[0] for cell in pdf.pages[0].find_tables()[0].rows[0].cells]
    for page in pdf.pages:
        lines = []
        for word in sorted(page.extract_words(), key=lambda w: (w['top'], w['x0'])):
            if lines and abs(word['top'] - lines[-1][0]) < 3:
                lines[-1][1].append(word)
            else:
                lines.append((word['top'], [word]))
        in_table = False
        for _, words in lines:
            cols = ['', '', '', '']
            for word in sorted(words, key=lambda w: w['x0']):
                i = max((n for n, x in enumerate(edges) if word['x0'] >= x - 1), default=0)
                cols[i] = f"{cols[i]} {word['text']}".strip()
            number, company, apps = cols[:3]
            if company.startswith('NAME OF'):  # column headings repeat on each page
                in_table = True
            elif not in_table or number in ('S/', 'N'):
                continue
            elif number.isdigit():
                rows.append([int(number), company, apps])
            elif rows:  # wrapped line, possibly carried over from the last page
                rows[-1][1] = f'{rows[-1][1]} {company}'.strip()
                rows[-1][2] = f'{rows[-1][2]} {apps}'.strip()

numbers = [r[0] for r in rows]
assert numbers == list(range(1, len(rows) + 1)), 'serial numbers have gaps; check the parse'


def tidy(name):
    name = name.strip(' .,')
    if re.search(r'\.(com|ng|co|africa|org|cloud)\b', name, re.I):
        return name.lower()
    words = name.title().replace("'S", "'s")
    return re.sub(r'\b(Ltd|Nig)\b', r'\1.', words)


def split_apps(text):
    parts = re.split(r',|\bAND\b|\bAN\b', text)
    return [tidy(p) for p in parts if p.strip(' .,') and 'play.google' not in p.lower()]


out = [{'sn': n, 'company': tidy(c), 'apps': split_apps(a)} for n, c, a in rows]
with open(sys.argv[2], 'w') as f:
    json.dump(out, f, ensure_ascii=False, separators=(',', ':'))
    f.write('\n')
print(len(out), 'entries')
