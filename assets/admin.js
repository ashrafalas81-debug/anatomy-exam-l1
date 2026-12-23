/* Admin results page — all quizzes in one dashboard, each one separated. */
(function () {
  const CFG = window.EXAM_CONFIG;
  const KEY = "exam_admin_session";
  const $ = (id) => document.getElementById(id);

  /* Quiz 1, Quiz 2, … in the order they are declared in config.js */
  const QUIZZES = Object.keys(CFG.QUIZZES || {}).map((code) => CFG.QUIZZES[code]);
  const quizOf = (code) => (CFG.QUIZZES || {})[code] || null;
  const quizLabel = (code) => {
    const q = quizOf(code);
    return q ? q.label : code ? `Code ${code}` : "—";
  };
  const quizClass = (code) => {
    const q = quizOf(code);
    return q ? q.key : "other";
  };

  let activeQuiz = "all"; // "all" or an access code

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
      const msg = data.error_description || data.msg || data.message || "Wrong email or password";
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
    const url = `${CFG.SUPABASE_URL}/rest/v1/exam_attempts?select=id,student_name,phone_country,phone_number,score,total,duration_seconds,exam_code,created_at&order=created_at.desc&limit=2000`;
    const res = await fetch(url, {
      headers: { apikey: CFG.SUPABASE_KEY, Authorization: `Bearer ${s.access_token}` }
    });
    if (res.status === 401) { setSession(null); throw new Error("session expired"); }
    if (!res.ok) throw new Error(`Could not load the results (${res.status})`);
    return res.json();
  }

  // ---------- render ----------
  let allRows = [];

  function fmtDate(iso) {
    const d = new Date(iso);
    return d.toLocaleString("en-GB", {
      day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit"
    });
  }
  function fmtDur(sec) {
    if (!sec && sec !== 0) return "—";
    const m = Math.floor(sec / 60), s = sec % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function rowsFor(code) {
    if (code === "all") return allRows;
    if (code === "other") return allRows.filter((r) => !quizOf(r.exam_code || ""));
    return allRows.filter((r) => (r.exam_code || "") === code);
  }
  function avgOf(rows) {
    return rows.length ? rows.reduce((a, r) => a + r.score, 0) / rows.length : 0;
  }
  function passRateOf(rows) {
    return rows.length
      ? Math.round((rows.filter((r) => (r.score / r.total) * 100 >= CFG.PASS_PERCENT).length / rows.length) * 100)
      : 0;
  }
  function studentCount(rows) {
    return new Set(rows.map((r) => (r.student_name || "").trim().toLowerCase())).size;
  }

  /* One card per quiz, always visible, so both quizzes read separately at a glance. */
  function renderOverview() {
    const box = $("quiz-overview");
    if (!box) return;
    const unknown = allRows.filter((r) => !quizOf(r.exam_code || ""));
    const cards = QUIZZES.map((q) => {
      const rows = rowsFor(q.code);
      return `<button type="button" class="qo-card ${activeQuiz === q.code ? "active" : ""}" data-quiz="${esc(q.code)}">
        <div class="qo-top">
          <span class="qbadge ${esc(q.key)}">${esc(q.label)}</span>
          <span class="qo-code">code ${esc(q.code)}</span>
        </div>
        <div class="qo-title">${esc(q.short)} · ${esc(q.title)}</div>
        <div class="qo-stats">
          <span><b>${rows.length}</b> ${rows.length === 1 ? "attempt" : "attempts"}</span>
          <span><b>${studentCount(rows)}</b> ${studentCount(rows) === 1 ? "student" : "students"}</span>
          <span>avg <b>${rows.length ? avgOf(rows).toFixed(1) : "—"}</b>/${rows.length ? rows[0].total : 15}</span>
          <span>pass <b>${rows.length ? passRateOf(rows) + "%" : "—"}</b></span>
        </div>
      </button>`;
    });
    if (unknown.length) {
      cards.push(`<button type="button" class="qo-card ${activeQuiz === "other" ? "active" : ""}" data-quiz="other">
        <div class="qo-top"><span class="qbadge other">Other</span></div>
        <div class="qo-title">Submissions under an older or unknown code</div>
        <div class="qo-stats"><span><b>${unknown.length}</b> ${unknown.length === 1 ? "attempt" : "attempts"}</span></div>
      </button>`);
    }
    box.innerHTML = cards.join("");
    box.querySelectorAll(".qo-card").forEach((el) => {
      el.addEventListener("click", () => {
        activeQuiz = el.getAttribute("data-quiz");
        renderAll();
      });
    });
  }

  function renderTabs() {
    const box = $("quiz-tabs");
    if (!box) return;
    const items = [{ code: "all", label: "All results" }].concat(
      QUIZZES.map((q) => ({ code: q.code, label: q.label }))
    );
    box.innerHTML = items.map((it) =>
      `<button type="button" class="tab ${activeQuiz === it.code ? "active" : ""}" data-quiz="${esc(it.code)}">${esc(it.label)}
        <span class="tab-count">${rowsFor(it.code).length}</span>
      </button>`
    ).join("");
    box.querySelectorAll(".tab").forEach((el) => {
      el.addEventListener("click", () => {
        activeQuiz = el.getAttribute("data-quiz");
        renderAll();
      });
    });
  }

  function renderStats(rows) {
    const total = rows.length;
    $("s-attempts").textContent = total;
    $("s-students").textContent = studentCount(rows);
    $("s-avg").textContent = total ? avgOf(rows).toFixed(1) : "—";
    $("s-pass").textContent = total ? `${passRateOf(rows)}%` : "—";
    const scope = $("stats-scope");
    if (scope) {
      const q = quizOf(activeQuiz);
      scope.textContent = q
        ? `${q.label} · ${q.short} · code ${q.code}`
        : activeQuiz === "other"
          ? "Submissions under an older or unknown code"
          : "All quizzes together";
    }
  }

  function renderTable(rows) {
    const tbody = $("rows");
    const cards = $("cards");
    tbody.innerHTML = "";
    cards.innerHTML = "";

    if (!rows.length) {
      $("empty").style.display = "block";
      $("empty").textContent = allRows.length
        ? "No results match that search."
        : "No attempts yet. Send the link to your students and their results will appear here.";
      return;
    }
    $("empty").style.display = "none";

    rows.forEach((r, i) => {
      const pct = Math.round((r.score / r.total) * 100);
      const pass = pct >= CFG.PASS_PERCENT;
      const phone = `${r.phone_country || ""} ${r.phone_number || ""}`.trim();
      const qLabel = quizLabel(r.exam_code || "");
      const qCls = quizClass(r.exam_code || "");

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="td-num">${i + 1}</td>
        <td><span class="qbadge ${esc(qCls)}">${esc(qLabel)}</span></td>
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
        <div class="m-card-meta"><span class="qbadge ${esc(qCls)}">${esc(qLabel)}</span></div>
        <div class="m-card-meta">${esc(phone)}</div>
        <div class="m-card-meta">${fmtDate(r.created_at)} · ${fmtDur(r.duration_seconds)}</div>`;
      cards.appendChild(card);
    });
  }

  function visibleRows() {
    const q = $("search").value.trim().toLowerCase();
    let rows = rowsFor(activeQuiz);
    if (q) {
      rows = rows.filter((r) =>
        (r.student_name || "").toLowerCase().includes(q) ||
        (r.phone_number || "").includes(q) ||
        `${r.phone_country || ""}${r.phone_number || ""}`.includes(q)
      );
    }
    return rows;
  }

  function renderAll() {
    renderOverview();
    renderTabs();
    renderStats(rowsFor(activeQuiz));
    renderTable(visibleRows());
  }

  function toCsv(rows) {
    const head = ["Quiz", "Code", "Name", "Country code", "Number", "Score", "Out of", "Percent", "Time (s)", "Date"];
    const lines = [head.join(",")];
    rows.forEach((r) => {
      const pct = Math.round((r.score / r.total) * 100);
      const vals = [quizLabel(r.exam_code || ""), r.exam_code || "", r.student_name, r.phone_country, r.phone_number, r.score, r.total, pct, r.duration_seconds, new Date(r.created_at).toISOString()];
      lines.push(vals.map((v) => `"${String(v == null ? "" : v).replace(/"/g, '""')}"`).join(","));
    });
    return "\uFEFF" + lines.join("\r\n");
  }

  // ---------- load ----------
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
      renderAll();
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
    $("admin-who").textContent = `Signed in as: ${email || ""}`;
  }

  // ---------- events ----------
  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const err = $("login-error");
    err.classList.remove("show");
    const email = $("admin-email").value.trim();
    const pass = $("admin-pass").value;
    const btn = $("login-btn");
    btn.disabled = true;
    btn.textContent = "Signing in…";
    try {
      const s = await signIn(email, pass);
      setSession(s);
      $("admin-pass").value = "";
      await load();
    } catch (ex) {
      err.textContent = "Could not sign in: " + ex.message;
      err.classList.add("show");
    } finally {
      btn.disabled = false;
      btn.textContent = "Sign in";
    }
  });

  $("logout-btn").addEventListener("click", () => {
    setSession(null);
    allRows = [];
    showLogin();
  });
  $("refresh-btn").addEventListener("click", () => load());
  $("search").addEventListener("input", () => renderTable(visibleRows()));
  $("csv-btn").addEventListener("click", () => {
    const rows = visibleRows();
    const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    const scope = activeQuiz === "all" ? "all" : activeQuiz === "other" ? "other" : activeQuiz;
    a.href = URL.createObjectURL(blob);
    a.download = `anatomy-quiz-results-${scope}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  });

  load();
})();
