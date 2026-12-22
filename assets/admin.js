/* لوحة الأدمن */
(function () {
  const CFG = window.EXAM_CONFIG;
  const KEY = "exam_admin_session";
  const $ = (id) => document.getElementById(id);

  const arabicNum = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!s || !s.access_token) return null;
      return s;
    } catch (e) { return null; }
  }
  function setSession(s) {
    if (s) localStorage.setItem(KEY, JSON.stringify(s));
    else localStorage.removeItem(KEY);
  }

  async function signIn(email, password) {
    const res = await fetch(`${CFG.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: CFG.SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data.error_description || data.msg || data.message || "بيانات الدخول غلط";
      throw new Error(msg);
    }
    return {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in || 3600) * 1000,
      email: data.user ? data.user.email : email
    };
  }

  async function refresh(s) {
    const res = await fetch(`${CFG.SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST",
      headers: { apikey: CFG.SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    });
    if (!res.ok) throw new Error("session expired");
    const data = await res.json();
    const next = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in || 3600) * 1000,
      email: data.user ? data.user.email : s.email
    };
    setSession(next);
    return next;
  }

  async function ensureSession() {
    let s = getSession();
    if (!s) return null;
    if (s.expires_at && s.expires_at - Date.now() < 60000) {
      try { s = await refresh(s); } catch (e) { setSession(null); return null; }
    }
    return s;
  }

  async function fetchAttempts(s) {
    const url = `${CFG.SUPABASE_URL}/rest/v1/exam_attempts?select=id,student_name,phone_country,phone_number,score,total,duration_seconds,created_at&order=created_at.desc&limit=2000`;
    const res = await fetch(url, {
      headers: { apikey: CFG.SUPABASE_KEY, Authorization: `Bearer ${s.access_token}` }
    });
    if (res.status === 401) { setSession(null); throw new Error("session expired"); }
    if (!res.ok) throw new Error(`فشل تحميل النتائج (${res.status})`);
    return res.json();
  }

  // ---------- العرض ----------
  let allRows = [];

  function fmtDate(iso) {
    const d = new Date(iso);
    return d.toLocaleString("ar-EG", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
    });
  }
  function fmtDur(sec) {
    if (!sec && sec !== 0) return "—";
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderStats(rows) {
    const total = rows.length;
    const names = new Set(rows.map((r) => (r.student_name || "").trim().toLowerCase()));
    const avg = total ? (rows.reduce((a, r) => a + r.score, 0) / total) : 0;
    const pass = total ? Math.round((rows.filter((r) => (r.score / r.total) * 100 >= CFG.PASS_PERCENT).length / total) * 100) : 0;
    $("s-attempts").textContent = arabicNum(total);
    $("s-students").textContent = arabicNum(names.size);
    $("s-avg").textContent = total ? avg.toFixed(1).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : "—";
    $("s-pass").textContent = total ? `${arabicNum(pass)}%` : "—";
  }

  function renderTable(rows) {
    const tbody = $("rows");
    const cards = $("cards");
    tbody.innerHTML = "";
    cards.innerHTML = "";

    if (!rows.length) {
      $("empty").style.display = "block";
      $("empty").textContent = allRows.length
        ? "مفيش نتائج مطابقة للبحث."
        : "مفيش محاولات لسه. ابعت اللينك للطلاب وأول ما يسلّموا هتلاقيهم هنا.";
      return;
    }
    $("empty").style.display = "none";

    rows.forEach((r, i) => {
      const pct = Math.round((r.score / r.total) * 100);
      const pass = pct >= CFG.PASS_PERCENT;
      const phone = `${r.phone_country || ""} ${r.phone_number || ""}`.trim();

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="td-num">${i + 1}</td>
        <td>${esc(r.student_name)}</td>
        <td class="td-phone">${esc(phone)}</td>
        <td class="td-score ${pass ? "pass" : "fail"}">${r.score}/${r.total}</td>
        <td><span class="badge ${pass ? "pass" : "fail"}">${pct}%</span></td>
        <td class="td-num">${fmtDur(r.duration_seconds)}</td>
        <td style="font-size:13.5px;color:var(--ink-mute)">${fmtDate(r.created_at)}</td>`;
      tbody.appendChild(tr);

      const card = document.createElement("div");
      card.className = "m-card";
      card.innerHTML = `
        <div class="m-card-top">
          <span class="m-card-name">${esc(r.student_name)}</span>
          <span class="badge ${pass ? "pass" : "fail"}">${r.score}/${r.total} · ${pct}%</span>
        </div>
        <div class="m-card-meta">${esc(phone)}</div>
        <div class="m-card-meta">${fmtDate(r.created_at)} · ${fmtDur(r.duration_seconds)}</div>`;
      cards.appendChild(card);
    });
  }

  function applyFilter() {
    const q = $("search").value.trim().toLowerCase();
    const rows = !q ? allRows : allRows.filter((r) =>
      (r.student_name || "").toLowerCase().includes(q) ||
      (r.phone_number || "").includes(q) ||
      `${r.phone_country || ""}${r.phone_number || ""}`.includes(q)
    );
    renderTable(rows);
  }

  function toCsv(rows) {
    const head = ["الاسم", "كود الدولة", "الرقم", "الدرجة", "من", "النسبة", "الوقت (ث)", "التاريخ"];
    const lines = [head.join(",")];
    rows.forEach((r) => {
      const pct = Math.round((r.score / r.total) * 100);
      const vals = [r.student_name, r.phone_country, r.phone_number, r.score, r.total, pct, r.duration_seconds, new Date(r.created_at).toISOString()];
      lines.push(vals.map((v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  // ---------- التحميل ----------
  let currentSession = null;

  async function load() {
    $("loading").style.display = "block";
    $("empty").style.display = "none";
    try {
      const s = await ensureSession();
      if (!s) return showLogin();
      currentSession = s;
      const rows = await fetchAttempts(s);
      allRows = rows;
      $("loading").style.display = "none";
      renderStats(rows);
      applyFilter();
      showDash(s.email);
    } catch (e) {
      $("loading").style.display = "none";
      if (String(e.message).includes("expired")) return showLogin();
      $("empty").style.display = "block";
      $("empty").textContent = e.message;
    }
  }

  function showLogin() {
    $("login-view").style.display = "block";
    $("dash-view").style.display = "none";
    $("admin-email").value = CFG.ADMIN_EMAIL;
  }
  function showDash(email) {
    $("login-view").style.display = "none";
    $("dash-view").style.display = "block";
    $("admin-who").textContent = `داخل بصفة: ${email || ""}`;
  }

  // ---------- الأحداث ----------
  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("login-error");
    err.classList.remove("show");
    const email = $("admin-email").value.trim();
    const pass = $("admin-pass").value;
    const btn = $("login-btn");
    btn.disabled = true;
    btn.textContent = "بندخل…";
    try {
      const s = await signIn(email, pass);
      setSession(s);
      $("admin-pass").value = "";
      await load();
    } catch (ex) {
      err.textContent = "مش عارف أدخّلك: " + ex.message;
      err.classList.add("show");
    } finally {
      btn.disabled = false;
      btn.textContent = "دخول";
    }
  });

  $("logout-btn").addEventListener("click", () => {
    setSession(null);
    allRows = [];
    showLogin();
  });
  $("refresh-btn").addEventListener("click", () => load());
  $("search").addEventListener("input", applyFilter);
  $("csv-btn").addEventListener("click", () => {
    const q = $("search").value.trim().toLowerCase();
    const rows = !q ? allRows : allRows.filter((r) => (r.student_name || "").toLowerCase().includes(q));
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `anatomy-exam-l1-results-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  load();
})();
