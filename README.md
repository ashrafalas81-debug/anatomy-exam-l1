# Lecture 01 Exam — Foundation of Anatomy & Biomechanics by 3D

Student exam site: entry page, 15 MCQs in 15 minutes, result page with review, and an admin results page.

## Pages

| File | Purpose |
|---|---|
| `index.html` | Entry page (access code + name + WhatsApp number with country code) |
| `exam.html` | Exam screen (15-minute timer, question navigator, submit) |
| `admin.html` | Results dashboard (email + password sign-in) |

## Files

- `assets/config.js` — Supabase URL and publishable key, access code, admin email, WhatsApp number, exam duration, pass mark.
- `assets/questions.js` — the 15 questions. Each has `stem`, `options`, `answer` (index), `why`, `topic`.
- `assets/style.css` — all styling.
- `assets/landing.js`, `assets/exam.js`, `assets/admin.js` — page logic.

## Editing the questions

Edit `assets/questions.js` only. Keep 15 questions, or update the "15" wording in `index.html`.
Score, percentage and the review screen all read from the same file.
The correct answer index is spread across the four positions (A:4, B:4, C:4, D:3) — keep it that way when you edit.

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

## Notes

- Grading happens in the browser and the score is what gets saved. Fully tamper-proof grading needs server-side marking (separate scope).
- The `publishable` key is public and safe in the browser with RLS enabled.

## Submission email to Dr. Ashraf

Every submission also emails Dr. Ashraf (name, WhatsApp, score, percentage, time taken, date).

- The sender is a Google Apps Script web app owned by his Google account:
  `assets/config.js` -> `NOTIFY_URL`.
- It is fire-and-forget (`navigator.sendBeacon`, falling back to `fetch` with `mode: no-cors`),
  so a failure there never blocks the student's submit. The Supabase row stays the source of truth.
- The endpoint only sends to the address written inside the script; it cannot be used to mail anyone else.
- To change the recipient or wording, edit the script in Google Apps Script and redeploy
  (Deploy -> Manage deployments -> edit -> new version).
