-- Broaden the display_name fallback on signup to match lib/initials.ts's
-- displayNameFromUser(): Google OAuth populates full_name/name in
-- raw_user_meta_data, not display_name, which the original trigger from
-- 0002_identity_progress.sql didn't check.
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name, email)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'display_name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'name',
      split_part(new.email, '@', 1)
    ),
    new.email
  );
  return new;
end;
$$;
