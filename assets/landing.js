/* Landing page — shared by every quiz. The page sets window.PAGE_QUIZ_CODE. */
(function () {
  const CFG = window.EXAM_CONFIG;
  const pageQuiz = window.examQuizByCode(window.PAGE_QUIZ_CODE) || window.examQuizByCode(CFG.EXAM_CODE);

  const COUNTRIES = [
    { code: "+20",  iso: "EG", name: "Egypt" },
    { code: "+966", iso: "SA", name: "Saudi Arabia" },
    { code: "+218", iso: "LY", name: "Libya" },
    { code: "+971", iso: "AE", name: "United Arab Emirates" },
    { code: "+965", iso: "KW", name: "Kuwait" },
    { code: "+974", iso: "QA", name: "Qatar" },
    { code: "+973", iso: "BH", name: "Bahrain" },
    { code: "+968", iso: "OM", name: "Oman" },
    { code: "+962", iso: "JO", name: "Jordan" },
    { code: "+961", iso: "LB", name: "Lebanon" },
    { code: "+970", iso: "PS", name: "Palestine" },
    { code: "+964", iso: "IQ", name: "Iraq" },
    { code: "+963", iso: "SY", name: "Syria" },
    { code: "+967", iso: "YE", name: "Yemen" },
    { code: "+249", iso: "SD", name: "Sudan" },
    { code: "+212", iso: "MA", name: "Morocco" },
    { code: "+213", iso: "DZ", name: "Algeria" },
    { code: "+216", iso: "TN", name: "Tunisia" },
    { code: "+90",  iso: "TR", name: "Turkey" },
    { code: "+44",  iso: "GB", name: "United Kingdom" },
    { code: "+1",   iso: "US", name: "USA / Canada" },
    { code: "+49",  iso: "DE", name: "Germany" }
  ];

  const sel = document.getElementById("country");
  COUNTRIES.forEach((c) => {
    const o = document.createElement("option");
    o.value = c.code;
    o.textContent = `${c.code} · ${c.name}`;
    if (c.iso === "EG") o.selected = true;
    sel.appendChild(o);
  });

  const wa = document.getElementById("wa-link");
  wa.href = `https://wa.me/${CFG.WHATSAPP}?text=${encodeURIComponent(`Hello Dr. Ashraf, I have a question about the ${pageQuiz.label} (${pageQuiz.short})`)}`;

  const form = document.getElementById("entry-form");
  const errBox = document.getElementById("form-error");
  const btn = document.getElementById("start-btn");

  const showError = (msg) => {
    errBox.textContent = msg;
    errBox.classList.add("show");
    errBox.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const clearError = () => errBox.classList.remove("show");

  try {
    const saved = JSON.parse(sessionStorage.getItem("exam_student") || "null");
    if (saved && saved.name) {
      document.getElementById("name").value = saved.name;
      document.getElementById("phone").value = saved.phone || "";
      if (saved.country) sel.value = saved.country;
    }
  } catch (e) {}

  document.getElementById("code").addEventListener("input", clearError);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    clearError();

    const code = document.getElementById("code").value.replace(/\s/g, "");
    const name = document.getElementById("name").value.trim();
    const phone = document.getElementById("phone").value.replace(/[^\d]/g, "");
    const country = sel.value;

    const quiz = window.examQuizByCode(code);
    if (!quiz) {
      return showError("That access code is not right. Check the code you were given.");
    }
    if (name.length < 3) {
      return showError("Please type your full name (at least 3 letters).");
    }
    if (phone.length < 7 || phone.length > 15) {
      return showError("That number does not look right. Type it without the country code.");
    }

    const student = { name, phone, country, quiz: quiz.key, code: quiz.code, startedAt: Date.now() };
    sessionStorage.setItem("exam_student", JSON.stringify(student));
    sessionStorage.setItem("exam_quiz_code", quiz.code);
    sessionStorage.removeItem("exam_answers");
    sessionStorage.removeItem("exam_deadline");
    sessionStorage.removeItem("exam_result");

    btn.disabled = true;
    btn.textContent = "Opening the exam…";
    window.location.href = "exam.html";
  });
})();
