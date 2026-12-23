# Anatomy Exams — Foundation of Anatomy & Biomechanics by 3D

Student exam site: entry page, 15 MCQs in 15 minutes, result page with review, and one admin dashboard for every quiz.

## Quizzes

| Quiz | Entry code | Landing page | Questions |
|---|---|---|---|
| Quiz 1 — Lecture 01 (pain & structures) | `12900` | `index.html` | `assets/questions.js` |
| Quiz 2 — Lecture 02 (lower limb: muscles, clinical cases) | `18990` | `quiz2.html` | `assets/questions2.js` |

Each quiz has its own title, its own landing page and its own question set; the exam screen and the
admin page are shared. A student's quiz is decided by the access code they type, and the code is
stored on the submission in `exam_code`.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Quiz 1 entry page (access code + name + WhatsApp number with country code) |
| `quiz2.html` | Quiz 2 entry page (same flow, Lecture 02 copy) |
| `exam.html` | Exam screen (15-minute timer, question navigator, submit) — both quizzes |
| `admin.html` | Results dashboard (email + password sign-in), both quizzes separated |

## Files

- `assets/config.js` — Supabase URL and publishable key, the `QUIZZES` map (code, title, question set), admin email, WhatsApp number, exam duration, pass mark.
- `assets/questions.js` — Quiz 1's 15 questions. `assets/questions2.js` — Quiz 2's 15 questions. Each has `stem`, `options`, `answer` (index), `why`, `topic`.
- `assets/style.css` — all styling.
- `assets/landing.js`, `assets/exam.js`, `assets/admin.js` — page logic.

## Editing the questions

Edit `assets/questions.js` (Quiz 1) or `assets/questions2.js` (Quiz 2). Keep 15 questions, or update the "15" wording in the landing page.
Score, percentage and the review screen all read from the same file.
The correct answer index is spread across the four positions (A:4, B:4, C:4, D:3) in both sets — keep it that way when you edit.

## Adding a quiz

Add an entry to `QUIZZES` in `assets/config.js` with a new `code`, then point its `questions` at a
global array defined in a `assets/questions*.js` file and load that file in `exam.html`. Copy a
landing page, set `window.PAGE_QUIZ_CODE` to the new code, and the admin page picks the quiz up
automatically.

## Changing the access code, duration or pass mark

In `assets/config.js`: `EXAM_CODE`, `DURATION_MINUTES`, `PASS_PERCENT`, `WHATSAPP`.

## Database

Supabase project `anatomy-exam-l1`, table `public.exam_attempts`:

```sql
create table public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  student_name text not null,
  phone_country text not null,
  phone_number text not null,
  score int not null,
  total int not null default 15,
  duration_seconds int,
  answers jsonb,
  exam_code text default '12900',
  user_agent text,
  created_at timestamptz not null default now()
);
```

- RLS on: `anon` can only insert (a student submitting), only `authenticated` can read.
- Admin = a Supabase Auth user on Dr. Ashraf's email.
- `exam_code` is the quiz: `12900` = Quiz 1, `18990` = Quiz 2. The admin page groups by it and shows
  each quiz's own attempts, students, average and pass rate, plus tabs to view one quiz alone.

## Notes

- Grading happens in the browser and the score is what gets saved. Fully tamper-proof grading needs server-side marking (separate scope).
- The `publishable` key is public and safe in the browser with RLS enabled.

## Submission email to Dr. Ashraf

Every submission also emails Dr. Ashraf (quiz, name, WhatsApp, score, percentage, time taken, date).

- The sender is a Google Apps Script web app owned by his Google account:
  `assets/config.js` -> `NOTIFY_URL`.
- It is fire-and-forget (`navigator.sendBeacon`, falling back to `fetch` with `mode: no-cors`),
  so a failure there never blocks the student's submit. The Supabase row stays the source of truth.
- The endpoint only sends to the address written inside the script; it cannot be used to mail anyone else.
- To change the recipient or wording, edit the script in Google Apps Script and redeploy
  (Deploy -> Manage deployments -> edit -> new version).
