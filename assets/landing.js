/* صفحة الدخول */
(function () {
  const CFG = window.EXAM_CONFIG;

  const COUNTRIES = [
    { code: "+20",  iso: "EG", name: "مصر" },
    { code: "+966", iso: "SA", name: "السعودية" },
    { code: "+218", iso: "LY", name: "ليبيا" },
    { code: "+971", iso: "AE", name: "الإمارات" },
    { code: "+965", iso: "KW", name: "الكويت" },
    { code: "+974", iso: "QA", name: "قطر" },
    { code: "+973", iso: "BH", name: "البحرين" },
    { code: "+968", iso: "OM", name: "عمان" },
    { code: "+962", iso: "JO", name: "الأردن" },
    { code: "+961", iso: "LB", name: "لبنان" },
    { code: "+970", iso: "PS", name: "فلسطين" },
    { code: "+964", iso: "IQ", name: "العراق" },
    { code: "+963", iso: "SY", name: "سوريا" },
    { code: "+967", iso: "YE", name: "اليمن" },
    { code: "+249", iso: "SD", name: "السودان" },
    { code: "+212", iso: "MA", name: "المغرب" },
    { code: "+213", iso: "DZ", name: "الجزائر" },
    { code: "+216", iso: "TN", name: "تونس" },
    { code: "+90",  iso: "TR", name: "تركيا" },
    { code: "+44",  iso: "GB", name: "بريطانيا" },
    { code: "+1",   iso: "US", name: "أمريكا/كندا" },
    { code: "+49",  iso: "DE", name: "ألمانيا" }
  ];

  const flag = (iso) =>
    iso.replace(/./g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)));

  const sel = document.getElementById("country");
  COUNTRIES.forEach((c, i) => {
    const o = document.createElement("option");
    o.value = c.code;
    o.textContent = `${c.code} · ${c.name}`;
    if (c.iso === "EG") o.selected = true;
    sel.appendChild(o);
  });

  const wa = document.getElementById("wa-link");
  wa.href = `https://wa.me/${CFG.WHATSAPP}?text=${encodeURIComponent("مساء الخير دكتور أشرف، عندي سؤال بخصوص امتحان المحاضرة الأولى")}`;

  const form = document.getElementById("entry-form");
  const errBox = document.getElementById("form-error");
  const btn = document.getElementById("start-btn");

  const showError = (msg) => {
    errBox.textContent = msg;
    errBox.classList.add("show");
    errBox.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const clearError = () => errBox.classList.remove("show");

  // لو الطالب داخل قبل كده في نفس التاب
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

    if (code !== CFG.EXAM_CODE) {
      return showError("كود الدخول غلط. راجع الكود اللي معاك من المحاضرة.");
    }
    if (name.length < 3) {
      return showError("اكتب اسمك بالكامل (٣ حروف على الأقل).");
    }
    if (phone.length < 7 || phone.length > 15) {
      return showError("رقم الواتساب مش مظبوط. اكتب الرقم من غير كود الدولة.");
    }

    const student = { name, phone, country, startedAt: Date.now() };
    sessionStorage.setItem("exam_student", JSON.stringify(student));
    sessionStorage.removeItem("exam_answers");
    sessionStorage.removeItem("exam_deadline");
    sessionStorage.removeItem("exam_result");

    btn.disabled = true;
    btn.textContent = "بنجهز الامتحان…";
    window.location.href = "exam.html";
  });
})();
