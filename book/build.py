#!/usr/bin/env python3
"""Build the qualitative research book: knit each chapter's .Rmd, convert to HTML, number sections and
figures, pre-render math, and wrap everything in the book layout.

Usage: python3 book/build.py            (all chapters that have a source)
       python3 book/build.py 5 8        (only these chapter numbers; index and search always rebuilt)
"""
import html, json, os, re, subprocess, sys, yaml

BOOK = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(BOOK)
SRC = os.path.join(BOOK, 'src')
OUT = os.path.join(ROOT, 'chapters')
TOC = yaml.safe_load(open(os.path.join(BOOK, 'toc.yml')))
CHS = [dict(c, part=p['name']) for p in TOC['parts'] for c in p['chapters']]
for c in CHS:
    c['n'] = str(c['n'])
    c['file'] = c['id']
    c['src'] = os.path.join(SRC, c['file'] + '.Rmd')
    c['ready'] = os.path.exists(c['src'])
    c['href'] = f"chapters/{c['file']}.html"

KNIT_SETUP = r'''
library(knitr)
knit_hooks$set(
  source = function(x, options) { cls <- if (isTRUE(options$hide)) ".r .hidecode" else ".r"; paste0("\n\n```{", cls, "}\n", paste(x, collapse = "\n"), "\n```\n\n") },
  output = function(x, options) paste0("\n\n```{.output}\n", sub("\n+$", "", x), "\n```\n\n"),
  message = function(x, options) paste0("\n\n```{.output .msg}\n", sub("\n+$", "", x), "\n```\n\n"),
  warning = function(x, options) paste0("\n\n```{.output .warn}\n", sub("\n+$", "", x), "\n```\n\n"),
  error = function(x, options) paste0("\n\n```{.output .err}\n", sub("\n+$", "", x), "\n```\n\n"),
  plot = function(x, options) { cap <- if (is.null(options$fig.cap)) "" else options$fig.cap; paste0("\n\n![", cap, "](", x, ")\n\n") }
)
opts_chunk$set(comment = "", fig.width = 6.4, fig.height = 4, dpi = 144, fig.align = "center", R.options = list(width = 58), dev = "png")
'''


def knit(c):
    figdir = f"figures/ch{c['id']}-"
    md = os.path.join(BOOK, '.cache', c['file'] + '.md')
    os.makedirs(os.path.dirname(md), exist_ok=True)
    for f in os.listdir(os.path.join(ROOT, 'figures')) if os.path.isdir(os.path.join(ROOT, 'figures')) else []:
        if f.startswith(f"ch{c['id']}-"):
            os.remove(os.path.join(ROOT, 'figures', f))
    r = KNIT_SETUP + f'''
Sys.setenv(QK_HELPERS = "{SRC}/_helpers.R")
opts_knit$set(base.dir = "{ROOT}/", root.dir = "{ROOT}/data")
opts_chunk$set(fig.path = "{figdir}")
set.seed(2024)
knit("{c['src']}", output = "{md}", quiet = TRUE, envir = new.env())
'''
    p = subprocess.run(['Rscript', '-e', r], capture_output=True, text=True)
    if p.returncode:
        sys.exit(f"knit failed for {c['file']}:\n{p.stderr[-3000:]}")
    return open(md).read()


def pandoc(md):
    p = subprocess.run(['pandoc', '-f', 'markdown+raw_html+fenced_divs+tex_math_dollars+footnotes+pipe_tables', '-t', 'html5',
                        '--katex', '--highlight-style=pygments', '--wrap=none'], input=md, capture_output=True, text=True)
    if p.returncode:
        sys.exit(p.stderr)
    return p.stdout


def render_math(h):
    pat = re.compile(r'<span class="math (inline|display)">(?:\\[\(\[])?(.*?)(?:\\[\)\]])?</span>', re.S)
    items = [(html.unescape(m.group(2)), m.group(1) == 'display') for m in pat.finditer(h)]
    if not items:
        return h
    p = subprocess.run(['node', os.path.join(BOOK, 'katex_render.js')], input=json.dumps(items), capture_output=True, text=True, cwd=BOOK)
    if p.stderr:
        print(p.stderr, file=sys.stderr)
    out = iter(json.loads(p.stdout))
    return pat.sub(lambda m: next(out), h)


