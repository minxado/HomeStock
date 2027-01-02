-- Solo lectura, después de aplicar 20270102000000_roles.sql. Las dos primeras cifras deben ser 0.
select
  (select count(*) from public.households h
    where exists (select 1 from public.household_members m where m.household_id = h.id)
      and not exists (select 1 from public.household_members m where m.household_id = h.id and m.role = 'owner')) as hogares_sin_owner,
  (select count(*) from public.households h
    where h.closed_at is not null and exists (select 1 from public.household_members m where m.household_id = h.id)) as cerrados_con_miembros,
  (select count(*) from public.household_members where role = 'owner') as owners,
  (select count(*) from public.household_members where role = 'member') as members;
