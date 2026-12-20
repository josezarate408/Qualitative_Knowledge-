/* Qualitative lesson engine: same loop as the statistics site.
   Predict → experiment → the idea → do it on the Puentes study → practice → check yourself → defend → explain it back.
   Storage keys all start with "qk-" so they never collide with the statistics site on the same domain. */
(function () {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const get = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } };
  const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  // Shared notebook store (fields typed in "Do it" sections)
  const NB = {
    fields: () => get('qk-fields', {}),
    meta: () => get('qk-meta', {}),
    set(key, val, label, lesson) { const f = NB.fields(); f[key] = val; put('qk-fields', f); const m = NB.meta(); m[key] = { label, lesson }; put('qk-meta', m); },
    val: k => (NB.fields()[k] || '')
  };
  window.QK = { NB, esc, get, put };

  const extraCss = `
.sort-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,220px);gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}
.sort-row .why{grid-column:1/-1;font-size:14.5px;display:none;padding:8px 12px;border-radius:10px}
.sort-row.r .why,.sort-row.w .why{display:block}
.sort-row.r .why{background:color-mix(in srgb,var(--g) 12%,transparent)}.sort-row.w .why{background:color-mix(in srgb,var(--bad) 10%,transparent)}
.sort-row.r select{border-color:var(--g)}.sort-row.w select{border-color:var(--bad)}
@media(max-width:600px){.sort-row{grid-template-columns:minmax(0,1fr)}}
.scen{border-top:1px dashed var(--line);padding-top:12px;margin-top:12px}
.fld label{display:block;font-weight:600;font-size:15px;margin:14px 0 4px}
.fld .hint{font-size:14px;color:var(--mute);margin:0 0 6px}
.fld textarea,.fld input,.fld select{width:100%;font:16px/1.5 Inter,sans-serif;border:1.5px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--bg);color:var(--ink)}
.fld textarea{min-height:100px;resize:vertical}
.saved{font-size:12px;color:var(--g);margin-left:8px;opacity:0;transition:opacity .3s;font-weight:500}.saved.on{opacity:1}
.preview{background:var(--bg);border:1.5px dashed var(--line);border-radius:12px;padding:14px 16px;margin-top:12px;font:17px/1.6 Newsreader,Georgia,serif}
.miss{color:var(--bad);font-family:Inter,sans-serif;font-size:13px}
.model{margin-top:8px}
table.cmp{width:100%;border-collapse:collapse;font-size:15px;margin:0 0 1rem}
table.cmp th,table.cmp td{border-bottom:1px solid var(--line);padding:9px 8px;text-align:left;vertical-align:top}
table.cmp th{font-size:13px;color:var(--mute);font-weight:600}
@media(max-width:600px){table.cmp{display:block;overflow-x:auto}}
.terms{margin:0 0 1rem}
.quote{border-left:4px solid var(--lv);padding:6px 0 6px 14px;font:17px/1.55 Newsreader,Georgia,serif;margin:0 0 1rem}
.lab-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:14px}
@media(min-width:760px){.lab-grid{grid-template-columns:minmax(0,1.35fr) minmax(0,1fr)}}
.tx{max-height:480px;overflow:auto;border:1px solid var(--line);border-radius:12px;padding:6px 8px;background:var(--bg)}
.seg{padding:9px 10px;border-radius:10px;margin:4px 0;cursor:pointer;border:1.5px solid transparent;font:16px/1.5 Newsreader,Georgia,serif}
.seg:hover{border-color:var(--line)}.seg.sel{border-color:var(--lv);background:color-mix(in srgb,var(--lv) 10%,transparent)}
.seg .who{font:600 12px Inter,sans-serif;color:var(--mute);margin-right:6px}
.chip{display:inline-flex;align-items:center;font:500 12.5px Inter,sans-serif;background:color-mix(in srgb,var(--lv) 15%,var(--bg));border-radius:999px;padding:3px 10px;margin:5px 5px 0 0}
.chip .x{margin-left:6px;opacity:.6;cursor:pointer}
.cb{border:1px solid var(--line);border-radius:12px;padding:12px;background:var(--bg);max-height:560px;overflow:auto;font-size:14.5px}
.cat{border:1px solid var(--line);border-radius:12px;padding:10px;margin:10px 0;background:var(--soft)}
.cat h4{margin:0 0 4px;font-size:15px;display:flex;justify-content:space-between;gap:8px}
.pill{display:inline-flex;align-items:center;gap:4px;font-size:13px;background:var(--bg);border:1px solid var(--line);border-radius:999px;padding:2px 4px 2px 10px;margin:4px 4px 0 0}
.pill select{min-height:28px;max-width:96px;font-size:12px;border:0;padding:0 2px;background:transparent}
.cb input[type=text],.codeIn{width:100%;font:15px Inter,sans-serif;border:1.5px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg);color:var(--ink);min-height:42px}
.cat textarea{width:100%;min-height:56px;font:14px Inter,sans-serif;border:1px solid var(--line);border-radius:8px;padding:6px 8px;background:var(--bg);color:var(--ink);margin-top:6px}
.book section h2 .secno{color:var(--lv);font-variant-numeric:tabular-nums;margin-right:4px}
.lvtag{display:inline-block;font:600 11.5px Inter,sans-serif;letter-spacing:.05em;text-transform:uppercase;border-radius:999px;padding:3px 10px;margin:0 0 6px}
.lv-basic{background:color-mix(in srgb,#0f8f7e 14%,transparent);color:#0b6f62}.lv-core{background:color-mix(in srgb,var(--lv) 14%,transparent);color:var(--lv)}.lv-advanced{background:color-mix(in srgb,#c2185b 13%,transparent);color:#a3144d}
figure.sim{margin:18px 0;border:1.5px solid color-mix(in srgb,var(--lv) 40%,var(--line));border-radius:16px;padding:16px 18px;background:var(--bg)}
figure.sim figcaption{font:600 13px Inter,sans-serif;color:var(--lv);text-transform:uppercase;letter-spacing:.04em;margin-bottom:8px}
.exercise{border-left:4px solid var(--lv);background:var(--soft);border-radius:0 14px 14px 0;padding:14px 16px;margin:14px 0}
.exk{font:600 12.5px Inter,sans-serif;text-transform:uppercase;letter-spacing:.05em;color:var(--lv);margin:0 0 6px}
.goalbox{border:1px solid var(--line);border-radius:16px;padding:14px 18px;margin:0 0 8px;background:var(--soft)}
.goalbox ul{margin:4px 0 0;padding-left:1.2em}
.sumlist li{margin:6px 0}
dl.gloss{display:grid;grid-template-columns:minmax(0,11em) minmax(0,1fr);gap:8px 16px}dl.gloss dt{font-weight:600}dl.gloss dd{margin:0}
@media(max-width:600px){dl.gloss{grid-template-columns:minmax(0,1fr)}dl.gloss dd{margin-bottom:8px}}
.book p,.book li{font-size:17px;line-height:1.7}
.dlg{border:1px solid var(--line);border-radius:12px;padding:10px 12px;max-height:340px;overflow:auto;background:var(--soft);margin:8px 0}
.dlg .r{margin:6px 0}.dlg .r b{font:600 12px Inter,sans-serif;color:var(--mute);margin-right:6px}
.meter{height:10px;border-radius:6px;background:var(--line);overflow:hidden;margin:4px 0 10px}.meter i{display:block;height:100%;background:var(--lv);transition:width .4s}
.satsvg{width:100%;height:auto;display:block;margin:8px 0}
.alrow{display:grid;grid-template-columns:minmax(0,11em) minmax(0,1fr);gap:8px;align-items:center;margin:6px 0}
.alrow select{width:100%;font:15px Inter,sans-serif;border:1.5px solid var(--line);border-radius:10px;padding:7px 9px;background:var(--bg);color:var(--ink)}
.alout li{margin:6px 0}.alout .ok{color:var(--g)}.alout .bad{color:var(--bad)}
@media(max-width:600px){.alrow{grid-template-columns:minmax(0,1fr)}}
.pos{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0 12px}
.posc{background:var(--soft);border-radius:14px;padding:12px 14px;border-left:4px solid var(--lv)}
.posc p{margin:4px 0 0;font-size:15px}
ul.refs{padding-left:0;list-style:none}ul.refs li{padding-left:2em;text-indent:-2em;margin:0 0 8px;font-size:15px}
.tag{display:inline-block;font-size:12.5px;background:var(--bg);border-radius:8px;padding:2px 8px;margin:2px 4px 2px 0;border:1px solid var(--line)}
.stance{background:var(--bg);border-radius:12px;padding:12px 14px;margin-top:8px}
.ticks{display:flex;justify-content:space-between;font-size:12px;color:var(--mute);gap:6px}
`;

  const LV = ['#0f8f7e', '#e8643c', '#7a5af0', '#2f6fe0', '#c2185b'];
  const LN = ['Designing a qualitative study', 'Collecting qualitative data', 'Analyzing qualitative data', 'Writing it up', 'Advanced: the research process in depth'];

  window.Lesson = function (L) {
    const key = 'qk-lesson-' + L.id;
    let st = { pick: null, lab: false, ans: L.quiz.map(() => null), labState: {}, extra: {}, streak: 0, solved: 0 };
    const s0 = get(key, null); if (s0 && s0.ans && s0.ans.length === L.quiz.length) st = Object.assign(st, s0);
    st.extra = st.extra || {};
    const save = () => put(key, st);
    document.title = L.title + ' · Qualitative research by doing';
    const style = document.createElement('style'); style.textContent = extraCss; document.head.appendChild(style);
    document.documentElement.style.setProperty('--lv', LV[L.level] || LV[0]);
    try { put('qk-last', { id: L.id, title: L.title, href: location.pathname.split('/').pop() }); const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, days = get('qk-days', []); if (!days.includes(k)) { days.push(k); put('qk-days', days.slice(-400)); } } catch (e) { }

    // ---------- assemble the chapter: sections in reading order ----------
    const D = L.doit;
    let seq = (L.book || []).slice();
    if (!seq.some(x => x.idea)) seq.splice(Math.min(1, seq.length), 0, { idea: true });
    if (!seq.some(x => x.sim === 'main')) { const i = seq.findIndex(x => x.idea); seq.splice(i, 0, { h: L.simTitle || 'Try it first', level: 'basic', html: '', sim: 'main' }); }
    (L.seminar && L.seminar.debates || []).forEach(d => seq.push({ h: d.title, level: 'advanced', html: (d.text ? `<p>${d.text}</p>` : '') + (d.positions || []).map(([w, t]) => `<p><b>${w}.</b> ${t}</p>`).join('') + (d.take ? `<p>${d.take}</p>` : '') }));
    { const di = seq.findIndex(x => x.doit); if (di >= 0) seq.push(seq.splice(di, 1)[0]); else if (D) seq.push({ h: D.title, level: 'core', html: '', doit: true }); }
    const tags = { basic: 'Foundations', core: 'Core', advanced: 'Going further' };
    let simN = 0;
    const secHtml = (x, n) => {
      const id = 'sec-' + n;
      const head = `<h2><span class="secno">${L.id}.${n}</span> ${x.idea ? L.ideaTitle : x.h}</h2>`;
      const tag = `<p class="lvtag lv-${x.idea ? 'core' : (x.level || 'core')}">${tags[x.idea ? 'core' : (x.level || 'core')]}</p>`;
      let body = x.idea ? L.idea : (x.html || '');
      if (x.sim === 'main') { simN++; body += `<figure class="sim" id="mainsim"><figcaption>Simulation ${L.id}.${String.fromCharCode(96 + simN)} · ${esc(L.lab.title || x.simTitle || 'Learn by doing')}</figcaption>
<p style="font-weight:500;margin:0 0 4px">Before you start, predict: ${L.predict.q}</p>
<div class="choices" id="pred">${L.predict.options.map((o, i) => `<button data-i="${i}" aria-pressed="false">${o}</button>`).join('')}</div>
<div class="lab locked" id="lab" aria-hidden="true"></div>
<p class="fb" id="fb" aria-live="polite" aria-atomic="true">Make your prediction to unlock the simulation.</p></figure>`; }
      else if (x.sim) { simN++; body += `<figure class="sim"><figcaption>Simulation ${L.id}.${String.fromCharCode(96 + simN)} · ${esc(x.sim.title || '')}</figcaption><div class="xsim" data-n="${n}"></div><p class="fb xfb" style="display:none"></p></figure>`; }
      if (x.doit) body += `<div class="exercise"><p class="exk">Exercise ${L.id} · Apply it to the Puentes study (or your own)</p>${D.intro || ''}<div id="doit"></div></div>`;
      if (x.after) body += x.after;
      return `<section id="${id}">${tag}${head}${body}</section>`;
    };
    const R = L.seminar && L.seminar.readings;
    document.body.insertAdjacentHTML('afterbegin', `
<header class="lhead"><div class="prog"><i id="progbar"></i></div><div class="bar"><span>Chapter ${L.id}</span><span id="pct">0% complete</span></div></header>
<div class="band" id="top"><div class="band-in"><p class="kicker">Part ${L.level + 1} · ${LN[L.level] || ''}</p><h1><span style="opacity:.8">${L.id}</span> ${esc(L.title)}</h1><p class="topic">${L.question}</p></div></div>
<main class="book">
${L.goals ? `<div class="goalbox"><p class="exk">In this chapter you will</p><ul>${L.goals.map(g => `<li>${g}</li>`).join('')}</ul><p class="small mute" style="margin:6px 0 0">Sections are marked <span class="lvtag lv-basic">Foundations</span> <span class="lvtag lv-core">Core</span> <span class="lvtag lv-advanced">Going further</span> so you can move from first principles to advanced understanding.</p></div>` : ''}
<section id="opening"><p class="lvtag lv-basic">Opening case</p>${L.intro}<p class="small mute">People, quotes and documents in this book are invented for teaching.</p></section>
${seq.map((x, i) => secHtml(x, i + 1)).join('\n')}
${L.summary ? `<section id="summary"><h2>Chapter summary</h2><ul class="sumlist">${L.summary.map(t => `<li>${t}</li>`).join('')}</ul></section>` : ''}
${L.terms ? `<section id="terms"><h2>Key terms</h2><dl class="gloss">${L.terms.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('')}</dl></section>` : ''}
${L.practice ? `<section id="practice"><h2>Practice simulation</h2><p>Each round draws a new scenario. Decide, then read why. Aim for a streak of five.</p>
<div class="card"><div id="pq"></div><div class="btns"><button id="pnext">Next scenario</button></div>
<div class="stats"><div class="stat"><span>Current streak</span><b id="pstreak">0</b></div><div class="stat"><span>Solved</span><b id="psolved">0</b></div></div></div></section>` : ''}
<section id="quiz-sec"><h2>Review questions</h2><div id="qs"></div>
<p id="score" class="fb" aria-live="polite" aria-atomic="true"></p></section>
${L.defend ? `<section id="defend"><h2>Questions to think with</h2><p>Answer each in your own words first, then compare with a sample answer.</p>${L.defend.map((d, i) => `<div class="q"><p>${i + 1}. ${d.q}</p><details class="exp"><summary>Show a sample answer</summary><div class="why" style="margin:0 0 8px">${d.a}</div></details></div>`).join('')}</section>` : ''}
<section id="explain-sec"><h2>Write to learn</h2>
<p>Explain the main idea of this chapter in your own words, as if teaching a classmate. Then, if you like, copy it with a feedback prompt into a Claude chat.</p>
<label for="explain" class="small mute">Your explanation (saved in this browser)</label>
<textarea id="explain" style="width:100%;min-height:140px;font:16px/1.5 Inter,sans-serif;border:1.5px solid var(--line);border-radius:12px;padding:12px;background:var(--bg);color:var(--ink)"></textarea>
<div class="btns"><button id="copyex">Copy with feedback prompt</button></div>
<p class="small mute" id="exmsg" aria-live="polite"></p></section>
<section id="reading"><h2>Further reading</h2><p>${L.read}</p>${R ? `<ul class="refs">${R.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
${L.next ? `<p>Next chapter: <a href="${L.next[1]}">${L.next[0]}</a></p>` : ''}
<p><a href="../notebook.html">Open your research notebook →</a></p>
<button id="restart">Reset this chapter</button></section>
</main>`);

    const secs = [['top', 'Opening case']].concat(seq.map((x, i) => ['sec-' + (i + 1), `${L.id}.${i + 1} ${x.idea ? L.ideaTitle : x.h}`]), L.summary ? [['summary', 'Summary']] : [], L.terms ? [['terms', 'Key terms']] : [], L.practice ? [['practice', 'Practice simulation']] : [], [['quiz-sec', 'Review questions']], L.defend ? [['defend', 'Questions to think with']] : [], [['explain-sec', 'Write to learn']], [['reading', 'Further reading']]);
    const sh = document.createElement('script'); sh.src = '../assets/shell.js'; sh.onload = () => window.Shell({ prefix: '../', current: L.id, title: `${L.id} ${L.title}`, sections: secs }); document.head.appendChild(sh);
    const $ = id => document.getElementById(id), lab = $('lab'), fb = $('fb');
    const prog = () => { const tot = 2 + L.quiz.length, done = (st.pick !== null) + st.lab + st.ans.filter(a => a !== null).length, p = Math.round(done / tot * 100); $('pct').textContent = p + '% complete'; $('progbar').style.width = p + '%'; if (p === 100) celebrate(); };
    let celebrated = st.pick !== null && st.lab && st.ans.every(a => a !== null);
    function celebrate() {
      if (celebrated) return; celebrated = true;
      const box = document.createElement('div'); box.className = 'done-banner'; box.setAttribute('role', 'status');
      box.innerHTML = `Chapter ${L.id} complete.${L.next ? ` <a href="${L.next[1]}">Next: ${L.next[0]} →</a>` : ''}`;
      $('score').after(box);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cols = ['#0f8f7e', '#e8643c', '#7a5af0', '#2f6fe0', '#f4a261'];
      for (let i = 0; i < 70; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDelay = Math.random() * 0.6 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 3200); }
    }
    const labDone = () => { if (!st.lab) { st.lab = true; save(); prog(); fb.innerHTML = `<b>Simulation complete.</b> ${L.predict.reveal}`; } };

    // ---------- predict + main simulation ----------
    let labBuilt = false;
    const unlock = () => {
      lab.classList.remove('locked'); lab.removeAttribute('aria-hidden');
      if (!labBuilt) { labBuilt = true; LABS[L.lab.type](lab, L.lab, st.labState, labDone, save); }
      const right = st.pick === L.predict.answer;
      fb.innerHTML = st.lab ? `<b>Simulation complete.</b> ${L.predict.reveal}` : `${right ? 'Good instinct.' : 'Hold that thought.'} ${L.predict.go}`;
    };
    $('pred').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      st.pick = +b.dataset.i; save(); prog();
      $('pred').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); unlock();
    }));
    if (st.pick !== null) { $('pred').querySelector(`[data-i="${st.pick}"]`).setAttribute('aria-pressed', 'true'); unlock(); }

    // ---------- additional simulations inside sections ----------
    document.querySelectorAll('.xsim').forEach(el => {
      const n = +el.dataset.n, x = seq[n - 1], c = x.sim, k = 'x' + n;
      st.extra[k] = st.extra[k] || {};
      const out = el.parentNode.querySelector('.xfb');
      LABS[c.type](el, c, st.extra[k], () => { if (c.done) { out.style.display = 'block'; out.innerHTML = c.done; } }, save);
    });

    // ---------- exercise ----------
    if (D) buildDoit($('doit'), D, L.id);

    // ---------- practice ----------
    if (L.practice) {
      let order = shuffle(L.practice.map((_, i) => i)), pos = 0;
      const show = () => {
        const p = L.practice[order[pos % order.length]]; pos++;
        const box = $('pq'); box.innerHTML = `<div class="q"><p>${p.q}</p><div class="opts">${p.o.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><div class="why" aria-live="polite"></div></div>`;
        let answered = false;
        box.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
          if (answered) return; answered = true; const i = +b.dataset.i, ok = i === p.a;
          b.classList.add(ok ? 'right' : 'wrong'); if (!ok) box.querySelector(`[data-i="${p.a}"]`).classList.add('right');
          box.querySelector('.why').innerHTML = (ok ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + p.w;
          st.streak = ok ? st.streak + 1 : 0; if (ok) st.solved++; save(); $('pstreak').textContent = st.streak; $('psolved').textContent = st.solved;
        });
      };
      $('pstreak').textContent = st.streak; $('psolved').textContent = st.solved;
      $('pnext').onclick = show; show();
    }

    // ---------- review questions ----------
    const qs = $('qs');
    L.quiz.forEach((q, qi) => {
      const d = document.createElement('div'); d.className = 'q';
      d.innerHTML = `<p>${qi + 1}. ${q.q}</p><div class="opts">${q.o.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><div class="why" aria-live="polite"></div>`;
      const paint = i => { d.querySelectorAll('button').forEach(b => b.classList.remove('right', 'wrong')); const b = d.querySelector(`[data-i="${i}"]`); b.classList.add(i === q.a ? 'right' : 'wrong'); d.querySelector('.why').innerHTML = (i === q.a ? '<b>Correct.</b> ' : '<b>Not quite.</b> ') + q.w; };
      d.querySelectorAll('button').forEach(b => b.onclick = () => { const i = +b.dataset.i; st.ans[qi] = i; save(); paint(i); score(); prog(); });
      if (st.ans[qi] !== null) paint(st.ans[qi]);
      qs.appendChild(d);
    });
    const score = () => { const n = st.ans.filter(a => a !== null).length, r = st.ans.filter((a, i) => a === L.quiz[i].a).length; $('score').textContent = n ? `${r} of ${L.quiz.length} correct${n < L.quiz.length ? ` (${n} answered)` : ''}.` : ''; };
    score();

    // ---------- write to learn ----------
    const ex = $('explain'), exKey = 'explain-' + L.id;
    ex.value = NB.val(exKey);
    ex.oninput = () => NB.set(exKey, ex.value, `Write to learn: ${L.title}`, L.id);
    $('copyex').onclick = () => {
      const txt = `I'm learning qualitative research. Here is my explanation of "${L.title}". Please critique it like a patient methods teacher: what is accurate, what is missing or confused, and one question that would test whether I really understand it. Don't rewrite it for me.\n\n${ex.value}`;
      navigator.clipboard.writeText(txt).then(() => $('exmsg').textContent = 'Copied. Paste it into a Claude chat.', () => $('exmsg').textContent = 'Copy failed. Select the text and copy it manually.');
    };
    $('restart').onclick = () => { if (confirm('Reset your predictions, simulations and review answers for this chapter? Your notebook entries stay.')) { localStorage.removeItem(key); location.reload(); } };
    prog();
  };

  // ---------- Do it: auto-saved fields + live preview ----------
  function fill(tpl) {
    const f = NB.fields();
    return tpl.replace(/\{\{(\w+)\}\}/g, (_, k) => { const v = (f[k] || '').trim(); return v ? esc(v).replace(/\n/g, '<br>') : `<span class="miss">[${k}]</span>`; });
  }
  function buildDoit(el, D, lessonId) {
    D.fields.forEach(f => {
      const w = document.createElement('div'); w.className = 'fld';
      const id = 'f-' + f.key;
      let input;
      if (f.options) input = `<select id="${id}"><option value="">— choose —</option>${f.options.map(o => `<option>${esc(o)}</option>`).join('')}</select>`;
      else if (f.short) input = `<input type="text" id="${id}" placeholder="${esc(f.placeholder || '')}">`;
      else input = `<textarea id="${id}" placeholder="${esc(f.placeholder || '')}" style="${f.rows ? `min-height:${f.rows * 27}px` : ''}"></textarea>`;
      w.innerHTML = `<label for="${id}">${f.label}<span class="saved" id="s-${f.key}">saved</span></label>${f.hint ? `<p class="hint">${f.hint}</p>` : ''}${input}`;
      el.appendChild(w);
      const inp = w.querySelector('#' + id); inp.value = NB.val(f.key);
      let t; const on = () => { NB.set(f.key, inp.value, f.label.replace(/<[^>]+>/g, ''), lessonId); const s = document.getElementById('s-' + f.key); s.classList.add('on'); clearTimeout(t); t = setTimeout(() => s.classList.remove('on'), 900); upd(); };
      inp.addEventListener('input', on); inp.addEventListener('change', on);
    });
    let prev;
    if (D.template) { const l = document.createElement('p'); l.className = 'small mute'; l.style.margin = '14px 0 0'; l.textContent = D.previewLabel || 'Live preview (this goes in your notebook)'; el.appendChild(l); prev = document.createElement('div'); prev.className = 'preview'; el.appendChild(prev); }
    if (D.model) { const d = document.createElement('details'); d.className = 'exp model'; d.innerHTML = `<summary>${D.modelLabel || 'Compare with a worked example'}</summary><div class="why">${D.model}</div>`; el.appendChild(d); }
    if (D.task) { const p = document.createElement('p'); p.className = 'task'; p.style.marginTop = '14px'; p.innerHTML = `<b>Your turn:</b> ${D.task}`; el.appendChild(p); }
    function upd() { if (prev) prev.innerHTML = fill(D.template); }
    upd();
  }

  // ---------- lab types ----------
  const LABS = {};
  LABS.sort = (el, c, S, done, save) => {
    el.innerHTML = (c.intro ? `<p style="margin:14px 0 4px">${c.intro}</p>` : '') + c.items.map((it, i) => `<div class="sort-row"><div>${it.t}</div><select aria-label="Category for item ${i + 1}"><option value="">— choose —</option>${c.buckets.map(b => `<option>${esc(b)}</option>`).join('')}</select><div class="why"></div></div>`).join('') + `<div class="btns"><button class="primary" type="button">Check my answers</button></div><p class="fb" style="display:none"></p>`;
    const rows = [...el.querySelectorAll('.sort-row')], out = el.querySelector('p.fb');
    S.v = S.v || [];
    rows.forEach((r, i) => { const s = r.querySelector('select'); if (S.v[i]) s.value = S.v[i]; s.onchange = () => { S.v[i] = s.value; save(); }; });
    el.querySelector('button.primary').onclick = () => {
      let right = 0;
      rows.forEach((row, i) => { const it = c.items[i], v = row.querySelector('select').value; row.classList.remove('r', 'w'); if (!v) return; const ok = v === it.b; if (ok) right++; row.classList.add(ok ? 'r' : 'w'); row.querySelector('.why').innerHTML = (ok ? '✓ ' : `✗ Best fit: <b>${esc(it.b)}</b>. `) + (it.why || ''); });
      out.style.display = 'block'; out.innerHTML = `${right} of ${c.items.length} correct.${right === c.items.length ? ' Nicely done.' : ' Read the explanations, then try again.'}`;
      if (right === c.items.length) done();
    };
  };
  LABS.scenarios = (el, c, S, done, save) => {
    S.got = S.got || [];
    c.items.forEach((s, si) => {
      const box = document.createElement('div'); box.className = 'scen';
      box.innerHTML = `<p style="font-weight:500;margin:0 0 8px">${si + 1}. ${s.q}</p><div class="opts">${s.o.map((o, i) => `<button data-i="${i}">${o}</button>`).join('')}</div><div class="why" aria-live="polite"></div>`;
      box.querySelectorAll('button').forEach(b => b.onclick = () => {
        const i = +b.dataset.i, ok = i === s.a;
        box.querySelectorAll('button').forEach(x => x.classList.remove('wrong')); b.classList.add(ok ? 'right' : 'wrong');
        box.querySelector('.why').innerHTML = (ok ? '<b>Yes.</b> ' : '<b>Not quite.</b> ') + s.w[i];
        if (ok && !S.got.includes(si)) { S.got.push(si); save(); } if (S.got.length === c.items.length) done();
      });
      el.appendChild(box);
    });
  };
  LABS.slider = (el, c, S, done, save) => {
    S.seen = S.seen || [];
    el.innerHTML = `${c.intro ? `<p style="margin:14px 0 4px">${c.intro}</p>` : ''}<div class="ctl"><label for="stance">${c.label || 'Position'}</label><input id="stance" type="range" min="0" max="${c.stops.length - 1}" step="1" value="${S.v || 0}"></div><div class="ticks">${c.stops.map(s => `<span>${esc(s.short)}</span>`).join('')}</div><div class="stance" aria-live="polite"></div>`;
    const r = el.querySelector('input'), out = el.querySelector('.stance');
    const upd = () => { const i = +r.value, s = c.stops[i]; S.v = i; if (!S.seen.includes(i)) S.seen.push(i); save(); out.innerHTML = `<b>${esc(s.name)}</b><br>${s.text}`; if (S.seen.length === c.stops.length) done(); };
    r.oninput = upd; upd();
  };
  LABS.reveal = (el, c, S, done, save) => { // write first, then compare
    el.innerHTML = `<p style="margin:14px 0 6px">${c.prompt}</p>${c.material || ''}<div class="fld"><textarea id="rv" placeholder="${esc(c.placeholder || '')}" style="min-height:${c.rows ? c.rows * 27 : 140}px"></textarea></div><div class="btns"><button class="primary" type="button">Compare with an expert version</button></div><div class="why" id="rvout"></div>`;
    const ta = el.querySelector('#rv'); ta.value = NB.val(c.key);
    ta.oninput = () => NB.set(c.key, ta.value, c.label, c.lesson);
    el.querySelector('button.primary').onclick = () => {
      if (ta.value.trim().length < (c.min || 40)) { el.querySelector('#rvout').innerHTML = '<p class="mute">Write a little more before comparing; the comparison is the point.</p>'; return; }
      el.querySelector('#rvout').innerHTML = `<div class="card" style="margin-top:10px">${c.expert}</div>`; done();
    };
  };
  // Branching interview simulator: your question shapes what the participant says
  LABS.interview = (el, c, S, done, save) => {
    let node = c.start, depth = 0, log = [];
    const render = () => {
      const n = c.nodes[node];
      el.innerHTML = `${c.intro ? `<p style="margin:12px 0 6px">${c.intro}</p>` : ''}<div class="small mute">Depth of data</div><div class="meter"><i style="width:${Math.max(0, Math.min(100, depth))}%"></i></div>
<div class="dlg">${log.map(r => `<div class="r"><b>${r[0]}</b>${r[1]}</div>`).join('')}<div class="r"><b>${esc(c.who || 'Participant')}</b>${n.p}</div></div>
${n.end ? `<p class="why" style="display:block">${depth >= (c.need || 60) ? '<b>Rich data.</b> ' : '<b>Thin data.</b> '}${n.note || ''}</p><div class="btns"><button type="button" class="primary" id="again">Interview again</button></div>`
 : `<p class="small mute" style="margin:8px 0 4px">What do you say next?</p><div class="opts">${n.opts.map((o, i) => `<button data-i="${i}">${o.q}</button>`).join('')}</div><div class="why" id="inote"></div>`}`;
      if (n.end) { if (depth >= (c.need || 60)) done(); el.querySelector('#again').onclick = () => { node = c.start; depth = 0; log = []; render(); }; return; }
      el.querySelectorAll('.opts button').forEach(b => b.onclick = () => {
        const o = n.opts[+b.dataset.i];
        log.push([esc(c.who || 'Participant'), n.p]); log.push(['You', o.q]);
        depth += o.d || 0; node = o.to;
        render(); const ni = el.querySelector('#inote'); if (ni && o.note) { ni.innerHTML = `<i>Coach:</i> ${o.note}`; }
        const ex = el.querySelector('.dlg'); ex.scrollTop = ex.scrollHeight;
      });
    };
    render();
  };

  // Saturation simulator: watch new codes per interview level off (code saturation) while understanding keeps deepening (meaning saturation)
  LABS.saturation = (el, c, S, done, save) => {
    let mode = 'homogeneous', seen = {}, hist = [], seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const pools = { homogeneous: { n: 26, alpha: 1.15, per: 8 }, heterogeneous: { n: 48, alpha: .55, per: 8 } };
    const draw = () => { const P = pools[mode]; const w = Array.from({ length: P.n }, (_, i) => 1 / Math.pow(i + 1, P.alpha)); const tot = w.reduce((a, b) => a + b, 0); const got = new Set(); while (got.size < P.per) { let r = rnd() * tot, i = 0; while (r > w[i]) { r -= w[i]; i++; } got.add(i); } return [...got]; };
    const interview = () => { const codes = draw(); let nw = 0; codes.forEach(k => { if (!seen[k]) { seen[k] = 0; nw++; } seen[k]++; }); hist.push({ nw, total: Object.keys(seen).length, deep: Object.values(seen).filter(v => v >= 3).length }); };
    const svg = () => { const W = 640, H = 220, pad = 34, n = Math.max(20, hist.length), bw = (W - pad * 2) / n, maxY = pools[mode].n;
      const y = v => H - pad - (v / maxY) * (H - pad * 1.6);
      const bars = hist.map((h, i) => `<rect x="${pad + i * bw + 2}" y="${y(h.nw)}" width="${bw - 4}" height="${H - pad - y(h.nw)}" fill="var(--lv)" opacity=".55"/>`).join('');
      const line = (k, col, dash) => hist.length ? `<polyline fill="none" stroke="${col}" stroke-width="2.5" ${dash ? 'stroke-dasharray="5 4"' : ''} points="${hist.map((h, i) => `${pad + i * bw + bw / 2},${y(h[k])}`).join(' ')}"/>` : '';
      return `<svg class="satsvg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Chart of new codes per interview and cumulative codes"><line x1="${pad}" y1="${H - pad}" x2="${W - pad}" y2="${H - pad}" stroke="currentColor" opacity=".3"/><line x1="${pad}" y1="${pad * .6}" x2="${pad}" y2="${H - pad}" stroke="currentColor" opacity=".3"/>${bars}${line('total', '#e8643c')}${line('deep', '#0f8f7e', 1)}<text x="${pad}" y="${H - 10}" font-size="11" fill="currentColor" opacity=".6">Interview 1 → ${n}</text><text x="${pad + 4}" y="${pad * .6 + 10}" font-size="11" fill="currentColor" opacity=".6">codes</text></svg>`; };
    const render = () => {
      const last = hist[hist.length - 1] || { nw: 0, total: 0, deep: 0 };
      const recent = hist.slice(-3).reduce((a, h) => a + h.nw, 0);
      el.innerHTML = `${c.intro ? `<p style="margin:12px 0 6px">${c.intro}</p>` : ''}
<div class="choices" id="smode"><button data-m="homogeneous" aria-pressed="${mode === 'homogeneous'}">Homogeneous sample</button><button data-m="heterogeneous" aria-pressed="${mode === 'heterogeneous'}">Heterogeneous sample</button></div>
${svg()}<p class="small mute" style="margin:0">Bars: new codes in each interview · <span style="color:#e8643c">solid line: total codes found</span> · <span style="color:#0f8f7e">dashed line: codes heard 3+ times (understood in depth)</span></p>
<div class="stats"><div class="stat"><span>Interviews</span><b>${hist.length}</b></div><div class="stat"><span>Codes found</span><b>${last.total}</b></div><div class="stat"><span>Understood in depth</span><b>${last.deep}</b></div><div class="stat"><span>New codes, last 3</span><b>${hist.length >= 3 ? recent : '–'}</b></div></div>
<div class="btns"><button type="button" class="primary" id="one">Conduct next interview</button><button type="button" id="five">Conduct 5</button><button type="button" id="reset">Start over</button></div>
<p class="why" style="display:${hist.length >= 12 ? 'block' : 'none'}">${hist.length >= 12 ? (recent <= 1 ? `New codes have almost stopped (<b>code saturation</b>), yet the dashed line shows you still understand only ${last.deep} of ${last.total} codes in depth. Hennink et al. (2017) call reaching depth <b>meaning saturation</b>, and it takes longer.` : `New codes are still appearing. A ${mode} sample with more varied experiences needs more interviews before codes stop appearing.`) + (mode === 'homogeneous' ? ' Now switch to a heterogeneous sample and compare.' : ' Compare with the homogeneous sample: variety raises the number of interviews needed.') : ''}</p>`;
      el.querySelectorAll('#smode button').forEach(b => b.onclick = () => { mode = b.dataset.m; seen = {}; hist = []; seed = mode === 'homogeneous' ? 7 : 11; render(); });
      el.querySelector('#one').onclick = () => { if (hist.length < 40) interview(); render(); };
      el.querySelector('#five').onclick = () => { for (let i = 0; i < 5 && hist.length < 40; i++) interview(); render(); };
      el.querySelector('#reset').onclick = () => { seen = {}; hist = []; seed = mode === 'homogeneous' ? 7 : 11; render(); };
      S.modes = S.modes || []; if (hist.length >= 12 && !S.modes.includes(mode)) { S.modes.push(mode); save(); }
      if (S.modes.length >= (c.needBoth ? 2 : 1)) done();
    };
    render();
  };

  // Alignment builder: choose each layer of a study and see where it holds together or breaks
  LABS.align = (el, c, S, done, save) => {
    const F = {
      ep: ['Objectivism', 'Constructionism', 'Critical realism', 'Subjectivism'],
      tp: ['Post-positivism', 'Symbolic interactionism', 'Phenomenology (philosophy)', 'Hermeneutics', 'Critical theory / CRT / LatCrit', 'Poststructuralism'],
      me: ['Basic interpretive study', 'Classic grounded theory', 'Constructivist grounded theory', 'Descriptive phenomenology', 'Interpretative phenomenological analysis (IPA)', 'Ethnography', 'Narrative inquiry', 'Youth participatory action research', 'Case study (Yin)'],
      an: ['Reflexive thematic analysis', 'Coding-reliability TA with kappa', 'Constant comparison toward a theory', 'IPA (idiographic) analysis', "Giorgi's descriptive method", 'Narrative (whole-story) analysis', 'Quantitative content counts'],
      ql: ['Findings are the objective truth', 'Inter-rater agreement proves accuracy', 'Trustworthiness: reflexivity, thick description, member reflections', 'Authenticity and catalytic validity']
    };
    const lab = { ep: 'Epistemology', tp: 'Theoretical perspective', me: 'Methodology', an: 'Analysis', ql: 'Quality claim' };
    S.v = S.v || {};
    const rules = v => {
      const out = [], bad = (m) => out.push(['bad', m]), warn = (m) => out.push(['warn', m]);
      const has = (k, x) => v[k] === x;
      if (has('ep', 'Constructionism') && (has('an', 'Coding-reliability TA with kappa') || has('ql', 'Findings are the objective truth') || has('ql', 'Inter-rater agreement proves accuracy'))) bad('Constructionism says meaning is constructed, so there is no single correct coding or objective truth to prove.');
      if (has('ep', 'Objectivism') && (has('an', 'Reflexive thematic analysis') || has('me', 'Constructivist grounded theory') || has('me', 'Interpretative phenomenological analysis (IPA)'))) bad('Reflexive TA, constructivist GT and IPA treat the researcher as an interpreter; objectivism assumes a detached knower.');
      if (has('tp', 'Poststructuralism') && (has('ql', 'Findings are the objective truth') || has('ep', 'Objectivism'))) bad('Poststructuralism treats meaning as unstable and produced by discourse; it cannot support objective truth claims.');
      if (has('me', 'Descriptive phenomenology') && has('tp', 'Hermeneutics')) bad('Descriptive phenomenology brackets assumptions (Husserl); hermeneutics holds that interpretation can\'t be bracketed (Heidegger, Gadamer).');
      if (has('me', 'Descriptive phenomenology') && v.an && !has('an', "Giorgi's descriptive method")) bad("Descriptive phenomenology calls for a descriptive phenomenological analysis such as Giorgi's method.");
      if (has('me', 'Interpretative phenomenological analysis (IPA)') && v.an && !has('an', 'IPA (idiographic) analysis')) bad('IPA has its own idiographic analytic steps; another analysis breaks the methodology.');
      if ((has('me', 'Classic grounded theory') || has('me', 'Constructivist grounded theory')) && v.an && !has('an', 'Constant comparison toward a theory')) bad('Grounded theory must build a theory through constant comparison; otherwise call it a basic study.');
      if (has('me', 'Narrative inquiry') && v.an && !has('an', 'Narrative (whole-story) analysis')) warn('Narrative inquiry usually keeps stories whole; fragmenting them into themes loses what the methodology is for.');
      if (has('me', 'Constructivist grounded theory') && has('ep', 'Objectivism')) bad('Constructivist GT rests on constructionism, not objectivism.');
      if (has('me', 'Classic grounded theory') && has('ep', 'Constructionism')) warn('Classic GT speaks of theory "emerging"; with constructionism, Charmaz\'s constructivist GT is the more coherent choice.');
      if (has('me', 'Interpretative phenomenological analysis (IPA)') && v.tp && !has('tp', 'Phenomenology (philosophy)') && !has('tp', 'Hermeneutics')) warn('IPA draws on phenomenology and hermeneutics; another perspective needs justifying.');
      if (has('me', 'Youth participatory action research') && v.tp && !has('tp', 'Critical theory / CRT / LatCrit')) warn('YPAR usually rests on critical traditions aimed at change; say how your perspective supports action.');
      if (has('me', 'Youth participatory action research') && v.ql && !has('ql', 'Authenticity and catalytic validity')) warn('Participatory work is often judged by authenticity and catalytic validity: did it help participants understand and change their situation?');
      if (has('me', 'Case study (Yin)') && has('ep', 'Constructionism')) warn('Yin leans post-positivist; with constructionism, Stake or Merriam is the more coherent guide.');
      if (has('an', 'Quantitative content counts') && (has('ep', 'Constructionism') || has('tp', 'Hermeneutics'))) warn('Counting can be used, but frequency is not meaning; explain what counts add in an interpretive study.');
      if (has('tp', 'Post-positivism') && has('ql', 'Authenticity and catalytic validity')) warn('Authenticity criteria come from constructivist and critical traditions; post-positivist studies usually use validity and reliability tests.');
      return out;
    };
    const render = () => {
      el.innerHTML = `${c.intro ? `<p style="margin:12px 0 8px">${c.intro}</p>` : ''}${Object.keys(F).map(k => `<div class="alrow"><label for="al-${k}">${lab[k]}</label><select id="al-${k}" data-k="${k}"><option value="">— choose —</option>${F[k].map(o => `<option ${S.v[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></div>`).join('')}<div class="alout" aria-live="polite"></div>`;
      el.querySelectorAll('select').forEach(s => s.onchange = () => { S.v[s.dataset.k] = s.value; save(); check(); });
      check();
    };
    const check = () => {
      const r = rules(S.v), all = Object.keys(F).every(k => S.v[k]), o = el.querySelector('.alout');
      if (!Object.keys(S.v).some(k => S.v[k])) { o.innerHTML = '<p class="small mute">Choose a layer to start. Problems appear as soon as two choices conflict.</p>'; return; }
      o.innerHTML = `<ul>${r.map(([t, m]) => `<li class="${t === 'bad' ? 'bad' : ''}">${t === 'bad' ? '✗ Misaligned: ' : '△ Check: '}${m}</li>`).join('')}${all && !r.some(x => x[0] === 'bad') ? `<li class="ok">✓ Every layer is coherent${r.length ? ' (see the checks above)' : ''}. Try building a second, completely different study.</li>` : ''}${!all && !r.length ? '<li class="small mute">No conflicts so far. Keep choosing.</li>' : ''}</ul>`;
      if (all && !r.some(x => x[0] === 'bad')) done();
    };
    render();
  };

  LABS.coding = (el, c, S, done, save) => {
    const C = get('qk-coding', { seg: {}, cats: [], assign: {}, memos: {} });
    const persist = () => put('qk-coding', C);
    el.innerHTML = `<p style="margin:14px 0 6px">${c.intro}</p><div class="lab-grid"><div><p class="small mute" style="margin:0 0 6px">1 · Tap a segment. 2 · Type a code. 3 · Press Enter. Codes can be your words or the participant's (<i>in vivo</i>).</p><div style="display:flex;gap:6px;margin:0 0 8px"><input class="codeIn" list="codeList" placeholder="Code for the selected segment…" aria-label="Code"><button type="button" class="primary" id="addCode">Add</button></div><datalist id="codeList"></datalist><div class="tx"></div></div><div class="cb"></div></div>`;
    const tx = el.querySelector('.tx'), cb = el.querySelector('.cb'), input = el.querySelector('.codeIn');
    let sel = null;
    const counts = () => { const m = {}; Object.values(C.seg).forEach(a => a.forEach(k => m[k] = (m[k] || 0) + 1)); return m; };
    const pill = (k, n) => `<span class="pill">${esc(k)} <b>${n}</b><select data-code="${esc(k)}" aria-label="Category for ${esc(k)}"><option value="">↦ category</option>${C.cats.map(x => `<option ${C.assign[k] === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></span>`;
    function render() {
      tx.innerHTML = c.segments.map(s => `<div class="seg ${sel === s.id ? 'sel' : ''}" data-id="${s.id}"><span class="who">${esc(s.who)}</span>${esc(s.t)}<div>${(C.seg[s.id] || []).map((k, i) => `<span class="chip">${esc(k)}<span class="x" data-i="${i}" title="remove code">×</span></span>`).join('')}</div></div>`).join('');
      tx.querySelectorAll('.seg').forEach(d => d.onclick = e => { const id = d.dataset.id; if (e.target.classList.contains('x')) { C.seg[id].splice(+e.target.dataset.i, 1); persist(); render(); return; } sel = id; render(); input.focus(); });
      const m = counts(), names = Object.keys(m).sort();
      el.querySelector('#codeList').innerHTML = names.map(n => `<option value="${esc(n)}">`).join('');
      const coded = c.segments.filter(s => (C.seg[s.id] || []).length).length;
      cb.innerHTML = `<b>Codebook</b><div style="margin:6px 0"><span class="tag">${coded}/${c.segments.length} segments coded</span><span class="tag">${names.length} codes</span><span class="tag">${C.cats.length} categories</span></div>
<p class="small mute" style="margin:6px 0">4 · Once you have 10 or more codes, create 3 to 6 categories and assign each code (menu on each code).</p>
<div style="display:flex;gap:6px"><input type="text" id="catIn" placeholder="New category name…" aria-label="New category"><button type="button" id="addCat">Add</button></div>
${C.cats.map(x => { const ks = names.filter(n => C.assign[n] === x); const n = ks.reduce((a, k) => a + m[k], 0); return `<div class="cat"><h4><span>${esc(x)}</span><span><span class="tag">${n} excerpts</span><span class="x" data-del="${esc(x)}" style="cursor:pointer" title="delete category" role="button" aria-label="Delete category">✕</span></span></h4><div>${ks.map(k => pill(k, m[k])).join('') || '<span class="small mute">No codes yet</span>'}</div><textarea data-memo="${esc(x)}" placeholder="Memo: what is this category about, and how does it answer the research question?">${esc(C.memos[x] || '')}</textarea></div>`; }).join('')}
<div class="cat" style="background:var(--bg)"><h4>Not yet in a category</h4><div>${names.filter(n => !C.assign[n]).map(k => pill(k, m[k])).join('') || '<span class="small mute">—</span>'}</div></div>
<div class="btns"><button type="button" id="csv">Download codebook (CSV)</button><button type="button" id="clr">Start over</button></div>`;
      cb.querySelector('#addCat').onclick = () => { const v = cb.querySelector('#catIn').value.trim(); if (v && !C.cats.includes(v)) { C.cats.push(v); persist(); render(); } };
      cb.querySelector('#catIn').onkeydown = e => { if (e.key === 'Enter') cb.querySelector('#addCat').click(); };
      cb.querySelectorAll('[data-del]').forEach(x => x.onclick = () => { const k = x.dataset.del; C.cats = C.cats.filter(y => y !== k); Object.keys(C.assign).forEach(a => { if (C.assign[a] === k) delete C.assign[a]; }); persist(); render(); });
      cb.querySelectorAll('select[data-code]').forEach(s => s.onchange = () => { if (s.value) C.assign[s.dataset.code] = s.value; else delete C.assign[s.dataset.code]; persist(); render(); });
      cb.querySelectorAll('textarea[data-memo]').forEach(t => t.oninput = () => { C.memos[t.dataset.memo] = t.value; persist(); });
      cb.querySelector('#csv').onclick = () => { const rows = [['category', 'code', 'speaker', 'segment']]; c.segments.forEach(s => (C.seg[s.id] || []).forEach(k => rows.push([C.assign[k] || '', k, s.who, s.t]))); const csv = rows.map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'puentes-codebook.csv'; document.body.appendChild(a); a.click(); a.remove(); };
      cb.querySelector('#clr').onclick = () => { if (confirm('Clear all codes and categories?')) { C.seg = {}; C.cats = []; C.assign = {}; C.memos = {}; persist(); render(); } };
      const usedCats = C.cats.filter(x => names.some(n => C.assign[n] === x)).length;
      if (coded >= Math.min(10, c.segments.length) && usedCats >= 3) done();
    }
    const add = () => { const v = input.value.trim(); if (!sel || !v) return; C.seg[sel] = C.seg[sel] || []; if (!C.seg[sel].includes(v)) C.seg[sel].push(v); input.value = ''; persist(); render(); };
    el.querySelector('#addCode').onclick = add; input.onkeydown = e => { if (e.key === 'Enter') add(); };
    render();
  };
})();