def slugify(t):
    return re.sub(r'[^a-z0-9]+', '-', re.sub(r'<[^>]+>', '', t).lower()).strip('-')


def postprocess(h, c):
    n = c['n']
    # hidden code cells -> collapsible
    h = re.sub(r'<div class="sourceCode" id="(cb\d+)"><pre\s+class="sourceCode r hidecode">(.*?)</pre></div>',
               r'<details class="cell-src"><summary>Show code cell source</summary><div class="sourceCode" id="\1"><pre class="sourceCode r">\2</pre></div></details>', h, flags=re.S)
    h = h.replace('<pre class="output">', '<pre class="output" aria-label="R output">')
    # figures: number them, fix paths
    fig = [0]

    def fnum(m):
        fig[0] += 1
        return f'<figcaption><span class="caption-number">Fig. {n}.{fig[0]} </span>'
    h = re.sub(r'<figcaption[^>]*>', fnum, h)
    h = h.replace('src="figures/', 'src="../figures/').replace('<img ', '<img loading="lazy" ')
    # section numbering and page contents
    sec = [0, 0]
    toc = []
    used = set()

    def head(m):
        lvl, attrs, inner = int(m.group(1)), m.group(2), m.group(3)
        unnum = 'unnumbered' in attrs
        idm = re.search(r'id="([^"]+)"', attrs)
        hid = idm.group(1) if idm else slugify(inner)
        while hid in used:
            hid += '-x'
        used.add(hid)
        if lvl == 2:
            if not unnum:
                sec[0] += 1; sec[1] = 0
            num = '' if unnum else f'{n}.{sec[0]}'
        else:
            if not unnum:
                sec[1] += 1
            num = '' if unnum else f'{n}.{sec[0]}.{sec[1]}'
        toc.append((lvl, hid, num, re.sub(r'<[^>]+>', '', inner)))
        no = f'<span class="secno">{num}</span> ' if num else ''
        return f'<h{lvl} id="{hid}">{no}{inner}<a class="hlink" href="#{hid}" aria-label="Link to this section">#</a></h{lvl}>'
    h = re.sub(r'<h([23])([^>]*)>(.*?)</h\1>', head, h, flags=re.S)
    return render_math(h), toc


def toc_html(toc):
    out, open3 = ['<ul>'], False
    for lvl, hid, num, t in toc:
        if lvl == 2:
            if open3:
                out.append('</ul></li>'); open3 = False
            elif len(out) > 1:
                out.append('</li>')
            out.append(f'<li><a href="#{hid}">{num + " " if num else ""}{html.escape(t)}</a>')
        else:
            if not open3:
                out.append('<ul>'); open3 = True
            out.append(f'<li><a href="#{hid}">{num} {html.escape(t)}</a></li>')
    out.append('</ul></li></ul>' if open3 else ('</li></ul>' if len(out) > 1 else '</ul>'))
    return ''.join(out)


def sidebar(cur, rel):
    s = [f'<a class="sb-home{" on" if cur is None else ""}" href="{rel}index.html">Welcome: how to use this book</a>']
    for p in TOC['parts']:
        s.append(f'<p class="sb-part">{html.escape(p["name"])}</p><ul>')
        for ch in p['chapters']:
            c = next(x for x in CHS if x['n'] == ch['n'])
            on = ' class="on"' if cur and cur['n'] == c['n'] else ''
            if c['ready']:
                s.append(f'<li{on}><a href="{rel}{c["href"]}"><span class="cn">{c["n"]}.</span> {html.escape(c["title"])}</a></li>')
            else:
                s.append(f'<li class="soon"><a href="{rel}lessons/{c["legacy"][0]}.html" title="Being rewritten; opens the older lesson"><span class="cn">{c["n"]}.</span> {html.escape(c["title"])} <em>soon</em></a></li>')
        s.append('</ul>')
    return ''.join(s)


