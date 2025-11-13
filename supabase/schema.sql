-- Permite que bibliotecários insiram cópias
create policy "copies_bibliotecario_insert" on copies for insert
  with check (exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'bibliotecario'));
-- =============================
-- Regras de autenticação de empréstimo
-- Impede empréstimo duplicado da mesma obra e limita a 4 empréstimos ativos por cliente
-- =============================

create or replace function public.validate_loan_request()
returns trigger as $$
declare
  obra_id uuid;
  emprestimos_ativos int;
begin
  -- Descobre a obra do exemplar solicitado
  select book_id into obra_id from copies where id = new.copy_id;

  -- 1. Impede empréstimo duplicado da mesma obra (não devolvido)
  if exists (
    select 1 from loans l
    join copies c on l.copy_id = c.id
    where l.user_id = new.user_id
      and c.book_id = obra_id
      and l.status in ('requested','approved','borrowed')
      and (l.returned_at is null)
  ) then
    raise exception 'Usuário já possui empréstimo ativo desta obra.';
  end if;

  -- 2. Limita a 4 empréstimos ativos
  select count(*) into emprestimos_ativos from loans
    where user_id = new.user_id
      and status in ('requested','approved','borrowed')
      and (returned_at is null);
  if emprestimos_ativos >= 4 then
    raise exception 'Usuário já possui o máximo de 4 empréstimos ativos.';
  end if;

  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_validate_loan_request on loans;
create trigger trg_validate_loan_request
before insert on loans
for each row execute function public.validate_loan_request();
create extension if not exists "pgcrypto";

-- Helper: checa se o usuário autenticado é bibliotecário sem causar recursão em RLS
create or replace function public.is_bibliotecario()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists(
    select 1 from profiles where id = auth.uid() and role = 'bibliotecario'
  );
$$;

create table if not exists profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  full_name text,
  phone text,
  address text,
  role text not null default 'cliente',

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists books (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  author text,
  isbn text,
  description text,
  genre text,
  published_year int,
  total_copies int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists copies (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references books(id) on delete cascade,
  barcode text unique,
  status text not null default 'available', -- available, loaned, reserved, lost
  location text,
  added_at timestamptz default now()
);

create table if not exists loans (
  id uuid default gen_random_uuid() primary key,
  copy_id uuid references copies(id) on delete restrict,
  user_id uuid references profiles(id) on delete cascade,
  requested_at timestamptz default now(),
  status text not null default 'requested', -- requested, approved, rejected, borrowed, returned
  approved_by uuid references profiles(id),
  approved_at timestamptz,
  borrowed_at timestamptz,
  due_date date,
  returned_at timestamptz,
  fine numeric(8,2) default 0,
  notes text
);

create or replace function ensure_copy_available()
returns trigger as $$
begin
  if (tg_op = 'INSERT') then
    if (select status from copies where id = new.copy_id) != 'available' then
      raise exception 'Copy % is not available', new.copy_id;
    end if;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_ensure_copy_available
before insert on loans
for each row execute function ensure_copy_available();

create or replace function handle_loan_status_change()
returns trigger as $$
begin
  if (new.status in ('approved','borrowed')) then
    update copies set status = 'loaned' where id = new.copy_id;
  elsif (new.status = 'returned') then
    update copies set status = 'available' where id = new.copy_id;
  elsif (new.status = 'rejected') then
    update copies set status = 'available' where id = new.copy_id;
  elsif (new.status = 'cancelled') then
    update copies set status = 'available' where id = new.copy_id;
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_handle_loan_status_change
after insert or update on loans
for each row execute function handle_loan_status_change();

create index if not exists idx_books_title on books (lower(title));
create index if not exists idx_copies_book on copies (book_id);
create index if not exists idx_loans_user on loans (user_id);

alter table profiles enable row level security;
alter table books enable row level security;
alter table copies enable row level security;
alter table loans enable row level security;

create policy "profiles_insert_own" on profiles for insert
  with check (auth.uid() = id);

create policy "profiles_select_own" on profiles for select
  using (auth.uid() = id);

create policy "profiles_update_own" on profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);


create policy "profiles_bibliotecario_select" on profiles for select
  using (public.is_bibliotecario());

create policy "profiles_bibliotecario_update" on profiles for update
  using (public.is_bibliotecario())
  with check (public.is_bibliotecario());

create policy "books_public_select" on books for select using (true);

create policy "books_bibliotecario_insert" on books for insert
  with check (public.is_bibliotecario());

create policy "books_bibliotecario_update" on books for update
  using (public.is_bibliotecario())
  with check (public.is_bibliotecario());

create policy "books_bibliotecario_delete" on books for delete
  using (public.is_bibliotecario());

create policy "copies_public_select" on copies for select using (true);


create policy "copies_bibliotecario_update" on copies for update
  using (public.is_bibliotecario())
  with check (public.is_bibliotecario());

create policy "copies_bibliotecario_delete" on copies for delete
  using (public.is_bibliotecario());

create policy "loans_create_own" on loans for insert
  with check (auth.uid() = user_id);

create policy "loans_select_owner" on loans for select
  using (auth.uid() = user_id);

create policy "loans_bibliotecario_select" on loans for select
  using (public.is_bibliotecario());

create policy "loans_bibliotecario_update" on loans for update
  using (public.is_bibliotecario())
  with check (public.is_bibliotecario());

-- Permite ao dono cancelar seu empréstimo antes da retirada
create policy "loans_owner_update_cancel" on loans for update
  using (
    auth.uid() = user_id and status in ('requested','approved')
  )
  with check (
    auth.uid() = user_id and status = 'cancelled'
  );

create policy "loans_owner_delete_requested" on loans for delete
  using (auth.uid() = user_id and status = 'requested');