/* شاشة الامتحان */
(function () {
  const CFG = window.EXAM_CONFIG;
  const QS = window.EXAM_QUESTIONS;
  const TOTAL = QS.length;
  const DURATION_MS = CFG.DURATION_MINUTES * 60 * 1000;

  const student = (() => {
    try { return JSON.parse(sessionStorage.getItem("exam_student") || "null"); } catch (e) { return null; }
  })();
  if (!student || !student.name) { window.location.replace("index.html"); return; }

  document.getElementById("student-name-line").textContent = student.name;

  // ---------- الحالة ----------
  let answers = (() => {
    try {
      const a = JSON.parse(sessionStorage.getItem("exam_answers") || "[]");
      return Array.isArray(a) && a.length === TOTAL ? a : new Array(TOTAL).fill(null);
    } catch (e) { return new Array(TOTAL).fill(null); }
  })();

  let deadline = Number(sessionStorage.getItem("exam_deadline") || 0);
  if (!deadline || deadline < Date.now() - 1000) {
    deadline = Date.now() + DURATION_MS;
    sessionStorage.setItem("exam_deadline", String(deadline));
  }
  if (!student.startedAt) student.startedAt = deadline - DURATION_MS;

  let current = 0;
  let submitted = false;

  const $ = (id) => document.getElementById(id);
  const arabicNum = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);
  const LETTERS = ["A", "B", "C", "D", "E"];

  // ---------- الرسم ----------
  function renderNavigator() {
    const nav = $("navigator");
    nav.innerHTML = "";
    for (let i = 0; i < TOTAL; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nav-dot" + (i === current ? " current" : answers[i] != null ? " done" : "");
      b.textContent = arabicNum(i + 1);
      b.setAttribute("aria-label", `سؤال ${i + 1}`);
      b.addEventListener("click", () => { current = i; render(); });
      nav.appendChild(b);
    }
  }

  function renderQuestion() {
    const q = QS[current];
    $("q-count").textContent = `سؤال ${arabicNum(current + 1)} من ${arabicNum(TOTAL)}`;
    $("q-topic").textContent = q.topic;
    $("q-stem").textContent = q.stem;

    const box = $("options");
    box.innerHTML = "";
    q.options.forEach((text, idx) => {
      const label = document.createElement("label");
      label.className = "option" + (answers[current] === idx ? " sel" : "");
      label.innerHTML = `
        <input type="radio" name="q${current}" value="${idx}" ${answers[current] === idx ? "checked" : ""}>
        <span class="opt-key">${LETTERS[idx]}</span>
        <span class="opt-txt"></span>`;
      label.querySelector(".opt-txt").textContent = text;
      label.addEventListener("click", () => choose(idx));
      box.appendChild(label);
    });
  }

  function renderActions() {
    $("prev-btn").disabled = current === 0;
    const last = current === TOTAL - 1;
    $("next-btn").style.display = last ? "none" : "inline-flex";
    $("submit-btn").style.display = last ? "inline-flex" : "none";
  }

  function renderProgress() {
    const answered = answers.filter((a) => a != null).length;
    $("progress").style.width = `${(answered / TOTAL) * 100}%`;
  }

  function render() {
    renderNavigator();
    renderQuestion();
    renderActions();
    renderProgress();
  }

  function choose(idx) {
    answers[current] = idx;
    sessionStorage.setItem("exam_answers", JSON.stringify(answers));
    render();
  }

  // ---------- المؤقت ----------
  let timerId = null;
  function tick() {
    const left = deadline - Date.now();
    if (left <= 0) {
      $("timer-text").textContent = "00:00";
      stopTimer();
      if (!submitted) submit(true);
      return;
    }
    const m = Math.floor(left / 60000);
    const s = Math.floor((left % 60000) / 1000);
    $("timer-text").textContent = `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    const t = $("timer");
    t.classList.toggle("warn", left <= 5 * 60000 && left > 60000);
    t.classList.toggle("danger", left <= 60000);
  }
  function startTimer() { tick(); timerId = setInterval(tick, 1000); }
  function stopTimer() { if (timerId) clearInterval(timerId); timerId = null; }

  // ---------- التسليم ----------
  async function saveAttempt(payload) {
    const res = await fetch(`${CFG.SUPABASE_URL}/rest/v1/exam_attempts`, {
      method: "POST",
      headers: {
        apikey: CFG.SUPABASE_KEY,
        Authorization: `Bearer ${CFG.SUPABASE_KEY}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`${res.status} ${txt}`);
    }
  }

  async function submit(auto) {
    if (submitted) return;
    if (!auto) {
      const left = answers.filter((a) => a == null).length;
      const msg = left > 0
        ? `لسه فيه ${left} سؤال من غير إجابة. تسلّم كده؟`
        : "تأكد إنك راجعت كل الأسئلة. تسلّم الامتحان؟";
      if (!confirm(msg)) return;
    }
    submitted = true;
    stopTimer();
    window.onbeforeunload = null;

    const score = QS.reduce((acc, q, i) => acc + (answers[i] === q.answer ? 1 : 0), 0);
    const duration = Math.max(1, Math.round((Date.now() - student.startedAt) / 1000));

    const payload = {
      student_name: student.name,
      phone_country: student.country || "+20",
      phone_number: student.phone,
      score,
      total: TOTAL,
      duration_seconds: duration,
      answers,
      exam_code: CFG.EXAM_CODE,
      user_agent: navigator.userAgent.slice(0, 300)
    };

    let saved = true;
    try {
      await saveAttempt(payload);
    } catch (err) {
      saved = false;
      console.error("save failed", err);
      try { localStorage.setItem("exam_pending", JSON.stringify(payload)); } catch (e) {}
    }

    const result = { score, total: TOTAL, duration, saved, answers: answers.slice() };
    sessionStorage.setItem("exam_result", JSON.stringify(result));
    sessionStorage.removeItem("exam_deadline");
    showResult(result);
  }

  // ---------- شاشة النتيجة ----------
  function showResult(result) {
    $("exam-area").style.display = "none";
    $("exam-bar").style.display = "none";
    const area = $("result-area");
    area.style.display = "block";

    const pct = Math.round((result.score / result.total) * 100);
    const passed = pct >= CFG.PASS_PERCENT;
    const R = 74, C = 2 * Math.PI * R;
    const offset = C * (1 - result.score / result.total);
    const color = passed ? "#0E7A63" : "#C0392B";
    const mm = Math.floor(result.duration / 60);
    const ss = result.duration % 60;

    area.innerHTML = `
      <div class="card result-hero" style="margin-top:26px">
        <div class="score-ring">
          <svg width="168" height="168" viewBox="0 0 168 168">
            <circle cx="84" cy="84" r="${R}" fill="none" stroke="#F0EDE5" stroke-width="13"/>
            <circle cx="84" cy="84" r="${R}" fill="none" stroke="${color}" stroke-width="13"
              stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${offset}"/>
          </svg>
          <div class="val">${result.score}<small>/${result.total}</small></div>
        </div>
        <h2>${passed ? "تمام، عدّيت 👏" : "محتاج تراجع المحاضرة"}</h2>
        <p>${passed
          ? `جبت <span dir="ltr">${pct}%</span> — نتيجة كويسة. شوف تحت الأسئلة اللي غلطت فيها.`
          : `جبت <span dir="ltr">${pct}%</span> — راجع الأسئلة اللي تحت، أغلبها من الـ Cases.`}</p>
        <div class="result-stats">
          <div class="rstat"><b>${pct}%</b><span>النسبة</span></div>
          <div class="rstat"><b>${mm}:${String(ss).padStart(2, "0")}</b><span>الوقت المستغرق</span></div>
          <div class="rstat"><b>${result.score}/${result.total}</b><span>الإجابات الصحيحة</span></div>
        </div>
        ${result.saved
          ? `<p class="note">تم تسجيل نتيجتك باسم <b>${escapeHtml(student.name)}</b>.</p>`
          : `<div class="error show" style="margin-top:18px;text-align:right">النتيجة مش متسجلة عند د. أشرف — النت مقطوع. صوّر الشاشة دي وابعتها له على واتساب.</div>
             <button class="btn btn-block" id="retry-save" type="button" style="margin-top:10px">حاول تسجّل النتيجة تاني</button>`}
        <a class="btn btn-wa btn-block" style="margin-top:12px" target="_blank" rel="noopener"
           href="https://wa.me/${CFG.WHATSAPP}?text=${encodeURIComponent(`مساء الخير دكتور أشرف، أنا ${student.name} خلصت امتحان المحاضرة الأولى وجبت ${result.score}/${result.total}`)}">
          كلم د. أشرف على واتساب
        </a>
      </div>

      <div class="review">
        <h3>مراجعة الأسئلة</h3>
        ${QS.map((q, i) => {
          const mine = result.answers[i];
          const ok = mine === q.answer;
          return `<div class="rev-item ${ok ? "ok" : "bad"}">
            <div class="rev-head">
              <span class="rev-badge">${ok ? "✓" : "✕"}</span>
              سؤال ${arabicNum(i + 1)} · ${escapeHtml(q.topic)}
            </div>
            <div class="rev-stem">${escapeHtml(q.stem)}</div>
            ${ok ? "" : `<div class="rev-line">إجابتك: <b>${mine == null ? "مفيش إجابة" : escapeHtml(q.options[mine])}</b></div>`}
            <div class="rev-line">الصح: <b>${escapeHtml(q.options[q.answer])}</b></div>
            <div class="rev-why">${escapeHtml(q.why)}</div>
          </div>`;
        }).join("")}
      </div>
    `;

    const retry = document.getElementById("retry-save");
    if (retry) {
      retry.addEventListener("click", async () => {
        const pending = localStorage.getItem("exam_pending");
        if (!pending) return;
        retry.disabled = true;
        retry.textContent = "بنسجّل…";
        try {
          await saveAttempt(JSON.parse(pending));
          localStorage.removeItem("exam_pending");
          retry.outerHTML = `<p class="note">تم التسجيل ✓</p>`;
        } catch (e) {
          retry.disabled = false;
          retry.textContent = "لسه مش راضي — جرب تاني";
        }
      });
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ---------- الأحداث ----------
  $("prev-btn").addEventListener("click", () => { if (current > 0) { current--; render(); } });
  $("next-btn").addEventListener("click", () => { if (current < TOTAL - 1) { current++; render(); } });
  $("submit-btn").addEventListener("click", () => submit(false));

  window.onbeforeunload = (e) => {
    if (!submitted) { e.preventDefault(); e.returnValue = ""; }
  };

  document.addEventListener("keydown", (e) => {
    if (submitted) return;
    if (e.key === "ArrowLeft" && current < TOTAL - 1) { current++; render(); }
    if (e.key === "ArrowRight" && current > 0) { current--; render(); }
    const n = ["1", "2", "3", "4"].indexOf(e.key);
    if (n >= 0) choose(n);
  });

  // لو الطالب رجع للصفحة بعد ما سلّم
  const done = sessionStorage.getItem("exam_result");
  if (done) {
    try { showResult(JSON.parse(done)); return; } catch (e) {}
  }

  render();
  startTimer();
})();
