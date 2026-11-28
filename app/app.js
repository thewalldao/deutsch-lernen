/* Hallo Deutsch: app học tiếng Đức. Không cần server, tiến độ lưu trong trình duyệt. */
(function () {
  "use strict";
  const C = window.COURSE;
  const UNITS = C.units;
  const STORE_KEY = "hallo-deutsch:v1";
  const DAY = 86400000;

  // ───────────── Tiện ích ─────────────
  const $ = (sel, el = document) => el.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / DAY);
  const today = () => dayNum();
  const isNoun = (v) => !!v.art;
  const label = (v) => (v.art ? `${v.art} ${v.de}` : v.de);
  const cardKey = (v) => label(v);
  const artClass = (art) => (art === "der" ? "der" : art === "das" ? "das" : art === "die" ? "die" : "");

  // ───────────── Lưu trữ ─────────────
  function freshState() {
    return { units: {}, cards: {}, xp: {}, streak: { last: null, count: 0 }, goal: 20, newToday: { day: null, n: 0 }, sfx: true, profile: { name: "", level: "", examDate: "" }, settingsAt: 0 };
  }
  let S;
  try { S = Object.assign(freshState(), JSON.parse(localStorage.getItem(STORE_KEY) || "{}")); }
  catch (e) { S = freshState(); }
  S.profile = Object.assign({ name: "", level: "", examDate: "" }, S.profile);
  const Cloud = window.HDCloud || { enabled: false, schedule() {}, onChange() {}, init() {} };
  function save(fromCloud) {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { /* chế độ riêng tư */ }
    if (!fromCloud) Cloud.schedule();
  }
  const touchSettings = () => { S.settingsAt = Date.now(); };
  const U = (id) => (S.units[id] = S.units[id] || { vocab: false, grammar: false, practice: false, best: 0, passed: false });

  function addXP(n) {
    const t = today();
    S.xp[t] = (S.xp[t] || 0) + n;
    if (S.streak.last !== t) {
      S.streak.count = S.streak.last === t - 1 ? S.streak.count + 1 : 1;
      S.streak.last = t;
    }
    save();
    renderTopbar();
  }
  const streakNow = () => (S.streak.last >= today() - 1 ? S.streak.count : 0);
  const xpToday = () => S.xp[today()] || 0;

  // ───────────── Lặp lại ngắt quãng (SM-2 rút gọn) ─────────────
  function addCards(unit) {
    unit.vocab.forEach((v) => {
      const k = cardKey(v);
      if (!S.cards[k]) S.cards[k] = { u: unit.id, due: today() + 1, ivl: 0, ease: 2.5, reps: 0, lapses: 0 };
    });
    save();
  }
  function grade(k, ok) {
    const c = S.cards[k];
    if (!c) return;
    if (ok) {
      c.reps += 1;
      c.ivl = c.reps === 1 ? 1 : c.reps === 2 ? 3 : Math.round(c.ivl * c.ease);
      c.ease = Math.min(3, c.ease + 0.05);
    } else {
      c.lapses += 1; c.reps = 0; c.ivl = 0;
      c.ease = Math.max(1.3, c.ease - 0.2);
    }
    c.due = today() + c.ivl;
    c.t = Date.now();
    save();
  }
  const dueKeys = () => Object.keys(S.cards).filter((k) => S.cards[k].due <= today());
  const vocabByKey = (() => {
    const m = {};
    UNITS.forEach((u) => u.vocab.forEach((v) => { if (!m[cardKey(v)]) m[cardKey(v)] = { v, u }; }));
    return m;
  })();

  // ───────────── Phát âm ─────────────
  // Ưu tiên file MP3 có sẵn trong audio/de/ (tạo bằng tools/make-audio.py) để chạy được trên
  // mọi máy, kể cả máy không cài giọng tiếng Đức. Thiếu file thì mới dùng giọng đọc của trình duyệt.
  const cleanSay = (t) => t.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
  function audioId(text) { // FNV-1a, phải khớp với tools/audio-texts.js
    let h = 0x811c9dc5;
    const s = cleanSay(text);
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return (h >>> 0).toString(16).padStart(8, "0");
  }
  const hasTTS = "speechSynthesis" in window;
  let deVoice = null;
  function pickVoice() {
    if (!hasTTS) return;
    const vs = speechSynthesis.getVoices();
    deVoice = vs.find((v) => /^de(-|_)DE/i.test(v.lang)) || vs.find((v) => /^de/i.test(v.lang)) || null;
  }
  if (hasTTS) { pickVoice(); try { speechSynthesis.addEventListener("voiceschanged", pickVoice); } catch (e) { speechSynthesis.onvoiceschanged = pickVoice; } }

  let toastTimer = null;
  function toast(msg) {
    let el = document.getElementById("toast");
    if (!el) { el = document.createElement("div"); el.id = "toast"; el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 4500);
  }

  const player = new Audio();
  player.preload = "auto";
  let sayToken = 0;
  function stopSay() {
    sayToken++;
    try { player.pause(); } catch (e) { /* bỏ qua */ }
    if (hasTTS) speechSynthesis.cancel();
  }
  function synthSay(text, slow, fromUser) {
    if (!hasTTS) { if (fromUser) toast("🔇 Trình duyệt này không phát được âm thanh. Hãy thử Chrome hoặc Firefox bản mới."); return; }
    pickVoice();
    if (!deVoice && fromUser) toast("🔇 Máy bạn chưa có giọng đọc tiếng Đức, âm thanh có thể sai hoặc không có tiếng.");
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    if (deVoice) u.voice = deVoice;
    u.rate = slow ? 0.6 : 0.9;
    speechSynthesis.speak(u);
  }
  // fromUser = người dùng bấm nút. Tự đọc (không bấm) có thể bị trình duyệt chặn: khi đó im lặng, không báo lỗi.
  function say(text, slow, fromUser) {
    if (!text) return;
    const t = cleanSay(text);
    stopSay();
    const my = sayToken;
    player.src = `audio/de/${audioId(t)}.mp3`;
    player.playbackRate = slow ? 0.7 : 1;
    try { player.preservesPitch = true; } catch (e) { /* bỏ qua */ }
    player.onerror = () => { if (my === sayToken) synthSay(t, slow, fromUser); };
    const p = player.play();
    if (p && p.catch) p.catch((err) => {
      if (my !== sayToken) return;
      if (err && err.name === "NotAllowedError") {
        if (fromUser) toast("🔇 Trình duyệt đang chặn âm thanh. Hãy cho phép tự phát âm thanh cho trang này (biểu tượng ổ khóa cạnh thanh địa chỉ).");
        return;
      }
      if (err && err.name === "AbortError") return;
      synthSay(t, slow, fromUser);
    });
  }
  // ───────────── Âm hiệu ứng đúng/sai (tạo bằng Web Audio, không cần file) ─────────────
  let actx = null;
  function tone(freq, start, dur, type, vol, slideTo) {
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, start);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    o.connect(g).connect(actx.destination);
    o.start(start); o.stop(start + dur + 0.05);
  }
  function sfx(kind) {
    if (!S.sfx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      actx = actx || new AC();
      if (actx.state === "suspended") actx.resume();
      const t = actx.currentTime + 0.01;
      if (kind === "right") { // "ting-ting" đi lên, vui tai
        tone(880, t, 0.16, "sine", 0.22);
        tone(1318.5, t + 0.1, 0.28, "sine", 0.2);
      } else if (kind === "wrong") { // tiếng trầm, ngắn, không chói
        tone(196, t, 0.22, "triangle", 0.25, 150);
        tone(147, t + 0.13, 0.28, "triangle", 0.22, 110);
      } else if (kind === "win") { // qua bài: đô-mi-son-đô
        [523.3, 659.3, 784, 1046.5].forEach((f, k) => tone(f, t + k * 0.11, k === 3 ? 0.5 : 0.18, "sine", 0.2));
      }
    } catch (e) { /* trình duyệt không hỗ trợ: bỏ qua */ }
  }
  const SFX_DELAY = 450; // đợi tiếng "ting" xong rồi mới đọc câu tiếng Đức

  const speakBtn = (text, cls = "") => `<button class="say ${cls}" type="button" data-say="${esc(text)}" aria-label="Nghe phát âm">🔊</button>`;
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-say]");
    if (t) { e.preventDefault(); say(t.dataset.say, e.shiftKey || t.dataset.slow === "1", true); }
  });

  // ───────────── Mở khóa ─────────────
  const unitIndex = (id) => UNITS.findIndex((u) => u.id === id);
  function unlocked(i) {
    if (i <= 1) return true; // Phát âm & bài 1 luôn mở
    return !!(S.units[UNITS[i - 1].id] || {}).passed;
  }
  function nextStep(u) {
    const st = U(u.id);
    if (!st.vocab) return "vocab";
    if (!st.grammar) return "grammar";
    if (!st.practice) return "practice";
    if (!st.passed) return "test";
    return null;
  }
  const STEP_NAMES = { vocab: "Học từ mới", grammar: "Ngữ pháp", practice: "Luyện tập", test: "Kiểm tra cuối bài" };

  // ───────────── Khung giao diện ─────────────
  const view = $("#view");
  function renderTopbar() {
    const due = dueKeys().length;
    const sb = $("#tb-sfx");
    sb.textContent = S.sfx ? "🔔" : "🔕";
    sb.title = S.sfx ? "Âm báo đúng/sai: đang bật (bấm để tắt)" : "Âm báo đúng/sai: đang tắt (bấm để bật)";
    sb.setAttribute("aria-pressed", String(!!S.sfx));
    $("#tb-streak").textContent = `🔥 ${streakNow()}`;
    $("#tb-streak").title = `Chuỗi ${streakNow()} ngày học liên tiếp`;
    const pct = Math.min(100, Math.round((xpToday() / S.goal) * 100));
    $("#tb-goal").style.setProperty("--p", pct + "%");
    $("#tb-goal").title = `Hôm nay: ${xpToday()}/${S.goal} điểm`;
    $("#tb-goal-txt").textContent = xpToday() >= S.goal ? "✓" : `${xpToday()}/${S.goal}`;
    const b = $("#tb-due");
    b.textContent = due;
    b.hidden = due === 0;
    const acc = $("#tb-acc");
    const u = Cloud.user;
    const who = S.profile.name || (u && u.email) || "";
    acc.textContent = u ? (who.trim()[0] || "✓").toUpperCase() : "👤";
    acc.classList.toggle("in", !!u);
    acc.dataset.sync = u ? Cloud.status : "";
    acc.title = u ? `Đã đăng nhập: ${u.email || who}${Cloud.status === "synced" ? " · đã đồng bộ" : Cloud.status === "syncing" ? " · đang đồng bộ…" : Cloud.status === "error" || Cloud.status === "offline" ? " · chưa đồng bộ được" : ""}`
      : Cloud.enabled ? "Đăng nhập để lưu tiến độ và học trên nhiều máy" : "Hồ sơ học tập";
  }
  const examDays = () => {
    const d = S.profile.examDate;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d || "")) return null;
    return dayNum(new Date(d + "T00:00:00")) - today();
  };
  function setActiveNav(name) {
    document.querySelectorAll(".appnav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === name));
  }
  function stopQuizKeys() { document.onkeydown = null; }

  // ───────────── Trang chủ: lộ trình ─────────────
  function viewHome() {
    setActiveNav("home");
    const due = dueKeys().length;
    let cont = null;
    for (let i = 0; i < UNITS.length; i++) {
      if (unlocked(i) && !U(UNITS[i].id).passed) { cont = UNITS[i]; break; }
    }
    const learned = Object.keys(S.cards).length;
    const doneToday = S.newToday.day === today() ? S.newToday.n : 0;

    let hero = "";
    if (due > 0) {
      hero = `<div class="hero-card"><div><p class="eyebrow">Ưu tiên hôm nay</p><h2>Ôn ${due} từ đến hạn</h2><p class="muted">Ôn đúng lúc sắp quên giúp nhớ lâu mà không phải học dồn. Mất khoảng ${Math.max(1, Math.round(due * 0.15))} phút.</p></div><a class="btn" href="#/review">Ôn tập ngay</a></div>`;
    } else if (cont) {
      const step = nextStep(cont);
      hero = `<div class="hero-card"><div><p class="eyebrow">Học tiếp</p><h2>${cont.icon} ${esc(cont.title)}</h2><p class="muted">Bước tiếp theo: ${STEP_NAMES[step]}</p></div><a class="btn" href="#/unit/${cont.id}/${step}">Tiếp tục</a></div>`;
    } else {
      hero = `<div class="hero-card"><div><p class="eyebrow">Tuyệt vời!</p><h2>Bạn đã xong mọi bài hiện có</h2><p class="muted">Bài mới đang được soạn. Hãy ôn tập đều mỗi ngày để giữ từ vựng.</p></div></div>`;
    }
    const gentle = doneToday >= 1 && due === 0
      ? `<p class="gentle">🌱 Hôm nay bạn đã hoàn thành ${doneToday} bài mới. Muốn nhớ lâu thì nên dừng ở đây, ngày mai ôn lại rồi học tiếp. Nếu vẫn còn hứng thì cứ học tiếp nhé.</p>` : "";

    const units = UNITS.map((u, i) => {
      const st = U(u.id);
      const open = unlocked(i);
      const steps = ["vocab", "grammar", "practice"].filter((s) => st[s]).length + (st.passed ? 1 : 0);
      const status = st.passed ? `<span class="badge ok">✓ Đã xong · ${st.best}%</span>`
        : open ? `<span class="badge">${steps}/4 bước</span>` : `<span class="badge lock">🔒 Khóa</span>`;
      return `<a class="unit ${open ? "" : "locked"} ${st.passed ? "passed" : ""}" href="#/unit/${u.id}">
        <span class="u-icon">${u.icon}</span>
        <span class="u-body"><span class="u-num">Bài ${i}</span><span class="u-title">${esc(u.title)}</span><span class="u-goal">${esc(u.goal)}</span>
        <span class="u-bar"><i style="width:${steps * 25}%"></i></span></span>
        ${status}</a>`;
    }).join("");

    const levels = C.levels.filter((l) => !l.ready).map((l) =>
      `<div class="unit locked soon"><span class="u-icon lv-ic">${l.id}</span><span class="u-body"><span class="u-title">${l.id} · ${l.name}</span><span class="u-goal">Đang soạn. Hoàn thành A1 trước nhé.</span></span><span class="badge lock">Sắp có</span></div>`).join("");

    const p = S.profile;
    const ed = examDays();
    const goalTxt = p.level ? `Mục tiêu: <b>${esc(p.level)}</b>${ed !== null && ed >= 0 ? ` · ${ed === 0 ? "thi hôm nay, chúc bạn may mắn!" : `còn <b>${ed}</b> ngày đến ngày thi`}` : ""}` : "";
    const hello = p.name || p.level
      ? `<p class="hello">${p.name ? `Chào ${esc(p.name)}! ` : ""}${goalTxt ? `<span class="muted">${goalTxt}</span>` : ""} <a href="#/account" class="muted small">Sửa</a></p>`
      : `<p class="hello"><a href="#/account">🎯 Đặt mục tiêu của bạn</a> <span class="muted small">(trình độ muốn đạt, ngày thi${Cloud.enabled ? ", đăng nhập để học trên nhiều máy" : ""})</span></p>`;
    view.innerHTML = `
      ${hello}
      ${hero}
      ${gentle}
      <div class="stats-row">
        <div class="stat"><b>${streakNow()}</b><span>ngày liên tiếp</span></div>
        <div class="stat"><b>${learned}</b><span>từ đã học</span></div>
        <div class="stat"><b>${UNITS.filter((u) => U(u.id).passed).length}/${UNITS.length}</b><span>bài A1 đã xong</span></div>
      </div>
      <h3 class="sec-title">A1 · Khởi đầu <span class="muted small">Goethe-Zertifikat A1 · telc Deutsch A1 · ÖSD A1</span></h3>
      <div class="units">${units}</div>
      <h3 class="sec-title">Các cấp độ tiếp theo</h3>
      <div class="units">${levels}</div>`;
  }

  // ───────────── Trang bài học ─────────────
  function viewUnit(id) {
    setActiveNav("home");
    const i = unitIndex(id);
    const u = UNITS[i];
    if (!u) return go("#/");
    const st = U(u.id);
    const open = unlocked(i);
    const stepRow = (key, icon, desc) => {
      const done = key === "test" ? st.passed : st[key];
      const isNext = nextStep(u) === key;
      return `<a class="step ${done ? "done" : ""} ${isNext ? "next" : ""}" href="#/unit/${u.id}/${key}">
        <span class="s-ic">${done ? "✓" : icon}</span>
        <span><b>${STEP_NAMES[key]}</b><span class="muted small">${desc}</span></span>
        <span class="s-go">${isNext ? "Bắt đầu →" : done ? "Làm lại" : ""}</span></a>`;
    };
    view.innerHTML = `
      <a class="back" href="#/">← Lộ trình</a>
      <header class="unit-head"><span class="u-icon big">${u.icon}</span><div><p class="eyebrow">A1 · Bài ${i}</p><h1>${esc(u.title)}</h1><p class="muted">${esc(u.goal)}</p></div></header>
      ${open ? `
      <div class="steps">
        ${stepRow("vocab", "📖", `${u.vocab.length} từ, có phát âm và câu ví dụ`)}
        ${stepRow("grammar", "🧩", "Giải thích bằng tiếng Việt, kèm bảng chia")}
        ${stepRow("practice", "✏️", "10 câu, sai thì được làm lại, không tính điểm")}
        ${stepRow("test", "🎯", "12 câu, đạt từ 80% để mở bài tiếp theo")}
      </div>
      ${st.best ? `<p class="muted small center">Điểm kiểm tra cao nhất: ${st.best}%</p>` : ""}`
      : `<div class="locked-box"><p>🔒 Bài này mở khi bạn qua bài kiểm tra của bài trước. Học từng bước giúp bạn không bị quá tải.</p>
         <p class="muted small">Đã biết nội dung này rồi? Làm bài kiểm tra, đạt từ 80% là mở khóa luôn.</p>
         <a class="btn btn-ghost" href="#/unit/${u.id}/test">Kiểm tra vượt cấp</a></div>`}`;
  }

  // ───────────── Học từ (flashcard) ─────────────
  function viewVocab(u) {
    let i = 0, flipped = false;
    function render() {
      const v = u.vocab[i];
      const cls = artClass(v.art);
      view.innerHTML = `
        <a class="back" href="#/unit/${u.id}">← ${esc(u.title)}</a>
        <div class="progress"><i style="width:${((i + 1) / u.vocab.length) * 100}%"></i></div>
        <p class="muted small center">Từ ${i + 1} / ${u.vocab.length} · Chạm thẻ để lật · Phím ←/→ để chuyển</p>
        <div class="fcard ${flipped ? "flipped" : ""}" id="fcard" tabindex="0" role="button" aria-label="Lật thẻ">
          <div class="f-front">
            <span class="f-tag">${v.art ? (v.plOnly ? "danh từ · chỉ có số nhiều" : "danh từ") : esc(v.pos || "")}</span>
            <span class="f-word">${v.art ? `<span class="art ${cls}">${v.art}</span> ` : ""}${esc(v.de)}</span>
            ${v.pl ? `<span class="f-pl">Số nhiều: ${esc(v.pl)}</span>` : ""}
            ${v.note ? `<span class="f-note">${esc(v.note)}</span>` : ""}
          </div>
          <div class="f-back">
            <span class="f-de">${esc(label(v))}</span>
            <span class="f-vi">${esc(v.vi)}</span>
            ${v.ex ? `<span class="f-ex">${esc(v.ex)} ${speakBtn(v.ex, "sm")}</span><span class="f-exvi">${esc(v.exVi || "")}</span>` : ""}
          </div>
        </div>
        <div class="fc-actions">
          ${speakBtn(label(v), "lg")}
          <button class="btn btn-ghost btn-sm" data-say="${esc(label(v))}" data-slow="1" type="button">🐢 Đọc chậm</button>
        </div>
        <div class="nav-row">
          <button class="btn btn-ghost" id="prev" ${i === 0 ? "disabled" : ""}>← Trước</button>
          ${i < u.vocab.length - 1 ? `<button class="btn" id="next">Tiếp →</button>` : `<button class="btn" id="finish">Xong, chuyển sang ngữ pháp</button>`}
        </div>
        <details class="wordlist"><summary>Xem cả danh sách (${u.vocab.length} từ)</summary>
          <ul>${u.vocab.map((w) => `<li>${speakBtn(label(w), "sm")}<b class="${artClass(w.art)}">${esc(label(w))}</b><span>${esc(w.vi)}</span></li>`).join("")}</ul>
        </details>`;
      const card = $("#fcard");
      const flip = () => { flipped = !flipped; card.classList.toggle("flipped", flipped); };
      card.onclick = (e) => { if (!e.target.closest("[data-say]")) flip(); };
      card.onkeydown = (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); } };
      $("#prev").onclick = () => { i--; flipped = false; render(); };
      if ($("#next")) $("#next").onclick = () => { i++; flipped = false; render(); };
      if ($("#finish")) $("#finish").onclick = () => {
        U(u.id).vocab = true; addCards(u); save();
        go(`#/unit/${u.id}/grammar`);
      };
      if (!flipped) setTimeout(() => say(label(v)), 150);
    }
    document.onkeydown = (e) => {
      if (e.target.tagName === "INPUT") return;
      if (e.key === "ArrowRight" && i < u.vocab.length - 1) { i++; flipped = false; render(); }
      if (e.key === "ArrowLeft" && i > 0) { i--; flipped = false; render(); }
    };
    render();
  }

  // ───────────── Ngữ pháp ─────────────
  function viewGrammar(u) {
    view.innerHTML = `
      <a class="back" href="#/unit/${u.id}">← ${esc(u.title)}</a>
      <article class="grammar"><p class="eyebrow">Ngữ pháp</p><h1>${esc(u.title)}</h1>${u.grammar}</article>
      <div class="nav-row"><span></span><button class="btn" id="ok">Đã hiểu, luyện tập thôi →</button></div>`;
    view.querySelectorAll(".gtable td[data-say]").forEach((td) => td.classList.add("sayable"));
    $("#ok").onclick = () => { U(u.id).grammar = true; save(); go(`#/unit/${u.id}/practice`); };
  }

  // ───────────── Tạo câu hỏi ─────────────
  function distract(correct, pool, n = 3) {
    const seen = new Set([correct]);
    const out = [];
    for (const x of shuffle(pool)) { if (!seen.has(x)) { seen.add(x); out.push(x); } if (out.length === n) break; }
    return out;
  }
  function choiceQ(prompt, correct, wrongs, extra = {}) {
    const opts = shuffle([correct, ...wrongs]);
    return Object.assign({ kind: "choice", prompt, opts, answer: opts.indexOf(correct) }, extra);
  }
  function vocabQ(v, unit, type) {
    const pool = unit.vocab.filter((w) => w !== v);
    const allPool = pool.length >= 3 ? pool : UNITS.flatMap((x) => x.vocab).filter((w) => w !== v);
    const key = cardKey(v);
    const lb = label(v);
    const exp = `${lb} = ${v.vi}${v.pl ? ` · số nhiều: ${v.pl}` : ""}`;
    if (type === "article" && (!isNoun(v) || v.plOnly)) type = "meaning";
    switch (type) {
      case "reverse":
        return choiceQ(`Chọn từ tiếng Đức có nghĩa <b>“${esc(v.vi)}”</b>`, lb, distract(lb, allPool.map(label)), { key, explain: exp, sayAfter: lb });
      case "article": {
        const opts = ["der", "die", "das"];
        return { kind: "choice", prompt: `Chọn mạo từ đúng: <b>___ ${esc(v.de)}</b> <span class="muted">(${esc(v.vi)})</span>`, opts, answer: opts.indexOf(v.art), key, explain: `${lb}. Học danh từ luôn kèm mạo từ nhé!`, sayAfter: lb, articles: true };
      }
      case "listen":
        return choiceQ(`Nghe và chọn từ bạn nghe được`, lb, distract(lb, allPool.map(label)), { key, explain: exp, say: lb });
      case "type":
        return { kind: "type", prompt: `Viết bằng tiếng Đức: <b>“${esc(v.vi)}”</b>${isNoun(v) ? ` <span class="muted small">(kèm der/die/das)</span>` : ""}`, answers: [lb], key, explain: exp, sayAfter: lb };
      default:
        return choiceQ(`<b class="${artClass(v.art)}">${esc(lb)}</b> nghĩa là gì?`, v.vi, distract(v.vi, allPool.map((w) => w.vi)), { key, explain: exp, say: lb });
    }
  }
  function exerciseQ(x) {
    if (x.t === "order") {
      const tokens = x.a.split(" ");
      let sh = shuffle(tokens);
      for (let k = 0; k < 5 && sh.join(" ") === x.a; k++) sh = shuffle(tokens);
      return { kind: "order", prompt: `Xếp thành câu: <b>“${esc(x.vi)}”</b>`, tokens: sh, answer: x.a, explain: x.a + ".", sayAfter: x.a };
    }
    const opts = x.opts.slice();
    const correct = opts[x.a];
    const sh = shuffle(opts);
    const prompt = x.t === "fill"
      ? `Chọn từ điền vào chỗ trống:<br><span class="sentence">${esc(x.q).replace("___", '<span class="blank">___</span>')}</span>`
      : x.q;
    const full = x.t === "fill" ? x.q.replace("___", correct).replace(/\s*\(.*?\)\s*$/, "") : null;
    return { kind: "choice", prompt, opts: sh, answer: sh.indexOf(correct), explain: x.ex, sayAfter: full, fill: x.t === "fill" ? x.q : null };
  }

  // ───────────── Bộ chạy bài tập ─────────────
  function norm(s) { return s.toLowerCase().replace(/[.,!?;:„“"'’()–\-]/g, " ").replace(/\s+/g, " ").trim(); }
  function fold(s) { return norm(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss"); }

  function runQuiz({ title, back, questions, mode, onAnswer, onFinish }) {
    let queue = questions.slice();
    const retried = new Set();
    let idx = 0, correct = 0, firstTotal = questions.length, answered = 0;
    let wrongList = [];

    function show() {
      if (idx >= queue.length) return finish();
      const q = queue[idx];
      window.__q = q; // để kiểm thử tự động
      const isRetry = idx >= firstTotal;
      let body = "";
      if (q.kind === "choice") {
        body = `<div class="opts ${q.articles ? "arts" : ""}">${q.opts.map((o, k) => `<button class="opt ${q.articles ? artClass(o) : ""}" data-k="${k}"><kbd>${k + 1}</kbd>${esc(o)}</button>`).join("")}</div>`;
      } else if (q.kind === "type") {
        body = `<form id="tform" class="tform" autocomplete="off"><input id="tin" lang="de" spellcheck="false" autocapitalize="off" placeholder="Gõ câu trả lời…" />
          <div class="umlauts">${["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"].map((c) => `<button type="button" class="uml" data-c="${c}">${c}</button>`).join("")}</div>
          <button class="btn" type="submit">Kiểm tra</button></form>`;
      } else if (q.kind === "order") {
        body = `<div class="order-ans" id="oans" aria-label="Câu trả lời"></div><div class="order-pool" id="opool">${q.tokens.map((t, k) => `<button class="tile" data-k="${k}">${esc(t)}</button>`).join("")}</div>
          <button class="btn" id="ocheck" disabled>Kiểm tra</button>`;
      }
      view.innerHTML = `
        <div class="quiz-top"><a class="back" href="${back}">✕</a><div class="progress"><i style="width:${Math.min(100, (answered / firstTotal) * 100)}%"></i></div><span class="muted small">${title}</span></div>
        ${isRetry ? `<p class="retry">🔁 Làm lại câu sai</p>` : ""}
        <div class="q">
          <div class="q-prompt">${q.prompt}${q.say ? ` ${speakBtn(q.say, "lg")}` : ""}</div>
          ${body}
        </div>
        <div class="feedback" id="fb" hidden></div>`;
      if (q.say) setTimeout(() => say(q.say), 200);

      if (q.kind === "choice") {
        view.querySelectorAll(".opt").forEach((b) => (b.onclick = () => check(+b.dataset.k)));
        document.onkeydown = (e) => { const n = parseInt(e.key, 10); if (n >= 1 && n <= q.opts.length && $("#fb").hidden) check(n - 1); else if (e.key === "Enter" && !$("#fb").hidden) next(); };
      } else if (q.kind === "type") {
        const inp = $("#tin");
        inp.focus();
        view.querySelectorAll(".uml").forEach((b) => (b.onclick = () => { const p = inp.selectionStart; inp.value = inp.value.slice(0, p) + b.dataset.c + inp.value.slice(inp.selectionEnd); inp.focus(); inp.setSelectionRange(p + 1, p + 1); }));
        $("#tform").onsubmit = (e) => { e.preventDefault(); if ($("#fb").hidden && inp.value.trim()) check(inp.value); };
        document.onkeydown = (e) => { if (e.key === "Enter" && !$("#fb").hidden) { e.preventDefault(); next(); } };
      } else if (q.kind === "order") {
        const ans = $("#oans"), pool = $("#opool");
        const sync = () => { $("#ocheck").disabled = ans.children.length === 0; };
        pool.onclick = ans.onclick = (e) => {
          const t = e.target.closest(".tile"); if (!t || !$("#fb").hidden) return;
          (t.parentElement === pool ? ans : pool).appendChild(t); sync();
        };
        $("#ocheck").onclick = () => check([...ans.children].map((t) => t.textContent).join(" "));
        document.onkeydown = (e) => { if (e.key === "Enter" && !$("#fb").hidden) { e.preventDefault(); next(); } };
      }
    }

    function check(resp) {
      const q = queue[idx];
      let ok = false, note = "";
      if (q.kind === "choice") {
        ok = resp === q.answer;
        view.querySelectorAll(".opt").forEach((b, k) => { b.disabled = true; if (k === q.answer) b.classList.add("right"); else if (k === resp) b.classList.add("wrong"); });
      } else if (q.kind === "type") {
        const r = resp.trim();
        ok = q.answers.some((a) => norm(a) === norm(r));
        if (!ok && q.answers.some((a) => fold(a) === fold(r))) { ok = true; note = `Gần đúng! Chú ý chữ viết: <b>${esc(q.answers[0])}</b>`; }
        if (!ok) {
          const a = q.answers[0];
          const bare = a.replace(/^(der|die|das) /, "");
          if (a !== bare && fold(bare) === fold(r)) note = `Bạn quên mạo từ. Đáp án: <b>${esc(a)}</b>`;
        }
        $("#tin").disabled = true;
      } else if (q.kind === "order") {
        ok = norm(resp) === norm(q.answer) && resp.split(" ")[0] === q.answer.split(" ")[0];
        $("#ocheck").disabled = true;
      }
      if (q.fill && q.kind === "choice") {
        const blank = view.querySelector(".blank");
        if (blank) { blank.textContent = q.opts[q.answer]; blank.classList.add(ok ? "ok" : "bad"); }
      }
      if (idx < firstTotal) { answered++; if (ok) correct++; else wrongList.push(q); }
      if (onAnswer) onAnswer(q, ok, idx >= firstTotal);
      if (!ok && mode !== "test" && !retried.has(q)) { retried.add(q); queue.push(q); }
      const fb = $("#fb");
      fb.hidden = false;
      fb.className = "feedback " + (ok ? "ok" : "bad");
      const answerLine = !ok && q.kind === "choice" ? `<p>Đáp án đúng: <b>${esc(q.opts[q.answer])}</b></p>`
        : !ok && q.kind !== "choice" ? `<p>Đáp án đúng: <b>${esc(q.kind === "type" ? q.answers[0] : q.answer)}</b></p>` : "";
      fb.innerHTML = `<div><p class="fb-title">${ok ? pick(["Richtig! 🎉", "Sehr gut! 👏", "Super! ✨", "Genau! ✅"]) : "Chưa đúng, không sao 💪"}</p>
        ${note ? `<p>${note}</p>` : answerLine}
        ${q.explain ? `<p class="muted">${q.explain}</p>` : ""}</div>
        <div class="fb-act">${q.sayAfter ? speakBtn(q.sayAfter) : ""}<button class="btn" id="nextq">Tiếp tục ↵</button></div>`;
      $("#nextq").onclick = next;
      $("#nextq").focus({ preventScroll: true });
      fb.scrollIntoView({ block: "nearest", behavior: "smooth" });
      sfx(ok ? "right" : "wrong");
      if (ok && q.sayAfter) { const my = idx; setTimeout(() => { if (my === idx && view.contains(fb)) say(q.sayAfter); }, S.sfx ? SFX_DELAY : 0); }
    }
    function next() { idx++; show(); }
    function finish() { stopQuizKeys(); onFinish({ correct, total: firstTotal, wrongList }); }
    show();
  }
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function resultScreen({ emoji, title, text, score, actions }) {
    view.innerHTML = `<div class="result"><div class="r-emoji">${emoji}</div><h1>${title}</h1>
      ${score != null ? `<div class="r-score">${score}%</div>` : ""}<p class="muted">${text}</p>
      <div class="r-actions">${actions}</div></div>`;
  }

  // ───────────── Luyện tập & kiểm tra ─────────────
  function viewPractice(u) {
    const vq = sample(u.vocab, 6).map((v, k) => vocabQ(v, u, ["meaning", "reverse", "article", "listen", "meaning", "reverse"][k]));
    const gq = sample(u.exercises, 4).map(exerciseQ);
    const qs = shuffle(vq.concat(gq));
    runQuiz({
      title: "Luyện tập", back: `#/unit/${u.id}`, questions: qs, mode: "practice",
      onAnswer: (q, ok, retry) => { if (ok && !retry) addXP(1); },
      onFinish: ({ correct, total }) => {
        U(u.id).practice = true; save();
        resultScreen({
          emoji: "💪", title: "Xong phần luyện tập!", score: null,
          text: `Lần đầu bạn đúng ${correct}/${total} câu, các câu sai đã được làm lại. Khi thấy tự tin, hãy làm bài kiểm tra để mở bài tiếp theo.`,
          actions: `<a class="btn" href="#/unit/${u.id}/test">Làm bài kiểm tra</a><button class="btn btn-ghost" onclick="location.reload()">Luyện thêm</button>`,
        });
      },
    });
  }
  function viewTest(u) {
    const types = ["meaning", "reverse", "article", "listen", "type", "type", "reverse"];
    const vq = sample(u.vocab, 7).map((v, k) => vocabQ(v, u, types[k]));
    const gq = sample(u.exercises, 5).map(exerciseQ);
    const qs = shuffle(vq.concat(gq));
    runQuiz({
      title: "Kiểm tra", back: `#/unit/${u.id}`, questions: qs, mode: "test",
      onAnswer: (q, ok) => { if (ok) addXP(1); },
      onFinish: ({ correct, total, wrongList }) => {
        const pct = Math.round((correct / total) * 100);
        const st = U(u.id);
        const pass = pct >= 80;
        const firstPass = pass && !st.passed;
        st.best = Math.max(st.best, pct);
        if (pass) {
          st.passed = true;
          if (!st.vocab) { st.vocab = true; addCards(u); }
          st.grammar = st.practice = true;
          if (firstPass) {
            addXP(10);
            if (S.newToday.day !== today()) S.newToday = { day: today(), n: 0 };
            S.newToday.n++;
          }
        }
        save();
        const i = unitIndex(u.id);
        const nextU = UNITS[i + 1];
        const review = wrongList.length ? `<details class="wordlist"><summary>Xem lại ${wrongList.length} câu sai</summary><ul>${wrongList.map((q) => `<li><span>${q.prompt.replace(/<br>/g, " ")}</span><b>${esc(q.kind === "choice" ? q.opts[q.answer] : q.kind === "type" ? q.answers[0] : q.answer)}</b></li>`).join("")}</ul></details>` : "";
        if (pass) sfx("win");
        resultScreen({
          emoji: pass ? "🏆" : "🌱",
          title: pass ? "Bestanden! Bạn đã qua bài" : pct >= 50 ? "Gần được rồi!" : "Cần ôn thêm một chút",
          score: pct,
          text: pass
            ? `${correct}/${total} câu đúng.${nextU ? ` Bài “${esc(nextU.title)}” đã mở.` : ""} Từ vựng của bài đã vào lịch ôn tập.${firstPass ? " +10 điểm thưởng." : ""}`
            : `${correct}/${total} câu đúng. Cần từ 80% để qua. Hãy xem lại từ vựng hoặc ngữ pháp, luyện thêm một lượt rồi thử lại.`,
          actions: (pass && nextU ? `<a class="btn" href="#/unit/${nextU.id}">Sang bài tiếp</a>` : pass ? `<a class="btn" href="#/">Về lộ trình</a>` : `<a class="btn" href="#/unit/${u.id}/practice">Luyện thêm</a>`)
            + `<a class="btn btn-ghost" href="#/unit/${u.id}">Về bài học</a>` + review,
        });
      },
    });
  }

  // ───────────── Ôn tập ─────────────
  function viewReview() {
    setActiveNav("review");
    const keys = dueKeys().sort((a, b) => S.cards[a].due - S.cards[b].due).slice(0, 20);
    const total = Object.keys(S.cards).length;
    if (!keys.length) {
      const upcoming = Object.values(S.cards).map((c) => c.due).filter((d) => d > today()).sort((a, b) => a - b)[0];
      view.innerHTML = `<div class="result"><div class="r-emoji">${total ? "😌" : "📭"}</div>
        <h1>${total ? "Không có gì cần ôn lúc này" : "Chưa có từ nào để ôn"}</h1>
        <p class="muted">${total ? `Bạn đã ôn hết từ đến hạn. Lượt ôn tiếp theo: ${upcoming === today() + 1 ? "ngày mai" : `sau ${upcoming - today()} ngày`}. Não cần thời gian để quên một chút, khi đó ôn lại mới nhớ lâu.` : "Học xong phần “Học từ mới” của một bài, từ vựng sẽ tự vào đây và hệ thống nhắc bạn ôn đúng lúc."}</p>
        <div class="r-actions"><a class="btn" href="#/">Về lộ trình</a></div></div>`;
      return;
    }
    const qs = shuffle(keys).map((k) => {
      const { v, u } = vocabByKey[k];
      const c = S.cards[k];
      const type = c.reps <= 1 ? pick(["meaning", "listen"]) : c.reps === 2 ? pick(["reverse", "article"]) : pick(["type", "reverse", "type"]);
      return vocabQ(v, u, type);
    });
    runQuiz({
      title: "Ôn tập", back: "#/", questions: qs, mode: "review",
      onAnswer: (q, ok, retry) => { if (!retry) { grade(q.key, ok); if (ok) addXP(1); } },
      onFinish: ({ correct, total }) => {
        const left = dueKeys().length;
        resultScreen({
          emoji: "🧠", title: "Ôn xong!", score: Math.round((correct / total) * 100),
          text: `Nhớ được ${correct}/${total} từ ngay lần đầu. Từ nhớ tốt sẽ được hẹn ôn thưa dần (1 → 3 → 7 → 20 ngày…), từ quên sẽ quay lại sớm.${left ? ` Còn ${left} từ đến hạn.` : ""}`,
          actions: left ? `<a class="btn" href="#/review" onclick="setTimeout(()=>location.reload())">Ôn tiếp ${left} từ</a><a class="btn btn-ghost" href="#/">Về lộ trình</a>` : `<a class="btn" href="#/">Về lộ trình</a>`,
        });
      },
    });
  }

  // ───────────── Tiến độ & cài đặt ─────────────
  function viewStats() {
    setActiveNav("stats");
    const cards = Object.values(S.cards);
    const strong = cards.filter((c) => c.ivl >= 7).length;
    const days = [...Array(7)].map((_, k) => today() - 6 + k);
    const max = Math.max(S.goal, ...days.map((d) => S.xp[d] || 0));
    const wd = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    const bars = days.map((d) => {
      const x = S.xp[d] || 0;
      const date = new Date(d * DAY);
      return `<div class="bar" title="${x} điểm"><i style="height:${(x / max) * 100}%" class="${x >= S.goal ? "met" : ""}"></i><span>${d === today() ? "Nay" : wd[date.getUTCDay()]}</span></div>`;
    }).join("");
    view.innerHTML = `
      <h1>Tiến độ của bạn</h1>
      <div class="stats-row">
        <div class="stat"><b>${streakNow()}</b><span>ngày liên tiếp</span></div>
        <div class="stat"><b>${cards.length}</b><span>từ đã học</span></div>
        <div class="stat"><b>${strong}</b><span>từ nhớ chắc (≥ 7 ngày)</span></div>
      </div>
      <div class="panel"><h3>7 ngày qua</h3><div class="bars" style="--goal:${S.goal / max}">${bars}</div><p class="muted small">Vạch ngang là mục tiêu ngày. Học đều mỗi ngày quan trọng hơn học nhiều một lúc.</p></div>
      <div class="panel"><h3>Mục tiêu mỗi ngày</h3>
        <div class="goal-opts">${[[10, "Nhẹ nhàng", "~5 phút"], [20, "Vừa phải", "~10 phút"], [30, "Chăm chỉ", "~15 phút"], [50, "Tăng tốc", "~25 phút"]].map(([g, n, t]) => `<button class="goal ${S.goal === g ? "on" : ""}" data-g="${g}"><b>${n}</b><span>${g} điểm · ${t}</span></button>`).join("")}</div>
        <p class="muted small">Mỗi câu đúng được 1 điểm, qua một bài kiểm tra được thêm 10 điểm.</p></div>
      <div class="panel"><h3>Dữ liệu học</h3>
        <p class="muted small">${Cloud.user ? "Tiến độ được lưu trên trình duyệt này và tự đồng bộ với tài khoản của bạn." : `Tiến độ được lưu ngay trên trình duyệt này, không cần tài khoản. Muốn chuyển sang máy khác, ${Cloud.enabled ? `hãy <a href="#/account">đăng nhập</a> hoặc ` : ""}xuất file rồi nhập ở máy kia.`}</p>
        <div class="r-actions left"><button class="btn btn-ghost btn-sm" id="exp">⬇️ Xuất tiến độ</button><label class="btn btn-ghost btn-sm">⬆️ Nhập tiến độ<input type="file" id="imp" accept="application/json" hidden></label><button class="btn btn-ghost btn-sm danger" id="reset">Xóa hết, học lại từ đầu</button></div>
        <p class="small" id="dmsg" role="status"></p></div>`;
    view.querySelectorAll(".goal").forEach((b) => (b.onclick = () => { S.goal = +b.dataset.g; touchSettings(); save(); renderTopbar(); viewStats(); }));
    $("#exp").onclick = () => {
      const blob = new Blob([JSON.stringify(S)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob); a.download = `hallo-deutsch-tien-do-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    $("#imp").onchange = (e) => {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { const d = JSON.parse(t); if (!d.cards || !d.units) throw 0; S = Object.assign(freshState(), d); S.profile = Object.assign(freshState().profile, S.profile); save(); renderTopbar(); viewStats(); $("#dmsg").textContent = "Đã nhập tiến độ ✓"; })
        .catch(() => { $("#dmsg").textContent = "File không hợp lệ."; });
    };
    let armed = false;
    $("#reset").onclick = (e) => {
      if (!armed) { armed = true; e.target.textContent = "Bấm lần nữa để xác nhận xóa"; return; }
      S = freshState();
      if (Cloud.user) { save(true); Cloud.replaceRemote(); } else save();
      renderTopbar(); go("#/");
    };
  }

  // ───────────── Tài khoản & hồ sơ học tập ─────────────
  const LEVELS = [["A1", "A1 · Khởi đầu"], ["A2", "A2 · Sơ cấp"], ["B1", "B1 · Trung cấp (thường cần cho định cư, làm việc)"], ["B2", "B2 · Trung cao (thường cần cho du học)"]];
  function syncText() {
    const st = Cloud.status;
    const when = Cloud.lastSync ? Cloud.lastSync.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" }) : "";
    return st === "syncing" ? "⏳ Đang đồng bộ…" : st === "synced" ? `✅ Đã đồng bộ${when ? ` lúc ${when}` : ""}` : st === "offline" ? "📴 Đang ngoại tuyến. Tiến độ vẫn lưu trên máy và sẽ đồng bộ khi có mạng." : st === "error" ? `⚠️ Chưa đồng bộ được: ${esc(Cloud.lastError)}` : "";
  }
  let accShown = ""; // trạng thái đăng nhập lúc vẽ trang tài khoản
  function accountBox() {
    if (!Cloud.enabled) return "";
    const st = Cloud.status;
    const u = Cloud.user;
    if (st === "loading") return `<div class="panel"><h3>Tài khoản</h3><p class="muted">Đang tải…</p></div>`;
    if (!u) {
      return `<div class="panel acc-panel"><h3>Đăng nhập (không bắt buộc)</h3>
        <ul class="acc-why"><li>☁️ Tiến độ được lưu trên tài khoản, không lo mất khi xóa dữ liệu trình duyệt</li><li>💻📱 Học trên máy tính rồi học tiếp trên điện thoại</li><li>🎯 Mục tiêu và hồ sơ học tập đi theo bạn</li></ul>
        ${st === "error" ? `<p class="small danger">${esc(Cloud.lastError)}</p>` : ""}
        ${Cloud.google ? `<button class="btn acc-google" id="acc-google" type="button"><span class="g">G</span> Tiếp tục với Google</button><p class="acc-or"><span>hoặc dùng email</span></p>` : ""}
        <form id="acc-form" class="acc-form" novalidate>
          <label>Email<input type="email" id="acc-email" autocomplete="email" required placeholder="ban@email.com"></label>
          <label>Mật khẩu<input type="password" id="acc-pw" autocomplete="current-password" required minlength="6" placeholder="Ít nhất 6 ký tự"></label>
          <div class="r-actions left"><button class="btn btn-sm" type="submit" data-act="in">Đăng nhập</button><button class="btn btn-ghost btn-sm" type="submit" data-act="up">Tạo tài khoản mới</button></div>
        </form>
        <p class="small" id="acc-msg" role="status"></p>
        <p class="muted small">Tiến độ đang có trên máy này sẽ được gộp vào tài khoản, không mất gì. Không đăng nhập vẫn học đầy đủ như bình thường. App hoàn toàn miễn phí, không quảng cáo.</p></div>`;
    }
    return `<div class="panel acc-panel"><h3>Tài khoản</h3>
      <p>Đã đăng nhập: <b>${esc(u.email || "")}</b></p>
      <p class="small" id="acc-st">${syncText()}</p>
      <div class="r-actions left"><button class="btn btn-ghost btn-sm" id="acc-sync" type="button">🔄 Đồng bộ ngay</button><button class="btn btn-ghost btn-sm" id="acc-out" type="button">Đăng xuất</button><button class="btn btn-ghost btn-sm danger" id="acc-del" type="button">Xóa tài khoản</button></div>
      <p class="small" id="acc-msg" role="status"></p>
      <p class="muted small">Đăng xuất sẽ xóa tiến độ khỏi trình duyệt này (vẫn còn nguyên trên tài khoản), tiện khi dùng máy chung.</p></div>`;
  }
  const accKey = () => `${Cloud.status === "loading" ? "loading" : ""}|${(Cloud.user && Cloud.user.id) || ""}`;
  function viewAccount() {
    setActiveNav("account");
    accShown = accKey();
    const p = S.profile;
    const minDate = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    view.innerHTML = `
      <h1>${Cloud.enabled ? "Tài khoản & hồ sơ" : "Hồ sơ học tập"}</h1>
      ${accountBox()}
      <div class="panel"><h3>Hồ sơ học tập</h3>
        <form id="pf" class="acc-form">
          <label>Tên gọi<input id="pf-name" maxlength="40" value="${esc(p.name)}" placeholder="Ví dụ: Lan" autocomplete="nickname"></label>
          <label>Trình độ muốn đạt<select id="pf-level"><option value="">Chưa chọn</option>${LEVELS.map(([v, t]) => `<option value="${v}" ${p.level === v ? "selected" : ""}>${t}</option>`).join("")}</select></label>
          <label>Ngày thi dự kiến (nếu có)<input type="date" id="pf-date" min="${minDate}" value="${esc(p.examDate)}"></label>
          <div class="r-actions left"><button class="btn btn-sm" type="submit">Lưu hồ sơ</button><a class="btn btn-ghost btn-sm" href="#/stats">Đổi mục tiêu mỗi ngày (${S.goal} điểm)</a></div>
          <p class="small" id="pf-msg" role="status"></p>
        </form></div>`;
    $("#pf").onsubmit = (e) => {
      e.preventDefault();
      S.profile = { name: $("#pf-name").value.trim().slice(0, 40), level: $("#pf-level").value, examDate: $("#pf-date").value };
      touchSettings(); save(); renderTopbar();
      $("#pf-msg").textContent = "Đã lưu ✓";
    };
    const msg = (t, bad) => { const m = $("#acc-msg"); if (m) { m.textContent = t; m.classList.toggle("danger", !!bad); } };
    const busy = (on) => view.querySelectorAll(".acc-panel button").forEach((b) => (b.disabled = on));
    const g = $("#acc-google");
    if (g) g.onclick = () => { busy(true); msg("Đang chuyển sang Google…"); Cloud.signInGoogle().catch((e) => { busy(false); msg(e.message, true); }); };
    const f = $("#acc-form");
    if (f) f.onsubmit = async (e) => {
      e.preventDefault();
      const up = e.submitter && e.submitter.dataset.act === "up";
      const email = $("#acc-email").value.trim(), pw = $("#acc-pw").value;
      if (!/^\S+@\S+\.\S+$/.test(email)) return msg("Email không hợp lệ.", true);
      if (pw.length < 6) return msg("Mật khẩu cần ít nhất 6 ký tự.", true);
      busy(true); msg(up ? "Đang tạo tài khoản…" : "Đang đăng nhập…");
      try {
        if (up) { const r = await Cloud.signUpEmail(email, pw); if (r.needsConfirm) { busy(false); msg(`Đã gửi thư xác nhận tới ${email}. Mở thư, bấm liên kết rồi quay lại đây đăng nhập.`); } }
        else await Cloud.signInEmail(email, pw);
      } catch (err) { busy(false); msg(err.message, true); }
    };
    const sy = $("#acc-sync");
    if (sy) sy.onclick = () => Cloud.syncNow();
    const out = $("#acc-out");
    if (out) out.onclick = async () => {
      busy(true); msg("Đang lưu tiến độ lên tài khoản rồi đăng xuất…");
      try { await Cloud.signOut(); S = freshState(); save(true); renderTopbar(); toast("Đã đăng xuất. Tiến độ vẫn được lưu trên tài khoản."); viewAccount(); }
      catch (err) { busy(false); msg(err.message, true); }
    };
    let armed = false;
    const del = $("#acc-del");
    if (del) del.onclick = async () => {
      if (!armed) { armed = true; del.textContent = "Bấm lần nữa: xóa vĩnh viễn tài khoản và tiến độ"; return; }
      busy(true); msg("Đang xóa tài khoản…");
      try { await Cloud.deleteAccount(); S = freshState(); save(true); renderTopbar(); toast("Đã xóa tài khoản và toàn bộ tiến độ."); go("#/"); }
      catch (err) { busy(false); msg(err.message, true); }
    };
  }

  // ───────────── Điều hướng ─────────────
  function go(h) { if (location.hash === h) route(); else location.hash = h; }
  function route() {
    stopQuizKeys();
    stopSay();
    const parts = location.hash.replace(/^#\/?/, "").split("/").filter(Boolean);
    window.scrollTo(0, 0);
    if (parts[0] === "unit" && parts[1]) {
      const i = unitIndex(parts[1]);
      const u = UNITS[i];
      if (!u) return viewHome();
      const step = parts[2];
      if (!step) return viewUnit(u.id);
      if (!unlocked(i) && step !== "test") return viewUnit(u.id);
      setActiveNav("home");
      if (step === "vocab") return viewVocab(u);
      if (step === "grammar") return viewGrammar(u);
      if (step === "practice") return viewPractice(u);
      if (step === "test") return viewTest(u);
      return viewUnit(u.id);
    }
    if (parts[0] === "review") return viewReview();
    if (parts[0] === "stats") return viewStats();
    if (parts[0] === "account") return viewAccount();
    viewHome();
  }
  window.addEventListener("hashchange", route);
  $("#tb-sfx").onclick = () => { S.sfx = !S.sfx; touchSettings(); save(); renderTopbar(); if (S.sfx) sfx("right"); toast(S.sfx ? "🔔 Đã bật âm báo đúng/sai" : "🔕 Đã tắt âm báo đúng/sai"); };
  renderTopbar();
  route();

  // Đồng bộ tài khoản (nếu đã cấu hình app/config.js)
  const SAFE_VIEWS = /^#?\/?(|stats|account|unit\/[^/]+)$/; // không vẽ lại khi đang học/làm bài
  Cloud.onChange(() => {
    renderTopbar();
    if (/^#\/account/.test(location.hash)) {
      // Chỉ cập nhật dòng trạng thái nếu vẫn cùng người dùng, để không xóa chữ đang gõ.
      const st = $("#acc-st");
      if (st && accShown === accKey()) st.innerHTML = syncText(); else viewAccount();
    }
  });
  Cloud.init({
    getState: () => JSON.parse(JSON.stringify(S)),
    replaceState(next) {
      S = Object.assign(freshState(), next);
      S.profile = Object.assign(freshState().profile, S.profile);
      save(true);
      renderTopbar();
      if (SAFE_VIEWS.test(location.hash) && !/^#\/account/.test(location.hash)) route();
    },
  });
})();