ICON = {
 'bars': '<svg viewBox="0 0 448 512" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M0 96c0-17.7 14.3-32 32-32h384c17.7 0 32 14.3 32 32s-14.3 32-32 32H32C14.3 128 0 113.7 0 96zm0 160c0-17.7 14.3-32 32-32h384c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32zm448 160c0 17.7-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32h384c17.7 0 32 14.3 32 32z"/></svg>',
 'gh': '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/></svg>',
 'dl': '<svg viewBox="0 0 512 512" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M288 32c0-17.7-14.3-32-32-32s-32 14.3-32 32v242.7l-73.4-73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3l128 128c12.5 12.5 32.8 12.5 45.3 0l128-128c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L288 274.7V32zM64 352c-35.3 0-64 28.7-64 64v32c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64v-32c0-35.3-28.7-64-64-64H346.5l-45.3 45.3c-25 25-65.5 25-90.5 0L165.5 352H64zm368 56a24 24 0 1 1 0 48 24 24 0 1 1 0-48z"/></svg>',
 'full': '<svg viewBox="0 0 448 512" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M32 32C14.3 32 0 46.3 0 64v96c0 17.7 14.3 32 32 32s32-14.3 32-32V96h64c17.7 0 32-14.3 32-32s-14.3-32-32-32H32zm32 320c0-17.7-14.3-32-32-32S0 334.3 0 352v96c0 17.7 14.3 32 32 32h96c17.7 0 32-14.3 32-32s-14.3-32-32-32H64v-64zM320 32c-17.7 0-32 14.3-32 32s14.3 32 32 32h64v64c0 17.7 14.3 32 32 32s32-14.3 32-32V64c0-17.7-14.3-32-32-32h-96zm128 320c0-17.7-14.3-32-32-32s-32 14.3-32 32v64h-64c-17.7 0-32 14.3-32 32s14.3 32 32 32h96c17.7 0 32-14.3 32-32v-96z"/></svg>',
 'theme': '<svg viewBox="0 0 512 512" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M448 256c0-106-86-192-192-192v384c106 0 192-86 192-192zm64 0c0 141.4-114.6 256-256 256S0 397.4 0 256 114.6 0 256 0s256 114.6 256 256z"/></svg>',
 'search': '<svg viewBox="0 0 512 512" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M416 208c0 45.9-14.9 88.3-40 122.7l126.6 126.7c12.5 12.5 12.5 32.8 0 45.3s-32.8 12.5-45.3 0L330.7 376c-34.4 25.2-76.8 40-122.7 40C93.1 416 0 322.9 0 208S93.1 0 208 0s208 93.1 208 208zM208 352a144 144 0 1 0 0-288 144 144 0 1 0 0 288z"/></svg>',
 'list': '<svg viewBox="0 0 512 512" width="17" height="17" aria-hidden="true"><path fill="currentColor" d="M40 48C26.7 48 16 58.7 16 72v48c0 13.3 10.7 24 24 24h48c13.3 0 24-10.7 24-24V72c0-13.3-10.7-24-24-24H40zm152 16c-17.7 0-32 14.3-32 32s14.3 32 32 32h288c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32h288c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32h288c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zM16 232v48c0 13.3 10.7 24 24 24h48c13.3 0 24-10.7 24-24v-48c0-13.3-10.7-24-24-24H40c-13.3 0-24 10.7-24 24zm24 136c-13.3 0-24 10.7-24 24v48c0 13.3 10.7 24 24 24h48c13.3 0 24-10.7 24-24v-48c0-13.3-10.7-24-24-24H40z"/></svg>',
}
LOGO = '<svg viewBox="0 0 120 80" width="150" aria-hidden="true"><rect x="6" y="8" width="46" height="26" rx="8" fill="none" stroke="#459db9" stroke-width="4"/><path d="M16 34 L12 44 L26 34" fill="#459db9"/><rect x="40" y="40" width="46" height="26" rx="8" fill="none" stroke="#ee9040" stroke-width="4"/><path d="M76 66 L80 76 L66 66" fill="#ee9040"/><circle cx="98" cy="16" r="6" fill="#00854d"/><circle cx="108" cy="32" r="6" fill="#00854d"/><circle cx="96" cy="44" r="6" fill="#00854d"/><line x1="16" y1="21" x2="42" y2="21" stroke="#323232" stroke-width="3" stroke-linecap="round"/><line x1="50" y1="53" x2="76" y2="53" stroke="#323232" stroke-width="3" stroke-linecap="round"/></svg>'


