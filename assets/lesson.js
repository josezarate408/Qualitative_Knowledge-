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
.pos{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin:8px 0 12px}
.posc{background:var(--soft);border-radius:14px;padding:12px 14px;border-left:4px solid var(--lv)}
.posc p{margin:4px 0 0;font-size:15px}
ul.refs{padding-left:0;list-style:none}ul.refs li{padding-left:2em;text-indent:-2em;margin:0 0 8px;font-size:15px}
.tag{display:inline-block;font-size:12.5px;background:var(--bg);border-radius:8px;padding:2px 8px;margin:2px 4px 2px 0;border:1px solid var(--line)}
.stance{background:var(--bg);border-radius:12px;padding:12px 14px;margin-top:8px}
.ticks{display:flex;justify-content:space-between;font-size:12px;color:var(--mute);gap:6px}
`;

  const LV = ['#0f8f7e', '#e8643c', '#7a5af0', '#2f6fe0', '#c2185b'];
  const LN = ['Designing a qualitative study', 'Collecting qualitative data', 'Analyzing qualitative data', 'Writing it up', 'Doctoral seminar: the qualitative research process in depth'];

  window.Lesson = function (L) {
    const key = 'qk-lesson-' + L.id;
    let st = { pick: null, lab: false, ans: L.quiz.map(() => null), labState: {}, streak: 0, solved: 0 };
    const s0 = get(key, null); if (s0 && s0.ans && s0.ans.length === L.quiz.length) st = Object.assign(st, s0);
    const save = () => put(key, st);
    document.title = L.title + ' · Qualitative research by doing';
    const style = document.createElement('style'); style.textContent = extraCss; document.head.appendChild(style);
    document.documentElement.style.setProperty('--lv', LV[L.level] || LV[0]);
    try { put('qk-last', { id: L.id, title: L.title, href: location.pathname.split('/').pop() }); const d = new Date(), k = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`, days = get('qk-days', []); if (!days.includes(k)) { days.push(k); put('qk-days', days.slice(-400)); } } catch (e) { }

    const D = L.doit;
    document.body.insertAdjacentHTML('afterbegin', `
<header class="lhead"><div class="prog"><i id="progbar"></i></div><div class="bar"><span>Module ${L.id}</span><span id="pct">0% complete</span></div></header>
<div class="band" id="top"><div class="band-in"><p class="kicker">Part ${L.level + 1} · ${LN[L.level] || ''} · Module ${L.id}</p><h1>${L.question}</h1><p class="topic">${esc(L.title)}</p></div></div>
<main>
<div class="hero">
${L.intro}
<div class="card">
<p style="font-weight:500;margin-bottom:4px">Predict first: ${L.predict.q}</p>
<div class="choices" id="pred">${L.predict.options.map((o, i) => `<button data-i="${i}" aria-pressed="false">${o}</button>`).join('')}</div>
<div class="lab locked" id="lab" aria-hidden="true"></div>
<p class="fb" id="fb" aria-live="polite" aria-atomic="true">Pick an answer to unlock the activity.</p>
</div>
<p class="small mute" style="margin-top:8px">People, quotes and documents on this site are invented for practice.</p>
</div>
<section id="idea-sec"><p class="mute small">The idea, now that you've tried it</p><h2>${L.ideaTitle}</h2><div id="idea">${L.idea}</div>
${L.terms ? `<details class="decode" open style="border-top:1px solid var(--line);border-radius:14px"><summary>Key terms</summary><dl>${L.terms.map(([t, d]) => `<div style="grid-template-columns:9.5em minmax(0,1fr)"><dt style="text-align:left;padding:2px 8px">${t}</dt><dd>${d}</dd></div>`).join('')}</dl></details>` : ''}
</section>
${L.seminar ? seminarHtml(L) : ''}
${D ? `<section id="case"><p class="mute small">Do it · the Puentes study (or your own)</p><h2>${D.title}</h2>${D.intro || ''}<div id="doit"></div></section>` : ''}
${L.practice ? `<section id="practice"><p class="mute small">Learn by doing · fresh scenarios</p><h2>Practice</h2><p>Each round draws a new scenario. Decide, then read why. Aim for a streak of five.</p>
<div class="card"><div id="pq"></div><div class="btns"><button id="pnext">Next scenario</button></div>
<div class="stats"><div class="stat"><span>Current streak</span><b id="pstreak">0</b></div><div class="stat"><span>Solved</span><b id="psolved">0</b></div></div></div></section>` : ''}
<section id="quiz-sec"><p class="mute small">Check yourself</p><h2>${L.quiz.length} quick questions</h2><div id="qs"></div>
<p id="score" class="fb" aria-live="polite" aria-atomic="true"></p></section>
${L.defend ? `<section id="defend"><p class="mute small">Exam and committee practice</p><h2>Defend your choices</h2><p>Answer each question out loud or on paper first, then open the model answer.</p>${L.defend.map((d, i) => `<div class="q"><p>${i + 1}. ${d.q}</p><details class="exp"><summary>Show a model answer</summary><div class="why" style="margin:0 0 8px">${d.a}</div></details></div>`).join('')}</section>` : ''}
<section id="explain-sec"><p class="mute small">Make it stick</p><h2>Explain it back</h2>
<p>Explain the key idea of this module in your own words, as if to a student or a committee member. Then copy it with a feedback prompt and paste it into a Claude chat for a critique.</p>
<label for="explain" class="small mute">Your explanation (saved in this browser)</label>
<textarea id="explain" style="width:100%;min-height:140px;font:16px/1.5 Inter,sans-serif;border:1.5px solid var(--line);border-radius:12px;padding:12px;background:var(--bg);color:var(--ink)"></textarea>
<div class="btns"><button id="copyex">Copy with feedback prompt</button></div>
<p class="small mute" id="exmsg" aria-live="polite"></p></section>
<section><p class="mute small">Go deeper</p><h2>Check it against the source</h2><p>${L.read}</p>
${L.next ? `<p>Next: <a href="${L.next[1]}">${L.next[0]}</a></p>` : ''}
<p><a href="../notebook.html">Open your research notebook →</a></p>
<button id="restart">Reset this module</button></section>
</main>`);

    const secs = [['top', 'Predict and try it'], ['idea-sec', 'The idea']].concat(L.seminar ? [['seminar', 'Doctoral seminar']] : [], D ? [['case', 'Do it']] : [], L.practice ? [['practice', 'Practice']] : [], [['quiz-sec', 'Check yourself']], L.defend ? [['defend', 'Defend your choices']] : [], [['explain-sec', 'Explain it back']]);
    const sh = document.createElement('script'); sh.src = '../assets/shell.js'; sh.onload = () => window.Shell({ prefix: '../', current: L.id, title: `${L.id} ${L.title}`, sections: secs }); document.head.appendChild(sh);
    const $ = id => document.getElementById(id), lab = $('lab'), fb = $('fb');
    const prog = () => { const tot = 2 + L.quiz.length, done = (st.pick !== null) + st.lab + st.ans.filter(a => a !== null).length, p = Math.round(done / tot * 100); $('pct').textContent = p + '% complete'; $('progbar').style.width = p + '%'; if (p === 100) celebrate(); };
    let celebrated = st.pick !== null && st.lab && st.ans.every(a => a !== null);
    function celebrate() {
      if (celebrated) return; celebrated = true;
      const box = document.createElement('div'); box.className = 'done-banner'; box.setAttribute('role', 'status');
      box.innerHTML = `Module ${L.id} complete.${L.next ? ` <a href="${L.next[1]}">Next: ${L.next[0]} →</a>` : ''}`;
      $('score').after(box);
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const cols = ['#0f8f7e', '#e8643c', '#7a5af0', '#2f6fe0', '#f4a261'];
      for (let i = 0; i < 70; i++) { const c = document.createElement('i'); c.className = 'confetti'; c.style.left = Math.random() * 100 + 'vw'; c.style.background = cols[i % cols.length]; c.style.animationDelay = Math.random() * 0.6 + 's'; document.body.appendChild(c); setTimeout(() => c.remove(), 3200); }
    }
    const labDone = () => { if (!st.lab) { st.lab = true; save(); prog(); fb.innerHTML = `<b>Activity complete.</b> ${L.predict.reveal}`; } };

    // ---------- predict + lab ----------
    let labBuilt = false;
    const unlock = () => {
      lab.classList.remove('locked'); lab.removeAttribute('aria-hidden');
      if (!labBuilt) { labBuilt = true; LABS[L.lab.type](lab, L.lab, st.labState, labDone, save); }
      const right = st.pick === L.predict.answer;
      fb.innerHTML = st.lab ? `<b>Activity complete.</b> ${L.predict.reveal}` : `${right ? 'Good instinct.' : 'Hold that thought.'} ${L.predict.go}`;
    };
    $('pred').querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      st.pick = +b.dataset.i; save(); prog();
      $('pred').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); unlock();
    }));
    if (st.pick !== null) { $('pred').querySelector(`[data-i="${st.pick}"]`).setAttribute('aria-pressed', 'true'); unlock(); }

    // ---------- do it ----------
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

    // ---------- quiz ----------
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

    // ---------- explain it back ----------
    const ex = $('explain'), exKey = 'explain-' + L.id;
    ex.value = NB.val(exKey);
    ex.oninput = () => NB.set(exKey, ex.value, `Explain it back: ${L.title}`, L.id);
    $('copyex').onclick = () => {
      const txt = `I'm learning qualitative research (Merriam, 2009). Here is my explanation of "${L.title}". Please critique it like a methods instructor: what is accurate, what is missing or confused, and one question that would test whether I really understand it. Don't rewrite it for me.\n\n${ex.value}`;
      navigator.clipboard.writeText(txt).then(() => $('exmsg').textContent = 'Copied. Paste it into a Claude chat.', () => $('exmsg').textContent = 'Copy failed. Select the text and copy it manually.');
    };
    if (L.seminar && L.seminar.comps) { const ck = 'comps-' + L.id, ct = $('comps'); ct.value = NB.val(ck); ct.oninput = () => NB.set(ck, ct.value, `Comprehensive exam answer: ${L.title}`, L.id); }
    $('restart').onclick = () => { if (confirm('Reset your predictions, activity and quiz for this module? Your notebook entries stay.')) { localStorage.removeItem(key); location.reload(); } };
    prog();
  };

  // ---------- Doctoral seminar ----------
  function seminarHtml(L) {
    const S = L.seminar;
    return `<section id="seminar"><p class="mute small">Doctoral seminar</p><h2>${S.title || 'Going deeper: debates and positions'}</h2>${S.intro ? `<p>${S.intro}</p>` : ''}
${(S.debates || []).map(d => `<h3>${d.title}</h3>${d.text ? `<p>${d.text}</p>` : ''}<div class="pos">${(d.positions || []).map(([who, what]) => `<div class="posc"><b>${who}</b><p>${what}</p></div>`).join('')}</div>${d.take ? `<p class="task"><b>Where you'd stand:</b> ${d.take}</p>` : ''}`).join('')}
${S.readings ? `<h3>Core readings</h3><ul class="refs">${S.readings.map(r => `<li>${r}</li>`).join('')}</ul>` : ''}
${S.comps ? `<div class="card" style="margin-top:18px"><p style="font-weight:600;margin-bottom:6px">Comprehensive exam question</p><p>${S.comps.q}</p><label for="comps" class="small mute">Your answer (saved to your notebook). Outline it before opening the model.</label><textarea id="comps" style="width:100%;min-height:160px;font:16px/1.5 Inter,sans-serif;border:1.5px solid var(--line);border-radius:12px;padding:12px;background:var(--bg);color:var(--ink)"></textarea><details class="exp"><summary>Show an answer outline</summary><div class="why">${S.comps.outline}</div></details></div>` : ''}
</section>`;
  }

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
