/* Book-style shell: toolbar + table-of-contents sidebar, shared by every page. */
(function () {
  const TOC = [
    ['Part 1', 'Designing a qualitative study', '#0f8f7e', [['1.1', 'What is qualitative research?', '1-1-what-is-qualitative'], ['1.2', 'Types of qualitative research', '1-2-types'], ['1.3', 'Qualitative case study', '1-3-case-study'], ['1.4', 'Problem, purpose and theoretical framework', '1-4-problem-framework'], ['1.5', 'Purposeful sampling', '1-5-sampling']]],
    ['Part 2', 'Collecting qualitative data', '#e8643c', [['2.1', 'Interviews: structure and questions', '2-1-interview-questions'], ['2.2', 'Probes, the guide and the interview itself', '2-2-interview-guide'], ['2.3', 'Being a careful observer', '2-3-observation'], ['2.4', 'Mining documents and online data', '2-4-documents']]],
    ['Part 3', 'Analyzing qualitative data', '#7a5af0', [['3.1', 'Coding and category construction', '3-1-coding'], ['3.2', 'Becoming more theoretical; analysis by type', '3-2-theoretical'], ['3.3', 'Validity and reliability', '3-3-trustworthiness'], ['3.4', 'Ethics', '3-4-ethics']]],
    ['Part 4', 'Writing it up', '#2f6fe0', [['4.1', 'Writing the qualitative report', '4-1-writing'], ['4.2', 'Your methodology section', '4-2-methods-section']]],
    ['Part 5', 'Advanced: the research process in depth', '#c2185b', [['5.1', 'Epistemology and ontology', '5-1-epistemology'], ['5.2', 'Theoretical perspectives', '5-2-theoretical-perspectives'], ['5.3', 'Choosing a methodology: the landscape', '5-3-methodologies'], ['5.4', 'Grounded theory: three schools', '5-4-grounded-theory'], ['5.5', 'Phenomenology: descriptive, hermeneutic, IPA', '5-5-phenomenology'], ['5.6', 'Narrative, critical and participatory approaches', '5-6-narrative-critical'], ['5.7', 'Methods beyond the interview', '5-7-methods'], ['5.8', 'Analysis in depth: reflexive TA and beyond', '5-8-thematic-analysis'], ['5.9', 'Reflexivity in depth', '5-9-reflexivity'], ['5.10', 'Representation: writing and arts-based inquiry', '5-10-representation'], ['5.11', 'Qualitative work in mixed methods', '5-11-mixed-methods'], ['5.12', 'Current trends in qualitative research in education', '5-12-trends-education'], ['5.13', 'Putting it all together: a coherent study', '5-13-comps-defense']]]];
  window.TOC = TOC;

  const css = `
.tb{position:sticky;top:0;z-index:30;height:54px;display:flex;align-items:center;gap:2px;padding:0 6px;background:var(--bg);border-bottom:1px solid var(--line)}
.tb button,.tb a.tbb{width:44px;height:44px;min-height:44px;padding:0;border:0;background:none;display:grid;place-items:center;color:var(--mute);border-radius:10px;cursor:pointer;flex:none;text-decoration:none}
.tb button:hover,.tb a.tbb:hover{background:var(--soft);color:var(--ink)}
.tb svg{width:21px;height:21px}
.tb .tb-a{font:600 19px Newsreader,Georgia,serif}
.tb-title{flex:1;font-weight:600;font-size:14px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 6px;color:var(--ink)}
.tb a.off{opacity:.3;pointer-events:none}
.toc{position:fixed;top:54px;left:0;bottom:0;width:min(310px,86vw);overflow-y:auto;background:var(--soft);border-right:1px solid var(--line);transform:translateX(-102%);transition:transform .25s ease;z-index:29;padding:10px 0 60px;font-size:14px}
body.toc-open .toc{transform:none}
.scrim{position:fixed;inset:54px 0 0 0;background:rgba(0,0,0,.35);z-index:28;display:none}
@media(max-width:999px){body.toc-open .scrim{display:block}}
@media(min-width:1000px){body.toc-open{padding-left:310px}body{transition:padding-left .25s ease}.toc{top:0;z-index:31;padding-top:16px}}
.toc a{display:flex;gap:8px;align-items:baseline;padding:7px 16px 7px 18px;color:var(--ink);text-decoration:none;line-height:1.35;border-left:3px solid transparent}
.toc a:hover{background:color-mix(in srgb,var(--c,#888) 10%,transparent)}
.toc a.cur{border-left-color:var(--c);font-weight:600;background:color-mix(in srgb,var(--c) 12%,transparent)}
.toc a .n{flex:none;color:var(--mute);font-variant-numeric:tabular-nums;min-width:2.1em}
.toc a .ok{margin-left:auto;color:var(--c);font-weight:700;padding-left:6px}
.toc .lvl{padding:16px 18px 6px;font-weight:700;font-size:12px;letter-spacing:.02em;color:var(--c);display:flex;gap:8px;align-items:center}
.toc .lvl i{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}
.toc .sub a{padding:4px 16px 4px 58px;font-size:13px;color:var(--mute)}
.toc .top a{font-weight:600}
.toc hr{border:0;border-top:1px solid var(--line);margin:8px 0}
.toc input{margin:6px 14px 4px;width:calc(100% - 28px);min-height:42px;border-radius:10px;border:1.5px solid var(--line);background:var(--bg);color:var(--ink);font:16px Inter,sans-serif;padding:0 12px}
.pn{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;max-width:780px;margin:0 auto;padding:10px 18px 60px}
.pn a{display:block;padding:14px 16px;border:1px solid var(--line);border-radius:14px;text-decoration:none;color:var(--ink);font-size:15px;line-height:1.35}
.pn a small{display:block;color:var(--mute);font-size:12px;margin-bottom:2px}
.pn a.nx{text-align:right;grid-column:2}
body{font-size:var(--fs,16px)}`;

  const ico = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>'
  };
  const get = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const done = id => { const s = get('qk-lesson-' + id); return !!(s && s.ans && s.lab && s.pick !== null && s.ans.every(a => a !== null)); };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  window.Shell = function (o) {
    const P = o.prefix || '', cur = o.current;
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    try { const fs = localStorage.getItem('qk-fs'); if (fs) document.documentElement.style.setProperty('--fs', fs + 'px'); } catch (e) { }
    const flat = []; TOC.forEach(l => l[3].forEach(m => flat.push(m)));
    const i = flat.findIndex(m => m[0] === cur), prev = i > 0 ? flat[i - 1] : null, next = i >= 0 && i < flat.length - 1 ? flat[i + 1] : (cur === 'home' ? flat[0] : null);
    const href = m => P + 'lessons/' + m[2] + '.html';
    const tb = document.createElement('div'); tb.className = 'tb';
    tb.innerHTML = `<button id="tb-menu" aria-label="Table of contents" aria-expanded="false" aria-controls="toc">${ico.menu}</button><button id="tb-search" aria-label="Search chapters">${ico.search}</button><button id="tb-font" aria-label="Change text size"><span class="tb-a">A</span></button><span class="tb-title">${esc(o.title || 'Learn qualitative research by doing')}</span><a class="tbb ${prev ? '' : 'off'}" href="${prev ? href(prev) : '#'}" aria-label="Previous chapter">${ico.prev}</a><a class="tbb ${next ? '' : 'off'}" href="${next ? href(next) : '#'}" aria-label="Next chapter">${ico.next}</a>`;
    const nav = document.createElement('nav'); nav.className = 'toc'; nav.id = 'toc'; nav.setAttribute('aria-label', 'Table of contents');
    nav.innerHTML = `<input id="toc-q" type="search" placeholder="Search chapters" aria-label="Search chapters" hidden>
<div class="top" style="--c:#15171c"><a href="${P}index.html" class="${cur === 'home' ? 'cur' : ''}">Learn qualitative research by doing</a><a href="${P}case-study.html" class="${cur === 'case' ? 'cur' : ''}">The Puentes case study</a><a href="${P}notebook.html" class="${cur === 'notebook' ? 'cur' : ''}">My research notebook</a></div><hr>
${TOC.map(([lv, name, c, ms]) => `<div class="grp" style="--c:${c}"><div class="lvl"><i></i>${lv.toUpperCase()} · ${esc(name.toUpperCase())}</div>${ms.map(m => `<a href="${href(m)}" class="les ${m[0] === cur ? 'cur' : ''}" data-s="${esc((m[0] + ' ' + m[1]).toLowerCase())}"><span class="n">${m[0]}</span><span>${esc(m[1])}</span>${done(m[0]) ? '<span class="ok" aria-label="complete">✓</span>' : ''}</a>${m[0] === cur && o.sections ? `<div class="sub">${o.sections.map(([id, t]) => `<a href="#${id}">${t}</a>`).join('')}</div>` : ''}`).join('')}</div>`).join('')}`;
    const scrim = document.createElement('div'); scrim.className = 'scrim';
    document.body.prepend(scrim); document.body.prepend(nav); document.body.prepend(tb);
    if (o.pager !== false && i >= 0) { const pn = document.createElement('nav'); pn.className = 'pn'; pn.setAttribute('aria-label', 'Previous and next lesson'); pn.innerHTML = (prev ? `<a href="${href(prev)}"><small>← Previous</small>${prev[0]} ${esc(prev[1])}</a>` : '<span></span>') + (next ? `<a class="nx" href="${href(next)}"><small>Next →</small>${next[0]} ${esc(next[1])}</a>` : ''); document.body.appendChild(pn); }
    const btn = tb.querySelector('#tb-menu');
    const setOpen = v => { document.body.classList.toggle('toc-open', v); btn.setAttribute('aria-expanded', v); try { localStorage.setItem('qk-toc', v ? '1' : '0'); } catch (e) { } };
    let pref = null; try { pref = localStorage.getItem('qk-toc'); } catch (e) { }
    if (innerWidth >= 1000 && pref !== '0') setOpen(true);
    btn.addEventListener('click', () => setOpen(!document.body.classList.contains('toc-open')));
    scrim.addEventListener('click', () => setOpen(false));
    nav.addEventListener('click', e => { if (e.target.closest('a') && innerWidth < 1000) setOpen(false); });
    const q = nav.querySelector('#toc-q');
    tb.querySelector('#tb-search').addEventListener('click', () => { setOpen(true); q.hidden = false; q.focus(); });
    q.addEventListener('input', () => { const t = q.value.trim().toLowerCase(); nav.querySelectorAll('.grp').forEach(g => { let any = false; g.querySelectorAll('a.les').forEach(a => { const m = !t || a.dataset.s.includes(t); a.style.display = m ? '' : 'none'; any = any || m; }); g.style.display = any ? '' : 'none'; }); });
    const sizes = [15, 16, 18, 20];
    tb.querySelector('#tb-font').addEventListener('click', () => { let c = 16; try { c = +(localStorage.getItem('qk-fs') || 16); } catch (e) { } const n = sizes[(sizes.indexOf(c) + 1) % sizes.length]; document.documentElement.style.setProperty('--fs', n + 'px'); try { localStorage.setItem('qk-fs', n); } catch (e) { } });
    const c = nav.querySelector('a.cur'); if (c) c.scrollIntoView({ block: 'center' });
    addEventListener('keydown', e => { if (e.key === 'Escape' && innerWidth < 1000) setOpen(false); });
  };
})();
