/* Hallo Deutsch: đăng nhập và đồng bộ tiến độ qua Supabase (tùy chọn).
 * Không đăng nhập vẫn học bình thường, tiến độ nằm trong trình duyệt.
 * Đăng nhập thì tiến độ trên máy và trên tài khoản được GỘP lại (không mất bên nào), rồi tự đồng bộ. */
(function () {
  "use strict";
  const CFG = window.HD_CONFIG || {};
  const SDK_URL = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/dist/umd/supabase.js";
  const enabled = !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  const PUSH_DELAY = 4000;

  // ───────────── Gộp tiến độ của hai nơi (thuần, không phụ thuộc mạng) ─────────────
  const obj = (x) => (x && typeof x === "object" ? x : {});
  function mergeState(a, b) {
    a = obj(a); b = obj(b);
    const out = Object.assign({}, b, a); // trường lạ: ưu tiên máy này

    // Bài học: bước nào đã xong ở một nơi thì coi là xong.
    const units = {};
    new Set([...Object.keys(obj(a.units)), ...Object.keys(obj(b.units))]).forEach((id) => {
      const x = obj(obj(a.units)[id]), y = obj(obj(b.units)[id]);
      units[id] = {
        vocab: !!(x.vocab || y.vocab), grammar: !!(x.grammar || y.grammar), practice: !!(x.practice || y.practice),
        passed: !!(x.passed || y.passed), best: Math.max(x.best || 0, y.best || 0),
      };
    });
    out.units = units;

    // Thẻ từ: lấy bản được ôn gần nhất (t = thời điểm ôn), không có thì bản được ôn nhiều hơn.
    const cards = {};
    new Set([...Object.keys(obj(a.cards)), ...Object.keys(obj(b.cards))]).forEach((k) => {
      const x = obj(a.cards)[k], y = obj(b.cards)[k];
      if (!x || !y) { cards[k] = x || y; return; }
      const tx = x.t || 0, ty = y.t || 0;
      if (tx !== ty) cards[k] = tx > ty ? x : y;
      else {
        const nx = (x.reps || 0) + (x.lapses || 0), ny = (y.reps || 0) + (y.lapses || 0);
        cards[k] = nx !== ny ? (nx > ny ? x : y) : ((x.due || 0) >= (y.due || 0) ? x : y);
      }
    });
    out.cards = cards;

    // Điểm theo ngày: lấy số lớn hơn (cùng một ngày học trên hai máy thì không cộng trùng).
    const xp = {};
    new Set([...Object.keys(obj(a.xp)), ...Object.keys(obj(b.xp))]).forEach((d) => {
      xp[d] = Math.max(obj(a.xp)[d] || 0, obj(b.xp)[d] || 0);
    });
    out.xp = xp;

    const sa = obj(a.streak), sb = obj(b.streak);
    out.streak = (sa.last || 0) !== (sb.last || 0) ? ((sa.last || 0) > (sb.last || 0) ? sa : sb)
      : { last: sa.last ?? sb.last ?? null, count: Math.max(sa.count || 0, sb.count || 0) };

    const na = obj(a.newToday), nb = obj(b.newToday);
    out.newToday = (na.day || 0) !== (nb.day || 0) ? ((na.day || 0) > (nb.day || 0) ? na : nb)
      : { day: na.day ?? nb.day ?? null, n: Math.max(na.n || 0, nb.n || 0) };

    // Cài đặt (mục tiêu ngày, âm báo, hồ sơ): lấy bên đổi gần nhất.
    const newer = (a.settingsAt || 0) >= (b.settingsAt || 0) ? a : b;
    ["goal", "sfx", "profile", "settingsAt"].forEach((f) => { if (f in newer) out[f] = newer[f]; else if (f in a) out[f] = a[f]; else if (f in b) out[f] = b[f]; });
    return out;
  }

  // ───────────── Trạng thái ─────────────
  let sb = null, app = null, user = null, timer = null, syncing = null, again = false, pending = false;
  let status = enabled ? "loading" : "off"; // off | loading | guest | syncing | synced | offline | error
  let lastSync = null, lastError = "";
  const listeners = new Set();
  const emit = () => listeners.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
  const setStatus = (s, err) => { status = s; if (err !== undefined) lastError = err; emit(); };

  function loadSdk() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = SDK_URL; s.async = true; s.crossOrigin = "anonymous";
      s.onload = () => res(); s.onerror = () => rej(new Error("sdk"));
      document.head.appendChild(s);
    });
  }

  function cleanUrl() { // bỏ ?code=... sau khi đăng nhập Google
    const u = new URL(location.href);
    if (!u.searchParams.has("code") && !u.searchParams.has("error_description")) return;
    u.searchParams.delete("code"); u.searchParams.delete("error"); u.searchParams.delete("error_code"); u.searchParams.delete("error_description");
    history.replaceState(null, "", u.pathname + u.search + u.hash);
  }

  async function sync() {
    if (!sb || !user) return;
    if (syncing) { again = true; return syncing; }
    clearTimeout(timer);
    pending = false;
    syncing = (async () => {
      setStatus("syncing");
      try {
        const uid = user.id;
        const { data: row, error } = await sb.from("progress").select("data").eq("user_id", uid).maybeSingle();
        if (error) throw error;
        if (!user || user.id !== uid) return;
        const local = app.getState();
        const merged = row ? mergeState(local, row.data) : local;
        if (JSON.stringify(merged) !== JSON.stringify(local)) app.replaceState(merged);
        if (!row || JSON.stringify(merged) !== JSON.stringify(row.data)) {
          const { error: e2 } = await sb.from("progress").upsert({ user_id: uid, data: merged, updated_at: new Date().toISOString() });
          if (e2) throw e2;
        }
        lastSync = new Date();
        setStatus("synced", "");
      } catch (e) {
        console.warn("[sync]", e);
        pending = true;
        setStatus(navigator.onLine === false ? "offline" : "error", (e && e.message) || String(e));
      }
    })();
    try { await syncing; } finally {
      syncing = null;
      if (again) { again = false; schedule(); }
    }
  }

  function schedule() {
    if (!user) return;
    pending = true;
    clearTimeout(timer);
    timer = setTimeout(sync, PUSH_DELAY);
  }

  function onUser(u) {
    const prev = user && user.id;
    user = u || null;
    if (user) { if (prev !== user.id) sync(); else emit(); }
    else setStatus("guest");
  }

  async function init(api) {
    app = api;
    if (!enabled) return;
    try {
      await loadSdk();
      sb = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "pkce", storageKey: "hallo-deutsch:auth" },
      });
      sb.auth.onAuthStateChange((event, session) => {
        // Không gọi sb.* trực tiếp trong callback này (khuyến cáo của supabase-js), nên dời sang lượt sau.
        setTimeout(() => { cleanUrl(); onUser(session && session.user); }, 0);
      });
      const { data } = await sb.auth.getSession();
      cleanUrl();
      onUser(data.session && data.session.user);
    } catch (e) {
      console.warn("[auth]", e);
      setStatus("error", "Không tải được dịch vụ đăng nhập. Kiểm tra mạng rồi tải lại trang.");
      return;
    }
    document.addEventListener("visibilitychange", () => {
      if (!user) return;
      if (document.visibilityState === "hidden") { if (pending) sync(); } // lưu nốt trước khi đóng tab
      else sync(); // quay lại tab: lấy tiến độ mới từ máy khác
    });
    window.addEventListener("online", () => { if (user) sync(); });
  }

  // ───────────── Hành động cho giao diện ─────────────
  const VI_ERR = [
    [/invalid login credentials/i, "Sai email hoặc mật khẩu."],
    [/already registered|already been registered|user already exists/i, "Email này đã có tài khoản. Hãy chọn “Đăng nhập”."],
    [/password should be at least|password is too short|weak password/i, "Mật khẩu cần ít nhất 6 ký tự."],
    [/email not confirmed/i, "Email chưa được xác nhận. Hãy mở thư xác nhận trong hộp thư của bạn."],
    [/unable to validate email|invalid email|email address .* is invalid/i, "Email không hợp lệ."],
    [/rate limit|too many|security purposes/i, "Bạn thao tác quá nhanh. Đợi một chút rồi thử lại."],
    [/provider is not enabled|unsupported provider/i, "Đăng nhập Google chưa được bật."],
    [/signups? not allowed/i, "Hiện chưa mở đăng ký tài khoản mới."],
    [/failed to fetch|network/i, "Không kết nối được. Kiểm tra mạng rồi thử lại."],
  ];
  const vi = (e) => { const m = (e && e.message) || String(e); const hit = VI_ERR.find(([r]) => r.test(m)); return hit ? hit[1] : m; };
  const need = () => { if (!sb) throw new Error("Dịch vụ đăng nhập chưa sẵn sàng."); };

  const Cloud = {
    enabled,
    google: enabled && !!CFG.google,
    mergeState,
    init,
    schedule,
    syncNow: () => sync(),
    async replaceRemote() { // dùng khi người dùng chủ động "xóa hết, học lại": ghi đè thay vì gộp
      if (!sb || !user) return;
      clearTimeout(timer); pending = false;
      setStatus("syncing");
      const { error } = await sb.from("progress").upsert({ user_id: user.id, data: app.getState(), updated_at: new Date().toISOString() });
      if (error) { pending = true; setStatus("error", vi(error)); } else { lastSync = new Date(); setStatus("synced", ""); }
    },
    onChange: (f) => { listeners.add(f); return () => listeners.delete(f); },
    get user() { return user; },
    get status() { return status; },
    get lastSync() { return lastSync; },
    get lastError() { return lastError; },
    async signInGoogle() {
      need();
      const redirectTo = location.origin + location.pathname;
      const { error } = await sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
      if (error) throw new Error(vi(error));
    },
    async signInEmail(email, password) {
      need();
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw new Error(vi(error));
    },
    async signUpEmail(email, password) {
      need();
      const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: location.origin + location.pathname } });
      if (error) throw new Error(vi(error));
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error(vi({ message: "already registered" }));
      return { needsConfirm: !data.session };
    },
    async signOut() {
      need();
      for (let i = 0; i < 3 && (pending || syncing); i++) { // đẩy nốt thay đổi chưa lưu lên tài khoản
        await (syncing || sync());
        await new Promise((r) => setTimeout(r, 0));
      }
      clearTimeout(timer); pending = false;
      await sb.auth.signOut({ scope: "local" });
      onUser(null);
    },
    async deleteAccount() {
      need();
      const { error } = await sb.rpc("delete_my_account");
      if (error) throw new Error(vi(error));
      clearTimeout(timer); pending = false;
      await sb.auth.signOut({ scope: "local" }).catch(() => {});
      onUser(null);
    },
  };
  window.HDCloud = Cloud;
})();
