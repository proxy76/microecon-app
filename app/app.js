/* MicroPrep – vanilla JS single-page app. Progress is stored in localStorage. */
(() => {
  "use strict";

  // ───────────── Data ─────────────
  const P = Object.fromEntries(window.PATTERNS.map(p => [p.id, p]));
  const ALL = [
    ...window.MOCK.map(q => ({ ...q, set: "mock" })),
    ...window.SEMINAR.map(q => ({ ...q, set: "seminar" }))
  ];
  const Q = Object.fromEntries(ALL.map(q => [q.id, q]));
  const SRC = { ...window.TESTS, ...window.SEMINARS };
  const LET = "ABCDEFG";
  const MASTER_STREAK = 2; // correct answers in a row needed to clear a mistake

  // Sanity check (dev): every question must map to a known pattern.
  ALL.forEach(q => { if (!P[q.p]) console.warn("Unknown pattern", q.id, q.p); });

  const correctIdx = q => (q.type === "gap" ? null : [...q.a].map(ch => ch.charCodeAt(0) - 97));
  const isMulti = q => q.type !== "gap" && q.a.length > 1;
  // Keep the original option order when options or explanations refer to letters / other options.
  const REF_OPT = /^(both|just) [a-e] and [a-e]\b|\b(all|none) of (the above|these)\b|^(all|none) the above|^all (three|methods)|^\d(, \d)* (and \d|only)/i;
  const REF_EXPL = /\(([a-e])\)/;
  const keepOrder = q => !!q.note || (q.o || []).some(o => REF_OPT.test(o)) || REF_EXPL.test(q.e);

  // ───────────── Storage ─────────────
  const KEY = "microprep-v1";
  const blank = () => ({ perQ: {}, mistakes: {}, mastered: 0, sessions: 0 });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { S = blank(); }
  const save = () => localStorage.setItem(KEY, JSON.stringify(S));

  function record(q, ok, pickedText) {
    const r = (S.perQ[q.id] ||= { s: 0, c: 0, w: 0 });
    r.s++; ok ? r.c++ : r.w++;
    const m = S.mistakes[q.id];
    if (ok) {
      if (m) {
        m.streak = (m.streak || 0) + 1;
        if (m.streak >= MASTER_STREAK) { delete S.mistakes[q.id]; S.mastered++; toast("🏆 Mistake mastered and cleared!"); }
      }
    } else {
      S.mistakes[q.id] = { n: (m?.n || 0) + 1, streak: 0, last: Date.now(), picked: pickedText };
    }
    save(); updateBadge();
  }

  // ───────────── Helpers ─────────────
  const $ = s => document.querySelector(s);
  const main = $("#main");
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);
  function toast(msg) { const t = $("#toast"); t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 2200); }
  function updateBadge() { const n = Object.keys(S.mistakes).length; const b = $("#mistakeBadge"); b.textContent = n; b.classList.toggle("show", n > 0); }
  const qText = q => q.q; // trusted HTML from our own data files
  // Outside a quiz, only show letters when the option order is fixed (otherwise letters change every shuffle).
  const answerText = q => q.type === "gap" ? q.gap.blanks.join(" · ") : correctIdx(q).map(i => keepOrder(q) ? `${LET[i]}) ${q.o[i]}` : q.o[i]).join("  +  ");
  const tableHTML = t => !t ? "" : `<div class="tablewrap"><table class="qt"><tr>${t.head.map(h => `<th>${h}</th>`).join("")}</tr>${t.rows.map(r => `<tr>${r.map(c => `<td>${c || "?"}</td>`).join("")}</tr>`).join("")}</table></div>`;
  const srcChips = q => q.tests.map(t => `<span class="chip">${esc(SRC[t] || t)}</span>`).join("");

  function patternStats(pid) {
    const qs = ALL.filter(q => q.p === pid);
    let s = 0, c = 0;
    qs.forEach(q => { const r = S.perQ[q.id]; if (r) { s += r.s; c += r.c; } });
    const mistakes = qs.filter(q => S.mistakes[q.id]).length;
    return { n: qs.length, seen: s, acc: s ? pct(c, s) : null, mistakes };
  }

  function patternBox(p, title = "Pattern to remember") {
    return `<div class="pbox">
      <div class="pt">${p.icon} ${title}: ${esc(p.title)}</div>
      <div class="rule">${p.rule}</div>
      <div class="hook">${p.hook}</div>
      <div class="trap">${p.trap}</div>
      <div class="row" style="margin-top:10px"><button class="ghost small" data-goto-pattern="${p.id}">Open full pattern card →</button></div>
    </div>`;
  }

  // ───────────── Router ─────────────
  let quiz = null; // active quiz state
  let currentView = null;
  function go(view, arg) {
    document.querySelectorAll("#nav a").forEach(a => a.classList.toggle("active", a.dataset.view === view || (view === "quiz" && a.dataset.view === quiz?.from)));
    window.scrollTo(0, 0);
    currentView = view;
    ({ home, patterns, mock: () => picker("mock"), seminar: () => picker("seminar"), bypattern, mistakes, quiz: renderQuiz, results }[view] || home)(arg);
    if (view !== "quiz" && view !== "results" && location.hash.slice(1) !== view) history.replaceState(null, "", "#" + view);
  }
  document.querySelector("#nav").addEventListener("click", e => { const a = e.target.closest("a[data-view]"); if (a) { if (quiz && !quiz.done && !confirm("Leave the current quiz? Progress on answered questions is saved.")) return; quiz = null; go(a.dataset.view); } });
  document.body.addEventListener("click", e => {
    const b = e.target.closest("[data-goto-pattern]");
    if (b) { if (quiz && !quiz.done && !confirm("Leave the current quiz to open the pattern card? Answers so far are saved.")) return; quiz = null; go("patterns", b.dataset.gotoPattern); }
  });

  // ───────────── Views ─────────────
  function home() {
    const answered = Object.values(S.perQ).reduce((a, r) => a + r.s, 0);
    const correct = Object.values(S.perQ).reduce((a, r) => a + r.c, 0);
    const seenQ = Object.keys(S.perQ).length;
    const nMist = Object.keys(S.mistakes).length;
    const weak = window.PATTERNS.map(p => ({ p, ...patternStats(p.id) })).filter(x => x.seen > 0).sort((a, b) => a.acc - b.acc).slice(0, 5);
    const flagged = window.MOCK.filter(q => q.note);
    main.innerHTML = `
      <h1>Ready to <span class="grad-text">ace micro</span>? 🚀</h1>
      <p class="sub">${ALL.length} questions from your official mock tests and seminars, all mapped to ${window.PATTERNS.length} patterns you can memorize.</p>
      <div class="grid g4">
        <div class="card stat"><div class="v">${seenQ}<span class="muted" style="font-size:16px"> / ${ALL.length}</span></div><div class="l">questions seen</div><div class="bar" style="margin-top:10px"><i style="width:${pct(seenQ, ALL.length)}%"></i></div></div>
        <div class="card stat"><div class="v">${answered ? pct(correct, answered) + "%" : "–"}</div><div class="l">accuracy (${answered} answers)</div></div>
        <div class="card stat"><div class="v" style="color:var(--bad)">${nMist}</div><div class="l">mistakes to fix</div></div>
        <div class="card stat"><div class="v" style="color:var(--good)">${S.mastered}</div><div class="l">mistakes mastered</div></div>
      </div>
      <div class="section grid g3">
        <div class="card"><h3>⚡ Quick mixed drill</h3><p class="muted">20 random questions from everything, with instant feedback.</p><button class="btn" id="qDrill">Start drill</button></div>
        <div class="card"><h3>📝 Mock exam simulation</h3><p class="muted">15 random official questions, no feedback until the end, like the real test.</p><button class="btn" id="qExam">Start exam</button></div>
        <div class="card"><h3>🎯 Fix my mistakes</h3><p class="muted">${nMist ? `${nMist} waiting. Get each one right ${MASTER_STREAK}× in a row to clear it.` : "No mistakes yet. Nice!"}</p><button class="btn" id="qMist" ${nMist ? "" : "disabled"}>Retry mistakes</button></div>
      </div>
      <div class="section grid g2">
        <div class="card">
          <h2>📉 Weakest patterns</h2>
          ${weak.length ? weak.map(w => `<div style="margin:12px 0">
              <div class="row"><span>${w.p.icon} ${esc(w.p.title)}</span><span class="spacer"></span><b>${w.acc}%</b>
              <button class="ghost small" data-practice="${w.p.id}">Practice</button></div>
              <div class="bar ${w.acc < 50 ? "bad" : w.acc < 80 ? "warn" : "good"}" style="margin-top:6px"><i style="width:${w.acc}%"></i></div></div>`).join("")
            : `<p class="muted">Answer some questions and your weakest patterns will show up here.</p>`}
        </div>
        <div class="card">
          <h2>🔎 Answer-key alerts</h2>
          <p class="muted" style="margin-top:-4px">On the official test photos, ${flagged.length} red-dot marks contradict the course slides. Some marks on those sheets were already whited out and corrected in green. The app uses the correct answer and explains why:</p>
          ${flagged.map(q => `<div class="qitem"><div class="qq" style="font-size:14px">${qText(q)}</div><div class="ans">✓ ${esc(answerText(q))}</div></div>`).join("")}
        </div>
      </div>`;
    $("#qDrill").onclick = () => startQuiz({ title: "Quick mixed drill", ids: shuffle(ALL.map(q => q.id)).slice(0, 20), mode: "practice", from: "home" });
    $("#qExam").onclick = () => startQuiz({ title: "Mock exam simulation", ids: shuffle(window.MOCK.map(q => q.id)).slice(0, 15), mode: "exam", from: "home" });
    $("#qMist").onclick = () => startQuiz({ title: "Mistake review", ids: shuffle(Object.keys(S.mistakes)), mode: "practice", from: "mistakes" });
    main.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => practicePattern(b.dataset.practice));
  }

  function practicePattern(pid) {
    const ids = shuffle(ALL.filter(q => q.p === pid).map(q => q.id));
    startQuiz({ title: `${P[pid].icon} ${P[pid].title}`, ids, mode: "practice", from: "bypattern" });
  }

  let compact = false;
  function patterns(focus) {
    main.innerHTML = `
      <div class="row"><div><h1>💡 Patterns</h1><p class="sub">The recurring logic behind the questions. Learn the <b>rule</b> and the <b>🧠 hook</b>, and watch for the <b>trap</b>.</p></div>
      <span class="spacer"></span>
      <div class="seg"><button id="cmpOff" class="${compact ? "" : "on"}">Full cards</button><button id="cmpOn" class="${compact ? "on" : ""}">Memorize mode</button></div></div>
      <div class="grid g2 ${compact ? "compact" : ""}" id="pgrid">
        ${window.PATTERNS.map((p, i) => { const st = patternStats(p.id); return `
          <div class="card pcard" id="pat-${p.id}">
            <div class="ph"><div class="pi">${p.icon}</div><div><div class="muted" style="font-size:12px;font-weight:700">PATTERN ${i + 1}</div><h3 style="margin:0">${esc(p.title)}</h3></div></div>
            <div class="rule">${p.rule}</div>
            <div class="hook">${p.hook}</div>
            <ul>${p.points.map(x => `<li>${x}</li>`).join("")}</ul>
            <div class="trap">${p.trap}</div>
            <div class="pfoot"><span class="chip">${st.n} questions</span>${st.acc !== null ? `<span class="chip ${st.acc >= 80 ? "good" : st.acc >= 50 ? "warn" : "bad"}">${st.acc}% correct</span>` : ""}${st.mistakes ? `<span class="chip bad">${st.mistakes} mistakes</span>` : ""}<span class="spacer"></span><button class="btn small" data-practice="${p.id}">Practice</button></div>
          </div>`; }).join("")}
      </div>`;
    $("#cmpOn").onclick = () => { compact = true; patterns(); };
    $("#cmpOff").onclick = () => { compact = false; patterns(); };
    main.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => practicePattern(b.dataset.practice));
    if (focus) { const el = $("#pat-" + focus); if (el) { el.scrollIntoView({ block: "center" }); el.style.outline = "2px solid var(--accent)"; setTimeout(() => (el.style.outline = ""), 2000); } }
  }

  const pickState = { mock: { src: "ALL", mode: "practice", count: 20 }, seminar: { src: "ALL", mode: "practice", count: 20 } };
  function picker(set) {
    const st = pickState[set];
    const bank = set === "mock" ? window.MOCK : window.SEMINAR;
    const groups = set === "mock" ? window.TESTS : window.SEMINARS;
    const srcIds = () => (st.src === "ALL" ? bank : bank.filter(q => q.tests.includes(st.src))).map(q => q.id);
    const groupBtns = Object.entries(groups).map(([k, v]) => { const n = bank.filter(q => q.tests.includes(k)).length; return n ? `<button data-src="${k}" class="${st.src === k ? "on" : ""}">${esc(v)}<small>${n} questions</small></button>` : ""; }).join("");
    const isMock = set === "mock";
    main.innerHTML = `
      <h1>${isMock ? "📝 Official Mock Tests" : "🎓 Seminar Questions"}</h1>
      <p class="sub">${isMock
        ? `Questions from the official test photos and the solved tests file. Questions repeated across papers are merged (${bank.length} unique). Questions and options are shuffled every time.`
        : `All questions from Seminars 1, 2 and 4 (duplicates merged, ${bank.length} unique). The sheets had no answer key, so every answer was worked out and checked against the course slides.`}</p>
      <div class="card">
        <div class="label" style="margin-top:0">Source</div>
        <div class="pick" id="srcPick"><button data-src="ALL" class="${st.src === "ALL" ? "on" : ""}">🔀 Everything mixed<small>${bank.length} questions</small></button>${groupBtns}</div>
        <div class="label">Mode</div>
        <div class="seg" id="modeSeg"><button data-m="practice" class="${st.mode === "practice" ? "on" : ""}">Practice: instant feedback</button><button data-m="exam" class="${st.mode === "exam" ? "on" : ""}">Exam: feedback at the end</button></div>
        <div class="label">Number of questions</div>
        <div class="seg" id="cntSeg">${[10, 15, 20, 30, 0].map(n => `<button data-n="${n}" class="${st.count === n ? "on" : ""}">${n || "All"}</button>`).join("")}</div>
        <div class="row" style="margin-top:22px"><button class="btn" id="go">Start · <span id="goN"></span> questions</button><span class="muted" style="font-size:13px">Mistakes are saved automatically and explained with their pattern.</span></div>
      </div>
      <div class="section"><h2>Coverage by pattern</h2><div class="grid g3">
        ${window.PATTERNS.map(p => ({ p, n: bank.filter(q => q.p === p.id).length })).filter(x => x.n).sort((a, b) => b.n - a.n).map(x => `<div class="card" style="padding:14px 16px"><div class="row"><span>${x.p.icon} ${esc(x.p.title)}</span><span class="spacer"></span><span class="chip accent">${x.n}</span></div></div>`).join("")}
      </div></div>`;
    const upd = () => { const n = srcIds().length; $("#goN").textContent = st.count && st.count < n ? st.count : n; };
    upd();
    $("#srcPick").onclick = e => { const b = e.target.closest("button"); if (!b) return; st.src = b.dataset.src; picker(set); };
    $("#modeSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; st.mode = b.dataset.m; picker(set); };
    $("#cntSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; st.count = +b.dataset.n; picker(set); };
    $("#go").onclick = () => {
      let ids = shuffle(srcIds()); if (st.count) ids = ids.slice(0, st.count);
      const name = st.src === "ALL" ? (isMock ? "Official mock – mixed" : "Seminars – mixed") : groups[st.src];
      startQuiz({ title: name, ids, mode: st.mode, from: set });
    };
  }

  function bypattern() {
    const mapped = ALL.filter(q => P[q.p]).length;
    main.innerHTML = `
      <h1>🗂️ Questions by Pattern</h1>
      <p class="sub"><b>${mapped} / ${ALL.length}</b> questions (100%) fit one of the ${window.PATTERNS.length} patterns. Open a pattern to see every question that uses it with its answer, or drill it.</p>
      ${window.PATTERNS.map(p => { const qs = ALL.filter(q => q.p === p.id); const st = patternStats(p.id); return `
        <details class="acc">
          <summary><span style="font-size:22px">${p.icon}</span><div><b>${esc(p.title)}</b><div class="muted" style="font-size:13px">${qs.length} questions · ${qs.filter(q => q.set === "mock").length} official · ${qs.filter(q => q.set === "seminar").length} seminar${st.acc !== null ? ` · ${st.acc}% correct` : ""}</div></div><span class="chev">▶</span></summary>
          <div class="accbody">
            <div class="rule">${p.rule}</div><div class="hook" style="margin:10px 0 14px">${p.hook}</div>
            <div class="row" style="margin-bottom:14px"><button class="btn small" data-practice="${p.id}">Practice these ${qs.length}</button><button class="ghost small" data-goto-pattern="${p.id}">Full pattern card</button></div>
            ${qs.map(q => `<div class="qitem"><div class="row" style="margin-bottom:6px">${q.set === "mock" ? '<span class="chip accent">Official</span>' : '<span class="chip">Seminar</span>'}${S.mistakes[q.id] ? '<span class="chip bad">in mistakes</span>' : ""}</div>
              <div class="qq">${qText(q)}</div><div class="ans">✓ ${esc(answerText(q))}</div><div class="ex">${q.e}</div></div>`).join("")}
          </div>
        </details>`; }).join("")}`;
    main.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => practicePattern(b.dataset.practice));
  }

  let mistakeFilter = "ALL";
  function mistakes() {
    const ids = Object.keys(S.mistakes).filter(id => Q[id]).sort((a, b) => S.mistakes[b].n - S.mistakes[a].n);
    if (!ids.length) {
      main.innerHTML = `<h1>🎯 Mistakes</h1><div class="card empty"><div class="big">🎉</div><h2>No mistakes to review</h2><p class="muted">Every question you get wrong shows up here with its pattern explained.<br>Get it right ${MASTER_STREAK}× in a row and it clears itself. Mastered so far: <b>${S.mastered}</b>.</p><button class="btn" onclick="location.hash='mock'">Take a mock test</button></div>`;
      return;
    }
    const byP = {}; ids.forEach(id => (byP[Q[id].p] ||= []).push(id));
    if (mistakeFilter !== "ALL" && !byP[mistakeFilter]) mistakeFilter = "ALL";
    const shown = mistakeFilter === "ALL" ? ids : byP[mistakeFilter];
    main.innerHTML = `
      <div class="row"><div><h1>🎯 Mistakes</h1><p class="sub">${ids.length} to fix · ${S.mastered} mastered. Answer one correctly ${MASTER_STREAK}× in a row to clear it.</p></div><span class="spacer"></span>
      <button class="btn" id="retryAll">Retry ${mistakeFilter === "ALL" ? "all" : "these"} ${shown.length}</button></div>
      <div class="card" style="margin-bottom:18px"><div class="label" style="margin-top:0">Your mistakes by pattern (focus here first)</div>
        <div class="pick" id="mf"><button data-f="ALL" class="${mistakeFilter === "ALL" ? "on" : ""}">All<small>${ids.length}</small></button>
        ${Object.entries(byP).sort((a, b) => b[1].length - a[1].length).map(([pid, l]) => `<button data-f="${pid}" class="${mistakeFilter === pid ? "on" : ""}">${P[pid].icon} ${esc(P[pid].title)}<small>${l.length} mistake${l.length > 1 ? "s" : ""}</small></button>`).join("")}</div>
      </div>
      ${shown.map(id => { const q = Q[id], m = S.mistakes[id]; return `
        <div class="card" style="margin-bottom:14px">
          <div class="row" style="margin-bottom:8px">${srcChips(q)}<span class="chip bad">wrong ×${m.n}</span><span class="spacer"></span><span class="muted" style="font-size:12px">progress</span><span class="streak">${Array.from({ length: MASTER_STREAK }, (_, i) => `<i class="${i < (m.streak || 0) ? "on" : ""}"></i>`).join("")}</span></div>
          <div class="qq" style="font-weight:600">${qText(q)}</div>
          ${tableHTML(q.table)}
          ${m.picked ? `<div class="yours" style="color:var(--bad);font-weight:600;margin-top:8px">✗ You answered: ${esc(m.picked)}</div>` : ""}
          <div class="ans" style="color:var(--good);font-weight:600;margin-top:4px">✓ Correct: ${esc(answerText(q))}</div>
          <p style="margin:8px 0 0">${q.e}</p>
          ${q.note ? `<div class="note">${q.note}</div>` : ""}
          ${patternBox(P[q.p])}
          <div class="row" style="margin-top:12px"><button class="ghost small" data-one="${id}">Retry this one</button><button class="ghost small danger" data-del="${id}">Remove</button></div>
        </div>`; }).join("")}`;
    $("#retryAll").onclick = () => startQuiz({ title: "Mistake review", ids: shuffle(shown), mode: "practice", from: "mistakes" });
    $("#mf").onclick = e => { const b = e.target.closest("button"); if (!b) return; mistakeFilter = b.dataset.f; mistakes(); };
    main.querySelectorAll("[data-one]").forEach(b => b.onclick = () => startQuiz({ title: "Mistake review", ids: [b.dataset.one], mode: "practice", from: "mistakes" }));
    main.querySelectorAll("[data-del]").forEach(b => b.onclick = () => { delete S.mistakes[b.dataset.del]; save(); updateBadge(); mistakes(); });
  }

  // ───────────── Quiz engine ─────────────
  function startQuiz({ title, ids, mode, from }) {
    if (!ids.length) { toast("No questions available"); return; }
    S.sessions++; save();
    quiz = {
      title, mode, from, i: 0, done: false,
      items: ids.map(id => {
        const q = Q[id];
        const order = q.type === "gap" ? null : (keepOrder(q) ? q.o.map((_, k) => k) : shuffle(q.o.map((_, k) => k)));
        return { q, order, picked: [], gapPicks: [], answered: false, ok: null };
      })
    };
    go("quiz");
  }

  function grade(it) {
    const q = it.q;
    if (q.type === "gap") return q.gap.blanks.every((w, k) => it.gapPicks[k] === w);
    const right = correctIdx(q).slice().sort().join(",");
    return it.picked.slice().sort().join(",") === right;
  }
  const pickedLabel = it => it.q.type === "gap" ? it.gapPicks.map(w => w || "—").join(" · ") : it.picked.map(k => `${LET[it.order.indexOf(k)]}) ${it.q.o[k]}`).join("  +  ");
  const storedPick = it => it.q.type === "gap" ? pickedLabel(it) : it.picked.map(k => keepOrder(it.q) ? `${LET[k]}) ${it.q.o[k]}` : it.q.o[k]).join("  +  ");
  const answerLabel = it => it.q.type === "gap" ? it.q.gap.blanks.join(" · ") : correctIdx(it.q).map(k => `${LET[it.order.indexOf(k)]}) ${it.q.o[k]}`).join("  +  ");

  function renderQuiz() {
    if (!quiz) return home();
    const it = quiz.items[quiz.i], q = it.q, n = quiz.items.length;
    const p = P[q.p];
    const exam = quiz.mode === "exam";
    const reveal = it.answered && !exam;
    const multi = isMulti(q);
    const correct = correctIdx(q);
    const score = quiz.items.filter(x => x.answered && x.ok).length;
    const answeredN = quiz.items.filter(x => x.answered).length;

    let body = "";
    if (q.type === "gap") {
      const words = [...new Set(q.gap.bank)];
      let k = 0;
      const html = esc(q.gap.text).replace(/\{\}/g, () => {
        const idx = k++; const val = it.gapPicks[idx] || "";
        const cls = reveal ? (val === q.gap.blanks[idx] ? "right" : "wrong") : "";
        const fix = reveal && val !== q.gap.blanks[idx] ? ` <span class="fix">→ ${esc(q.gap.blanks[idx])}</span>` : "";
        return `<select data-gap="${idx}" class="${cls}" ${it.answered ? "disabled" : ""}><option value="">${idx + 1}. ___</option>${words.map(w => `<option ${val === w ? "selected" : ""}>${esc(w)}</option>`).join("")}</select>${fix}`;
      });
      body = `<div class="label" style="margin-top:0">Word bank</div><div class="bank">${q.gap.bank.map((w, i) => `<span class="chip">${i + 1}. ${esc(w)}</span>`).join("")}</div><div class="gaptext">${html}</div>`;
    } else {
      body = `<div class="opts ${multi ? "multi" : ""}">${it.order.map((k, pos) => {
        let cls = it.picked.includes(k) ? "sel" : "";
        if (reveal) { if (correct.includes(k)) cls = "right"; else if (it.picked.includes(k)) cls = "wrong"; else cls = ""; }
        return `<button class="opt ${cls}" data-k="${k}" ${reveal ? "disabled" : ""}><span class="k">${multi ? (it.picked.includes(k) && !reveal ? "✓" : LET[pos]) : LET[pos]}</span><span>${esc(q.o[k])}</span></button>`;
      }).join("")}</div>`;
    }

    let fb = "";
    if (reveal) {
      fb = `<div class="fb ${it.ok ? "ok" : "no"}">
        <h3>${it.ok ? "✅ Correct!" : "❌ Not quite"}</h3>
        ${it.ok ? "" : `<div><b>Correct answer:</b> ${esc(answerLabel(it))}</div>`}
        <p class="why">${q.e}</p>
        ${q.note ? `<div class="note">${q.note}</div>` : ""}
        ${it.ok ? `<div class="row" style="margin-top:10px"><span class="chip accent">${p.icon} ${esc(p.title)}</span><span class="muted" style="font-size:13px">${p.hook}</span></div>` : patternBox(p)}
      </div>`;
    }

    const needsCheck = !it.answered && (multi || q.type === "gap" || exam);
    const canCheck = q.type === "gap" ? it.gapPicks.filter(Boolean).length === q.gap.blanks.length : it.picked.length > 0;
    const last = quiz.i === n - 1;

    main.innerHTML = `
      <div class="qtop">
        <button class="ghost small" id="quit">✕ Exit</button>
        <b>${esc(quiz.title)}</b><span class="chip ${exam ? "warn" : "accent"}">${exam ? "Exam mode" : "Practice"}</span>
        <div class="bar"><i style="width:${pct(quiz.i + (it.answered ? 1 : 0), n)}%"></i></div>
        <span class="muted">${quiz.i + 1} / ${n}</span>${exam ? "" : `<span class="chip good">✓ ${score} / ${answeredN}</span>`}
      </div>
      <div class="card qcard">
        <div class="qmeta">${srcChips(q)}${multi ? '<span class="chip warn">Select ALL that apply</span>' : ""}${reveal ? `<span class="chip accent">${p.icon} ${esc(p.title)}</span>` : ""}</div>
        <div class="qtext">${qText(q)}</div>
        ${tableHTML(q.table)}
        ${body}
        ${fb}
        <div class="qactions">
          ${quiz.i > 0 && exam ? `<button class="ghost" id="prev">← Back</button>` : ""}
          ${!exam && needsCheck ? `<button class="btn" id="check" ${canCheck ? "" : "disabled"}>Check answer</button>` : ""}
          ${(exam || it.answered) ? `<button class="btn" id="next" ${exam && !canCheck ? "disabled" : ""}>${last ? "Finish →" : "Next →"}</button>` : ""}
          <span class="spacer"></span>
          <span class="kbd">${q.type === "gap" ? "" : `<kbd>A</kbd>–<kbd>${LET[(q.o?.length || 1) - 1]}</kbd> or <kbd>1</kbd>–<kbd>${q.o?.length}</kbd> to pick · `}<kbd>Enter</kbd> ${it.answered || exam ? "next" : "check"}</span>
        </div>
      </div>`;

    // events
    $("#quit").onclick = () => { if (quiz.mode === "exam" && answeredN < n && !confirm("Exit the exam? Unfinished answers won't be graded.")) return; const f = quiz.from; quiz = null; go(f || "home"); };
    main.querySelectorAll(".opt").forEach(b => b.onclick = () => pick(+b.dataset.k));
    main.querySelectorAll("select[data-gap]").forEach(s => s.onchange = () => { it.gapPicks[+s.dataset.gap] = s.value; if (exam) it.answered = false; renderQuiz(); });
    $("#check") && ($("#check").onclick = submit);
    $("#next") && ($("#next").onclick = next);
    $("#prev") && ($("#prev").onclick = () => { quiz.i--; renderQuiz(); });
  }

  function pick(k) {
    const it = quiz.items[quiz.i];
    const exam = quiz.mode === "exam";
    if (it.answered && !exam) return;
    if (isMulti(it.q)) { it.picked = it.picked.includes(k) ? it.picked.filter(x => x !== k) : [...it.picked, k]; renderQuiz(); return; }
    it.picked = [k];
    if (exam) { renderQuiz(); return; }
    submit();
  }

  function submit() {
    const it = quiz.items[quiz.i];
    if (it.answered) return;
    const ready = it.q.type === "gap" ? it.gapPicks.filter(Boolean).length === it.q.gap.blanks.length : it.picked.length > 0;
    if (!ready) return;
    it.answered = true; it.ok = grade(it);
    record(it.q, it.ok, storedPick(it));
    renderQuiz();
  }

  function next() {
    const it = quiz.items[quiz.i];
    if (quiz.mode === "exam") {
      const ready = it.q.type === "gap" ? it.gapPicks.filter(Boolean).length === it.q.gap.blanks.length : it.picked.length > 0;
      if (!ready) return;
    }
    if (quiz.i < quiz.items.length - 1) { quiz.i++; renderQuiz(); return; }
    finish();
  }

  function finish() {
    if (quiz.mode === "exam") quiz.items.forEach(it => { it.answered = true; it.ok = grade(it); record(it.q, it.ok, storedPick(it)); });
    quiz.done = true;
    go("results");
  }

  function results() {
    if (!quiz) return home();
    const items = quiz.items, n = items.length, ok = items.filter(x => x.ok).length, score = pct(ok, n);
    const wrong = items.filter(x => !x.ok);
    const byP = {};
    items.forEach(x => { const r = (byP[x.q.p] ||= { n: 0, ok: 0 }); r.n++; if (x.ok) r.ok++; });
    const msg = score >= 90 ? "Outstanding! You're test-ready. 🏆" : score >= 75 ? "Strong result. Polish the patterns below. 💪" : score >= 50 ? "Getting there. Review your mistakes' patterns. 📚" : "Keep going. Study the pattern cards, then retry. 🔁";
    main.innerHTML = `
      <div class="card" style="display:flex;gap:28px;align-items:center;flex-wrap:wrap">
        <div class="ring" style="--p:${score}"><div><div><b>${score}%</b><span class="muted">${ok} / ${n}</span></div></div></div>
        <div style="flex:1;min-width:240px"><h1>${esc(quiz.title)}</h1><p class="sub" style="margin-bottom:14px">${msg}</p>
          <div class="row">${wrong.length ? `<button class="btn" id="retryWrong">Retry the ${wrong.length} I missed</button>` : ""}<button class="ghost" id="again">Same set, reshuffled</button><button class="ghost" id="toMist">Open Mistakes</button></div></div>
      </div>
      <div class="section card"><h2>Score by pattern</h2>
        ${Object.entries(byP).sort((a, b) => a[1].ok / a[1].n - b[1].ok / b[1].n).map(([pid, r]) => { const v = pct(r.ok, r.n); return `<div style="margin:10px 0"><div class="row"><span>${P[pid].icon} ${esc(P[pid].title)}</span><span class="spacer"></span><b>${r.ok}/${r.n}</b></div><div class="bar ${v < 50 ? "bad" : v < 80 ? "warn" : "good"}" style="margin-top:5px"><i style="width:${v}%"></i></div></div>`; }).join("")}
      </div>
      ${wrong.length ? `<div class="section"><h2>Review: what went wrong & the pattern behind it</h2>
        ${wrong.map(it => `<div class="card" style="margin-bottom:14px"><div class="row" style="margin-bottom:8px">${srcChips(it.q)}</div>
          <div style="font-weight:600">${qText(it.q)}</div>${tableHTML(it.q.table)}
          <div style="color:var(--bad);font-weight:600;margin-top:8px">✗ You: ${esc(pickedLabel(it) || "no answer")}</div>
          <div style="color:var(--good);font-weight:600">✓ Correct: ${esc(answerLabel(it))}</div>
          <p style="margin:8px 0 0">${it.q.e}</p>${it.q.note ? `<div class="note">${it.q.note}</div>` : ""}
          ${patternBox(P[it.q.p])}</div>`).join("")}</div>` : ""}`;
    const ids = items.map(x => x.q.id);
    $("#retryWrong") && ($("#retryWrong").onclick = () => startQuiz({ title: quiz.title + " – missed", ids: shuffle(wrong.map(x => x.q.id)), mode: "practice", from: quiz.from }));
    $("#again").onclick = () => startQuiz({ title: quiz.title, ids: shuffle(ids), mode: quiz.mode, from: quiz.from });
    $("#toMist").onclick = () => { quiz = null; go("mistakes"); };
  }

  // ───────────── Keyboard ─────────────
  document.addEventListener("keydown", e => {
    if (!quiz || quiz.done || !main.querySelector(".qcard")) return;
    if (e.target.tagName === "SELECT") return;
    const it = quiz.items[quiz.i];
    if (e.key === "Enter") {
      e.preventDefault();
      if (quiz.mode === "exam" || it.answered) next(); else submit();
      return;
    }
    if (it.q.type === "gap") return;
    let pos = -1;
    if (/^[1-9]$/.test(e.key)) pos = +e.key - 1;
    else if (/^[a-g]$/i.test(e.key)) pos = e.key.toLowerCase().charCodeAt(0) - 97;
    if (pos >= 0 && pos < it.order.length) pick(it.order[pos]);
  });

  // ───────────── Global buttons ─────────────
  $("#resetBtn").onclick = () => { if (confirm("Erase ALL progress and mistakes?")) { S = blank(); save(); updateBadge(); quiz = null; go("home"); toast("Progress reset"); } };
  const theme = localStorage.getItem("microprep-theme");
  if (theme === "light") document.documentElement.classList.add("light");
  $("#themeBtn").onclick = () => { const l = document.documentElement.classList.toggle("light"); localStorage.setItem("microprep-theme", l ? "light" : "dark"); };
  window.addEventListener("hashchange", () => { const v = location.hash.slice(1); if (v && v !== currentView && (!quiz || quiz.done)) { quiz = null; go(v); } });

  updateBadge();
  go(location.hash.slice(1) || "home");
})();
