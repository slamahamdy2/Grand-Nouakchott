-- GRAND NOUAKCHOTT v2: الصق الملف كله في SQL Editor ثم اضغط Run

-- جدول النتائج: كل صف يوم أنهاه لاعب
create table public.runs (
  id           bigint generated always as identity primary key,
  name         text        not null check (char_length(btrim(name)) between 1 and 20),
  avatar       text        not null check (avatar in ('m', 'f')),
  color        text        not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  score        int         not null check (score between 0 and 2000),
  duration_sec int         not null check (duration_sec between 20 and 3600),
  created_at   timestamptz not null default now()
);
create index runs_rank on public.runs (score desc, duration_sec asc);

-- الحماية: القراءة والإضافة فقط، بلا تعديل ولا حذف
alter table public.runs enable row level security;
create policy "read runs"   on public.runs for select to anon, authenticated using (true);
create policy "insert runs" on public.runs for insert to anon, authenticated with check (true);
grant select, insert on public.runs to anon, authenticated;

-- الترتيب يتحدث مباشرة
alter publication supabase_realtime add table public.runs;
