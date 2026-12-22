#!/usr/bin/env python3
"""Write book/src/<chapter>.extra.yml from the interactive lessons: quiz and practice questions, a memory
check (from the lesson's reflection questions) and key terms. Hand-written R challenges live in
book/src/<chapter>.challenges.yml and are merged in. Usage: python3 book/make_extras.py"""
import json, os, re, subprocess, yaml
BOOK = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(BOOK, 'src')
js = "const fs=require('fs');const out={};for(const f of fs.readdirSync('%s/legacy')){let L;global.Lesson=x=>L=x;global.window={};global.document={};const s=fs.readFileSync('%s/legacy/'+f,'utf8');eval(s.match(/<script>\\s*(Lesson\\([\\s\\S]*?\\);?)\\s*<\\/script>/)[1]);out[f.replace('.html','')]=L;}process.stdout.write(JSON.stringify(out));" % (BOOK, BOOK)
L = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)
toc = yaml.safe_load(open(os.path.join(BOOK, 'toc.yml')))
for p in toc['parts']:
    for c in p['chapters']:
        les = L[c['legacy'][0]]
        ex = {'quiz_from': [f"{c['legacy'][0]}: all"], 'practice_from': [f"{c['legacy'][0]}: all"],
              'recall': [[d['q'], d['a']] for d in les.get('defend', [])] + [[f"What does <b>{t}</b> mean?", d] for t, d in les.get('terms', [])[:3]],
              'terms': [[t, d] for t, d in les.get('terms', [])]}
        chf = os.path.join(SRC, c['id'] + '.challenges.yml')
        if os.path.exists(chf):
            ex['challenges'] = yaml.safe_load(open(chf))
        yaml.safe_dump(ex, open(os.path.join(SRC, c['id'] + '.extra.yml'), 'w'), allow_unicode=True, sort_keys=False, width=200)
print('extras written')
