create table public.portal_card_transactions (
  id bigint generated always as identity primary key,
  student_id bigint not null references public.portal_students(id) on delete cascade,
  request_id uuid not null,
  amount_kurus integer not null check (amount_kurus in (5000, 10000, 20000, -3500)),
  created_at timestamptz not null default now(),
  unique (student_id, request_id)
);

alter table public.portal_card_transactions enable row level security;
revoke all on public.portal_card_transactions from public, anon, authenticated;
grant select on public.portal_card_transactions to authenticated;
create policy "Students read their own card transactions"
  on public.portal_card_transactions for select to authenticated
  using (
    exists (
      select 1
      from public.portal_students as student
      where student.id = portal_card_transactions.student_id
        and student.user_id = (select auth.uid())
    )
  );

create schema if not exists portal_private;
revoke all on schema portal_private from public;
grant usage on schema portal_private to authenticated;

create function portal_private.demo_card_transaction(p_request uuid, p_amount integer)
returns text language plpgsql security definer set search_path = '' as $$
declare
  student bigint;
  balance bigint;
begin
  if auth.uid() is null or p_request is null or p_amount is null
    or p_amount not in (5000, 10000, 20000, -3500) then
    return 'gecersiz';
  end if;

  -- Lock the student row so two payments cannot spend the same balance.
  select id into student from public.portal_students where user_id = auth.uid() for update;
  if student is null then return 'gecersiz'; end if;

  if exists (select 1 from public.portal_card_transactions where student_id = student and request_id = p_request) then
    return 'tamam';
  end if;

  select coalesce(sum(amount_kurus), 0) into balance
  from public.portal_card_transactions where student_id = student;
  if balance + p_amount < 0 then return 'yetersiz'; end if;

  insert into public.portal_card_transactions (student_id, request_id, amount_kurus)
  values (student, p_request, p_amount);
  return 'tamam';
end
$$;

revoke all on function portal_private.demo_card_transaction(uuid, integer) from public, anon, authenticated;
grant execute on function portal_private.demo_card_transaction(uuid, integer) to authenticated;

create function public.portal_demo_card_transaction(p_request uuid, p_amount integer)
returns text language sql security invoker set search_path = '' as $$
  select portal_private.demo_card_transaction(p_request, p_amount)
$$;

revoke all on function public.portal_demo_card_transaction(uuid, integer) from public, anon, authenticated;
grant execute on function public.portal_demo_card_transaction(uuid, integer) to authenticated;

create view public.portal_card_balance with (security_invoker = true) as
select student_id, sum(amount_kurus) as balance_kurus
from public.portal_card_transactions group by student_id;

revoke all on public.portal_card_balance from public, anon, authenticated;
grant select on public.portal_card_balance to authenticated;
