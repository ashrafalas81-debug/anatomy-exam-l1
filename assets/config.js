/* Exam settings — edit here only */
window.EXAM_CONFIG = {
  SUPABASE_URL: "https://mhafihhwdvklxhnezmbx.supabase.co",
  SUPABASE_KEY: "sb_publishable_4Hlx9o4bzbFPsjsDt1bl0w_CffXimuv",

  // Quiz 1's code stays the default so older links keep working.
  EXAM_CODE: "12900",
  ADMIN_EMAIL: "ashrafalas81@gmail.com",
  WHATSAPP: "201141999069",

  // Google Apps Script web app that emails each submission to Dr. Ashraf.
  // Public endpoint; it only ever sends to the address inside the script.
  NOTIFY_URL: "https://script.google.com/macros/s/AKfycbzv7MHwMrpO_S7gQQmN267YskzRKTZ4Qb5iBOYCzUEw76Xv80BQ8X0qAjnpB60KV3_Nmg/exec",

  DURATION_MINUTES: 15,
  PASS_PERCENT: 60,

  COURSE: "Foundation of Anatomy & Biomechanics by 3D",
  LECTURE: "Lecture 01 — Nature of Pain & Structures",

  /* One entry per quiz. `code` is the access code the student types.
     `questions` names the global array defined in assets/questions*.js. */
  QUIZZES: {
    "12900": {
      key: "q1",
      label: "Quiz 1",
      code: "12900",
      short: "Lecture 01",
      title: "Pain, structures and clinical cases",
      questions: "EXAM_QUESTIONS",
      landing: "index.html"
    },
    "18990": {
      key: "q2",
      label: "Quiz 2",
      code: "18990",
      short: "Lecture 02",
      title: "Lower limb: muscles and clinical cases",
      questions: "EXAM_QUESTIONS_2",
      landing: "quiz2.html"
    }
  }
};

/* Look up a quiz by the code a student typed. Returns null for unknown codes. */
window.examQuizByCode = function (code) {
  const all = (window.EXAM_CONFIG && window.EXAM_CONFIG.QUIZZES) || {};
  return all[String(code || "").replace(/\s/g, "")] || null;
};

/* The quiz stored for this browser session, falling back to Quiz 1. */
window.examQuizCurrent = function () {
  const CFG = window.EXAM_CONFIG;
  let code = "";
  try { code = sessionStorage.getItem("exam_quiz_code") || ""; } catch (e) {}
  return window.examQuizByCode(code) || window.examQuizByCode(CFG.EXAM_CODE);
};