def page(title, body, rel, cur=None, pagetoc='', prevnext=''):
    src = f'https://github.com/josezarate408/Qualitative_Knowledge-/blob/main/book/src/{cur["file"]}.Rmd' if cur else 'https://github.com/josezarate408/Qualitative_Knowledge-'
    dl = (f'<div class="dropdown"><button class="hb" id="dlbtn" aria-label="Download this page" aria-haspopup="true" aria-expanded="false" title="Download this page">{ICON["dl"]}</button>'
          f'<ul class="dd-menu" hidden><li><a href="https://raw.githubusercontent.com/josezarate408/Qualitative_Knowledge-/main/book/src/{cur["file"]}.Rmd" download><span class="ext">.Rmd</span> Download source file</a></li><li><button id="printbtn"><span class="ext">.pdf</span> Print to PDF</button></li></ul></div>') if cur else ''
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)} — {html.escape(TOC['title'])}</title>
<link rel="stylesheet" href="{rel}assets/katex/katex.min.css"><link rel="stylesheet" href="{rel}assets/book.css">
<script>try{{var t=localStorage.getItem('qk-theme');if(t)document.documentElement.dataset.theme=t;}}catch(e){{}}</script>
</head><body data-rel="{rel}"{f' data-ch="{cur["n"]}"' if cur else ''}>
<a class="skip" href="#main">Skip to main content</a>
<div class="bd-container">
<nav id="sidebar" class="bd-sidebar-primary" aria-label="Book contents">
<a class="navbar-brand" href="{rel}index.html">{LOGO}<span>{html.escape(TOC['title'])}</span></a>
<button class="sb-search" id="sbsearch"><span class="si">{ICON["search"]}</span><span>Search this book...</span><kbd>Ctrl</kbd><kbd>K</kbd></button>
<div class="bd-toc-item">{sidebar(cur, rel)}</div></nav>
<div class="bd-main">
<header class="bd-header-article"><button class="hb" id="navbtn" aria-label="Toggle primary sidebar" aria-expanded="true" title="Toggle primary sidebar">{ICON["bars"]}</button>
<div class="hb-right"><a class="hb" href="{src}" aria-label="Source repository" title="Source repository">{ICON["gh"]}</a>{dl}
<button class="hb" id="fullbtn" aria-label="Fullscreen mode" title="Fullscreen mode">{ICON["full"]}</button>
<button class="hb" id="themebtn" aria-label="Color mode" title="Light/Dark">{ICON["theme"]}</button>
<button class="hb" id="searchbtn" aria-label="Search" title="Search">{ICON["search"]}</button>
{f'<button class="hb" id="tocbtn" aria-label="On this page" aria-expanded="false" title="Contents">{ICON["list"]}</button>' if pagetoc else ''}</div></header>
<div class="bd-content"><main id="main" class="bd-article"><article class="page">{body}</article>{prevnext}
<footer class="bd-footer">By JZ<br>© Copyright 2026.</footer></main>
{f'<aside id="pagetoc" class="bd-sidebar-secondary" aria-label="On this page"><p class="pt-h">{ICON["list"]} Contents</p>{pagetoc}</aside>' if pagetoc else ''}
</div></div></div>
<div id="scrim" hidden></div>
<div id="searchpanel" role="dialog" aria-label="Search" hidden><div class="sp-box"><span class="si">{ICON["search"]}</span><input id="sq" type="search" placeholder="Search this book..." autocomplete="off"><button class="hb" id="spclose" aria-label="Close search">✕</button></div><div id="sres"></div></div>
<script src="{rel}assets/book.js" defer></script>
</body></html>
'''


def extras(c):
    """Quiz, memory checks and challenges: from book/src/<file>.extra.yml plus reused legacy items."""
    f = os.path.join(SRC, c['file'] + '.extra.yml')
    ex = yaml.safe_load(open(f)) if os.path.exists(f) else {}
    leg = {}
    want = set(re.findall(r'([0-9]+-[0-9]+-[a-z0-9-]+):', ' '.join(str(x) for x in (ex.get('quiz_from', []) + ex.get('practice_from', []) + ex.get('challenges_from', [])))))
    if want:
        js = "const fs=require('fs');const out={};for(const f of %s){let L;global.Lesson=x=>L=x;global.window={};global.document={};const s=fs.readFileSync('%s/legacy/'+f+'.html','utf8');eval(s.match(/<script>\\s*(Lesson\\([\\s\\S]*?\\);?)\\s*<\\/script>/)[1]);out[f]={quiz:(L.quiz||[]).filter(q=>q.q),practice:(L.practice||[]).filter(q=>q.q),ch:[]};}process.stdout.write(JSON.stringify(out));" % (json.dumps(sorted(want)), BOOK)
        leg = json.loads(subprocess.run(['node', '-e', js], capture_output=True, text=True, check=True).stdout)

    def pick(spec, key):
        out = []
        for s in spec or []:
            lid, idx = s.split(':')
            items = leg[lid][key]
            out += items if idx.strip() == 'all' else [items[int(i)] for i in idx.split(',')]
        return out
    quiz = pick(ex.get('quiz_from'), 'quiz') + pick(ex.get('practice_from'), 'practice') + (ex.get('quiz') or [])
    chs = pick(ex.get('challenges_from'), 'ch') + (ex.get('challenges') or [])
    for ch in chs:
        ch.pop('who', None); ch.pop('mood', None)
    return quiz, ex.get('recall') or [], chs, ex.get('terms') or []


def end_matter(c, quiz, recall, chs, terms):
    h = []
    if terms:
        h.append('<h2 id="key-terms" class="unnumbered">Key terms</h2><dl class="terms">' + ''.join(f'<div><dt>{t}</dt><dd>{d}</dd></div>' for t, d in terms) + '</dl>')
    if recall:
        h.append('<h2 id="memory-check" class="unnumbered">Memory check</h2><p>Answer each question in your head (or out loud) <b>before</b> you tap it. Pulling an idea out of memory is what makes it stick; rereading feels productive but works far less well.</p>'
                 + ''.join(f'<details class="recall"><summary>{q}</summary><div>{a}</div></details>' for q, a in recall))
    if quiz:
        h.append('<h2 id="quiz" class="unnumbered">Test yourself</h2><div class="quiz" id="quizbox"></div><script type="application/json" id="quiz-data">' + json.dumps(quiz).replace('</', '<\\/') + '</script>')
    if chs:
        h.append('<h2 id="code-it" class="unnumbered">Code it yourself</h2><p>Now write some R. Fill in every <code>___</code>, tap <b>Run and check</b>, and read what R prints. R runs right here in your browser (the first run takes 10 to 30 seconds to start). Stuck? Take a hint or look at a solution, then try the next one on your own.</p><div id="challenges"></div><script type="application/json" id="ch-data">' + json.dumps(chs).replace('</', '<\\/') + '</script>')
    return ''.join(h)


def h2_from(raw, tag):
    return re.sub(r'<h2 id="([^"]+)" class="unnumbered">(.*?)</h2>', lambda m: f'<h2 id="{m.group(1)}">{m.group(2)}<a class="hlink" href="#{m.group(1)}" aria-label="Link to this section">#</a></h2>', raw)


def build_chapter(c, search):
    md = knit(c)
    body, toc = postprocess(pandoc(md), c)
    quiz, recall, chs, terms = extras(c)
    em = end_matter(c, quiz, recall, chs, terms)
    for hid, t in re.findall(r'<h2 id="([^"]+)" class="unnumbered">(.*?)</h2>', em):
        toc.append((2, hid, '', t))
    em = h2_from(em, 'h2')
    ready = [x for x in CHS if x['ready']]
    i = ready.index(c)
    prv = ready[i - 1] if i else None
    nxt = ready[i + 1] if i + 1 < len(ready) else None
    pn = '<nav class="prev-next-area">' + (f'<a class="left-prev" href="../{prv["href"]}"><span class="chev">‹</span><span><small>previous</small>{prv["n"]}. {html.escape(prv["title"])}</span></a>' if prv else '<span></span>') + (f'<a class="right-next" href="../{nxt["href"]}"><span><small>next</small>{nxt["n"]}. {html.escape(nxt["title"])}</span><span class="chev">›</span></a>' if nxt else '<span></span>') + '</nav>'
    head = f'<h1>{c["n"]}. {html.escape(c["title"])}<a class="hlink" href="#" aria-label="Permalink to this heading">#</a></h1>'
    full = head + body + em
    open(os.path.join(OUT, c['file'] + '.html'), 'w').write(page(f'{c["n"]}. {c["title"]}', full, '../', c, toc_html(toc), pn))
    # search entries, one per numbered section
    parts = re.split(r'(<h[23] id="[^"]+">)', body)
    title, hid = c['title'], ''
    for k in range(1, len(parts), 2):
        hid = re.search(r'id="([^"]+)"', parts[k]).group(1)
        seg = parts[k + 1]
        ht = re.sub(r'<[^>]+>', '', seg.split('</h')[0]).replace('#', '').strip()
        tx = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', re.sub(r'<(span class="katex|pre).*?</(span|pre)>', ' ', seg, flags=re.S)))).strip()
        search.append({'t': ht, 'c': f'{c["n"]}. {title}', 'u': f'{c["href"]}#{hid}', 'x': tx[:1500]})
    print('built', c['file'], len(toc), 'sections')


def build_index():
    cards = []
    for p in TOC['parts']:
        rows = []
        for ch in p['chapters']:
            c = next(x for x in CHS if x['n'] == ch['n'])
            if c['ready']:
                rows.append(f'<li><a href="{c["href"]}"><span class="cn">{c["n"]}.</span> {html.escape(c["title"])}</a><span class="prog" data-ch="{c["n"]}"></span></li>')
            else:
                rows.append(f'<li class="soon"><a href="lessons/{c["legacy"][0]}.html"><span class="cn">{c["n"]}.</span> {html.escape(c["title"])} <em>being rewritten, opens the older lesson</em></a></li>')
        cards.append(f'<h3>{html.escape(p["name"])}</h3><ul class="toclist">{"".join(rows)}</ul>')
    body = f'''<h1>{html.escape(TOC['title'])}</h1><p class="lead">{html.escape(TOC['subtitle'])}</p>
