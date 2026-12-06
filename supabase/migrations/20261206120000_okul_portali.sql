create table public.portal_students (
  id bigint generated always as identity primary key,
  user_id uuid unique references auth.users(id) on delete set null,
  student_number text unique not null,
  full_name text not null
);

create table public.portal_courses (
  id bigint generated always as identity primary key,
  code text unique not null,
  title text not null
);

create table public.portal_enrollments (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.portal_students(id) on delete cascade,
  course_id bigint not null references public.portal_courses(id),
  unique (student_id, course_id)
);

create index portal_enrollments_course_id_idx on public.portal_enrollments(course_id);

create table public.portal_grades (
  enrollment_id bigint not null references public.portal_enrollments(id) on delete cascade,
  exam text not null check (exam in ('Vize', 'Final')),
  score integer not null check (score between 0 and 100),
  primary key (enrollment_id, exam)
);

alter table public.portal_students enable row level security;
alter table public.portal_courses enable row level security;
alter table public.portal_enrollments enable row level security;
alter table public.portal_grades enable row level security;

revoke all on public.portal_students, public.portal_courses, public.portal_enrollments, public.portal_grades
  from public, anon, authenticated;
grant select on public.portal_students, public.portal_courses, public.portal_enrollments, public.portal_grades
  to authenticated;

create policy "Students see their own profile"
  on public.portal_students for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Students see their own enrollments"
  on public.portal_enrollments for select to authenticated
  using (student_id in (select id from public.portal_students));

create policy "Students see their enrolled courses"
  on public.portal_courses for select to authenticated
  using (id in (select course_id from public.portal_enrollments));

create policy "Students see grades for their own enrollments"
  on public.portal_grades for select to authenticated
  using (enrollment_id in (select id from public.portal_enrollments));

insert into public.portal_students (student_number, full_name)
select '2026' || lpad(n::text, 4, '0'),
  (array['Deniz', 'Ece', 'Ege', 'İpek', 'Kerem', 'Melis', 'Mert', 'Selin', 'Yağmur', 'Zeynep'])[(n - 1) % 10 + 1] || ' ' ||
  (array['Aksoy', 'Aydın', 'Demir', 'Kaya', 'Yıldız'])[(n - 1) / 10 + 1]
from generate_series(1, 50) as n;

insert into public.portal_courses (code, title)
values ('BİL101', 'Programlamaya Giriş'), ('BİL102', 'Veritabanı Sistemleri'),
  ('MAT101', 'Matematik I'), ('İNG101', 'Akademik İngilizce'),
  ('TÜR101', 'Türk Dili I'), ('İST101', 'İstatistik');

insert into public.portal_enrollments (student_id, course_id)
select s.id, c.id
from public.portal_students s cross join public.portal_courses c
where (right(s.student_number, 4)::int + c.id) % 6 < 3;

insert into public.portal_grades (enrollment_id, exam, score)
select e.id, tests.exam, 45 + (e.student_id * 19 + e.course_id * 11 + tests.offset_value) % 56
from public.portal_enrollments e
cross join (values ('Vize', 0), ('Final', 27)) as tests(exam, offset_value);
