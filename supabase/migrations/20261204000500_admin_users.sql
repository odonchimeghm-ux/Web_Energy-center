-- =========================================================
-- Админ хуудасны «Суралцагчид» хэсэг: бүртгэлтэй хэрэглэгчид, тэдний сургалтын эрх.
-- auth.users-ийг хөтчөөс шууд унших боломжгүй тул зөвхөн админд зориулсан функц.
-- Админ биш хүн дуудвал алдаа буцаана; нэвтрээгүй (anon) хүн дуудах эрхгүй.
-- Эрх нээх/хаах нь enrollments хүснэгтийн одоо байгаа RLS-ээр (админ нэмэх/хасах) явна.
-- =========================================================

create or replace function public.admin_users(search text default '')
returns table (
  user_id uuid,
  email text,
  name text,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  is_admin boolean,
  enrollments jsonb
)
language plpgsql
stable
security definer
set search_path = ''
as $$
#variable_conflict use_column
declare
  q text := coalesce(trim(search), '');
begin
  if not public.is_admin() then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  return query
  select
    u.id,
    u.email::text,
    coalesce(u.raw_user_meta_data ->> 'name', ''),
    u.created_at,
    u.last_sign_in_at,
    exists (select 1 from public.admins a where a.user_id = u.id),
    coalesce(
      (select jsonb_agg(jsonb_build_object('course_id', e.course_id, 'source', e.source, 'created_at', e.created_at)
                        order by e.created_at)
         from public.enrollments e
        where e.user_id = u.id),
      '[]'::jsonb)
  from auth.users u
  where q = ''
     or u.email ilike '%' || q || '%'
     or (u.raw_user_meta_data ->> 'name') ilike '%' || q || '%'
  order by u.created_at desc
  limit 200;
end;
$$;

revoke all on function public.admin_users(text) from public, anon;
grant execute on function public.admin_users(text) to authenticated;
