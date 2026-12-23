/* Exam screen — one screen for every quiz; the quiz comes from the access code. */
(function () {
  const CFG = window.EXAM_CONFIG;
  const QUIZ = window.examQuizCurrent();
  const QS = window[QUIZ.questions] || [];
  const TOTAL = QS.length;
  const DURATION_MS = CFG.DURATION_MINUTES * 60 * 1000;

  const student = (() => {
    try { return JSON.parse(sessionStorage.getItem("exam_student") || "null"); } catch (e) { return null; }
  })();
  if (!student || !student.name || !TOTAL) { window.location.replace("index.html"); return; }

  document.title = `${QUIZ.label} — ${QUIZ.short}`;
  const titleEl = document.getElementById("quiz-title");
  if (titleEl) titleEl.textContent = `${QUIZ.label} — ${QUIZ.short}`;
  document.getElementById("student-name-line").textContent = student.name;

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
  const LETTERS = ["A", "B", "C", "D", "E"];

  function renderNavigator() {
    const nav = $("navigator");
    nav.innerHTML = "";
    for (let i = 0; i < TOTAL; i++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "nav-dot" + (i === current ? " current" : answers[i] != null ? " done" : "");
      b.textContent = i + 1;
      b.setAttribute("aria-label", `Question ${i + 1}`);
      b.addEventListener("click", () => { current = i; render(); });
      nav.appendChild(b);
    }
  }

  function renderQuestion() {
    const q = QS[current];
    $("q-count").textContent = `Question ${current + 1} of ${TOTAL}`;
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
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  }

  async function submit(auto) {
    if (submitted) return;
    if (!auto) {
      const left = answers.filter((a) => a == null).length;
      const msg = left > 0
        ? `You still have ${left} unanswered question${left > 1 ? "s" : ""}. Submit anyway?`
        : "Have you reviewed every question? Submit the exam?";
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
      exam_code: QUIZ.code,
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

    notifyDrAshraf({
      quiz: `${QUIZ.label} · ${QUIZ.short}`,
      name: student.name,
      phone: `${student.country || "+20"} ${student.phone}`,
      score,
      total: TOTAL,
      percent: Math.round((score / TOTAL) * 100),
      time: `${Math.floor(duration / 60)}:${String(duration % 60).padStart(2, "0")}`,
      date: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
    });

    const result = { score, total: TOTAL, duration, saved, answers: answers.slice() };
    sessionStorage.setItem("exam_result", JSON.stringify(result));
    sessionStorage.removeItem("exam_deadline");
    showResult(result);
  }

  // Email the result to Dr. Ashraf. Fire-and-forget: it can never block the student.
  function notifyDrAshraf(info) {
    if (!CFG.NOTIFY_URL) return;
    const body = JSON.stringify(info);
    try {
      const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
      if (navigator.sendBeacon && navigator.sendBeacon(CFG.NOTIFY_URL, blob)) return;
    } catch (e) {}
    try {
      fetch(CFG.NOTIFY_URL, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body,
        keepalive: true
      }).catch(() => {});
    } catch (e) {}
  }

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
        <h2>${passed ? "Well done, you passed" : "Time to review the lecture"}</h2>
        <p>${passed
          ? `You scored ${pct}%. Look through the questions you missed below.`
          : `You scored ${pct}%. Work through the questions below, most of them are cases.`}</p>
        <div class="result-stats">
          <div class="rstat"><b>${pct}%</b><span>Percentage</span></div>
          <div class="rstat"><b>${mm}:${String(ss).padStart(2, "0")}</b><span>Time taken</span></div>
          <div class="rstat"><b>${result.score}/${result.total}</b><span>Correct answers</span></div>
        </div>
        ${result.saved
          ? `<p class="note">Your result was saved as <b>${escapeHtml(student.name)}</b>.</p>`
          : `<div class="error show" style="margin-top:18px;text-align:left">Your result was not saved — the connection dropped. Take a screenshot of this screen and send it to Dr. Ashraf on WhatsApp.</div>
             <button class="btn btn-block" id="retry-save" type="button" style="margin-top:10px">Try saving again</button>`}
        <a class="btn btn-wa btn-block" style="margin-top:12px" target="_blank" rel="noopener"
           href="https://wa.me/${CFG.WHATSAPP}?text=${encodeURIComponent(`Hello Dr. Ashraf, I am ${student.name}. I finished the ${QUIZ.label} (${QUIZ.short}) and scored ${result.score}/${result.total}.`)}">
          Chat with Dr. Ashraf on WhatsApp
        </a>
      </div>

      <div class="review">
        <h3>Review your answers</h3>
        ${QS.map((q, i) => {
          const mine = result.answers[i];
          const ok = mine === q.answer;
          return `<div class="rev-item ${ok ? "ok" : "bad"}">
            <div class="rev-head">
              <span class="rev-badge">${ok ? "✓" : "✕"}</span>
              Question ${i + 1} · ${escapeHtml(q.topic)}
            </div>
            <div class="rev-stem">${escapeHtml(q.stem)}</div>
            ${ok ? "" : `<div class="rev-line">Your answer: <b>${mine == null ? "not answered" : escapeHtml(q.options[mine])}</b></div>`}
            <div class="rev-line">Correct answer: <b>${escapeHtml(q.options[q.answer])}</b></div>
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
        retry.textContent = "Saving…";
        try {
          await saveAttempt(JSON.parse(pending));
          localStorage.removeItem("exam_pending");
          retry.outerHTML = `<p class="note">Saved ✓</p>`;
        } catch (e) {
          retry.disabled = false;
          retry.textContent = "Still not saving — try again";
        }
      });
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  $("prev-btn").addEventListener("click", () => { if (current > 0) { current--; render(); } });
  $("next-btn").addEventListener("click", () => { if (current < TOTAL - 1) { current++; render(); } });
  $("submit-btn").addEventListener("click", () => submit(false));

  window.onbeforeunload = (e) => {
    if (!submitted) { e.preventDefault(); e.returnValue = ""; }
  };

  document.addEventListener("keydown", (e) => {
    if (submitted) return;
    if (e.key === "ArrowRight" && current < TOTAL - 1) { current++; render(); }
    if (e.key === "ArrowLeft" && current > 0) { current--; render(); }
    const n = ["1", "2", "3", "4"].indexOf(e.key);
    if (n >= 0) choose(n);
  });

  const done = sessionStorage.getItem("exam_result");
  if (done) {
    try { showResult(JSON.parse(done)); return; } catch (e) {}
  }

  render();
  startTimer();
})();