<p>This book teaches you how to design, carry out, analyze and write up qualitative research, starting from first principles and going all the way to advanced questions of epistemology, methodology and representation. You don't need any prior research training. Every idea is explained in plain English first, then shown with a worked example from one running study, and then practiced. A few chapters also show how to organize coded qualitative data in R; the companion <a href="https://josezarate408.github.io/Learn_Statistics/">Learning Statistics</a> and <a href="https://josezarate408.github.io/Tool_Development-/">Learn Psychometrics by Doing</a> books work the same way.</p>
<h2 id="how-to-use">How to use this book</h2>
<ul class="howto"><li><b>Read a section, then work through its <span class="chip check">Worked example</span>.</b> Cover the steps and try the problem yourself first.</li>
<li><b>Look for the boxes.</b> <span class="chip plain">In plain English</span> boxes translate ideas into everyday words, <span class="chip mistake">Watch out</span> boxes flag common mistakes, and <span class="chip remember">Remember</span> boxes hold the one idea to keep.</li>
<li><b>Try the simulations.</b> Each chapter links to a simulation where you learn by doing: sorting, deciding, interviewing a simulated student, coding a transcript, building a coherent study.</li>
<li><b>Finish each chapter with the Memory check and Test yourself</b>, and, where there is one, <b>Code it yourself</b>.</li></ul>
<p>Throughout the book you'll design and carry out one study: <b>Puentes</b>, a (fictional) qualitative study of how first-generation Latinx 10th graders make sense of mental health and decide whether to seek help after a culturally responsive mental health literacy unit. See the <a href="case-study.html">case study</a> for the setting, participants and data. The exercises build a proposal in your <a href="notebook.html">research notebook</a>. Parts 1–4 follow the organization of Sharan Merriam's <i>Qualitative Research: A Guide to Design and Implementation</i>; Part 5 goes further into the whole research process and current trends in education.</p>
<h2 id="contents">Contents</h2>{''.join(cards)}'''
    open(os.path.join(ROOT, 'index.html'), 'w').write(page('Welcome', body, '', None))


if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    sp = os.path.join(ROOT, 'search.json')
    only = {a.replace('-', '.') for a in sys.argv[1:]}
    search = [e for e in (json.load(open(sp)) if os.path.exists(sp) else []) if only and e['c'].split(' ')[0].rstrip('.') not in only]
    for c in CHS:
        if c['ready'] and (not only or c['n'] in only):
            build_chapter(c, search)
    order = {c['n']: i for i, c in enumerate(CHS)}
    search.sort(key=lambda e: order.get(e['c'].split(' ')[0].rstrip('.'), 99))
    json.dump(search, open(sp, 'w'))
    build_index()
    print('index and search rebuilt;', len(search), 'search entries')
