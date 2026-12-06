alter table public.portal_students
  add column faculty text,
  add column department text,
  add column class_year smallint check (class_year between 1 and 8),
  add column academic_term text;

alter table public.portal_courses
  add column credits smallint check (credits > 0);

update public.portal_students
set faculty = 'Mühendislik ve Doğa Bilimleri Fakültesi',
    department = 'Bilgisayar Mühendisliği',
    class_year = 1,
    academic_term = '2026–2027 Güz'
where student_number between '20260001' and '20260050';

update public.portal_courses set credits = case code
  when 'BİL101' then 5 when 'BİL102' then 5 when 'MAT101' then 4
  when 'İNG101' then 2 when 'TÜR101' then 2 when 'İST101' then 3 end
where code in ('BİL101', 'BİL102', 'MAT101', 'İNG101', 'TÜR101', 'İST101');
