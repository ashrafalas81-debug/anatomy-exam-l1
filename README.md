# امتحان المحاضرة الأولى — تأسيس التشريح والبيوميكانيك بالـ 3D

موقع امتحان للطلاب: صفحة دخول، امتحان 15 سؤال MCQ في 15 دقيقة، صفحة نتيجة، ولوحة أدمن بالنتائج.

## الصفحات

| الملف | الوظيفة |
|---|---|
| `index.html` | صفحة الدخول (كود الدخول + الاسم + رقم الواتساب مع كود الدولة) |
| `exam.html` | شاشة الامتحان (مؤقت 15 دقيقة، تنقّل بين الأسئلة، تسليم) |
| `admin.html` | لوحة النتائج (دخول بالإيميل والباسورد) |

## الملفات

- `assets/config.js` — الإعدادات: رابط Supabase والمفتاح العام، كود الدخول، إيميل الأدمن، رقم الواتساب، مدة الامتحان، نسبة النجاح.
- `assets/questions.js` — بنك الأسئلة (15 سؤال). كل سؤال: `stem`, `options`, `answer` (index), `why`, `topic`.
- `assets/style.css` — التصميم كله.
- `assets/landing.js`, `assets/exam.js`, `assets/admin.js` — منطق كل صفحة.

## تغيير الأسئلة

عدّل `assets/questions.js` فقط. لازم يكون عدد الأسئلة 15 أو عدّل النصوص اللي فيها "١٥" في `index.html`.
الدرجة والنسبة والمراجعة كلها بتتحسب من نفس الملف.

## تغيير كود الدخول أو المدة

من `assets/config.js`: `EXAM_CODE`, `DURATION_MINUTES`, `PASS_PERCENT`, `WHATSAPP`.

## قاعدة البيانات

Supabase (مشروع `anatomy-exam-l1`)، جدول `public.exam_attempts`:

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

- RLS مفعّل: `anon` يقدر يعمل `insert` بس (الطالب يسلّم)، و`authenticated` بس اللي يقرأ.
- الأدمن = مستخدم في Supabase Auth على إيميل د. أشرف.

## ملاحظات

- التصحيح بيحصل في المتصفح، والدرجة هي اللي بتتحفظ. المنع الكامل للغش أو التلاعب محتاج تصحيح على السيرفر (سكوب تاني).
- المفتاح المستخدم هو `publishable` عام، آمن للعرض في المتصفح مع RLS.
