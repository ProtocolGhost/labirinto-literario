
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- insere o perfil básico; campos adicionais podem ser preenchidos depois via app
  insert into public.profiles (id, full_name)
  values (new.id, coalesce((new.raw_user_meta_data->>'full_name')::text, ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- (Opcional) Garantir grants básicos (geralmente já existem no Supabase)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles to anon, authenticated;
