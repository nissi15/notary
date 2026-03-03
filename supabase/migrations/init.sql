-- init.sql
create table profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  notary_id    uuid,
  full_name    text not null,
  role         text not null check (role in ('notary', 'clerk')),
  phone        text,
  avatar_url   text,
  created_at   timestamptz default now(),
  updated_at   timestamptz default now()
);

alter table profiles enable row level security;
create policy "own_profile" on profiles
  using (auth.uid() = id);

create table notaries (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references auth.users(id),
  office_name     text not null,
  notary_name     text not null,
  license_number  text not null unique,
  type            text not null check (type in ('public', 'private')),
  office_address  text,
  phone           text,
  email           text,
  logo_url        text,
  stamp_url       text,
  created_at      timestamptz default now()
);

alter table profiles add constraint fk_notary
foreign key (notary_id) references notaries(id);

alter table notaries enable row level security;
create policy "office_members" on notaries
  using (id in (
    select notary_id from profiles where id = auth.uid()
  ));

create table clients (
  id              uuid primary key default gen_random_uuid(),
  notary_id       uuid not null references notaries(id) on delete cascade,
  client_type     text not null check (client_type in ('individual', 'company', 'foreigner')),
  full_name       text not null,
  national_id     text,
  company_name    text,
  tin_number      text,
  phone           text,
  email           text,
  address         text,
  nationality     text default 'Rwandan',
  notes           text,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now(),
  unique (notary_id, national_id)
);

alter table clients enable row level security;
create policy "office_clients" on clients
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create type case_status as enum (
  'new', 'documents_pending', 'under_review', 'ready_to_sign', 'signed', 'archived'
);

create type service_type as enum (
  'affidavit',
  'acte_de_vente',
  'procuration',
  'certification_copie',
  'statuts_societe',
  'testament',
  'contrat_bail',
  'reconnaissance_dette',
  'acte_mariage',
  'autre'
);

create table cases (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,
  notary_id       uuid not null references notaries(id) on delete cascade,
  client_id       uuid not null references clients(id),
  second_party_id uuid references clients(id),
  service_type    service_type not null,
  status          case_status not null default 'new',
  title           text not null,
  description     text,
  property_value  numeric,
  checklist       jsonb default '[]',
  notes           text,
  due_date        date,
  assigned_to     uuid references profiles(id),
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

alter table cases enable row level security;
create policy "office_cases" on cases
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create type doc_type as enum ('upload', 'generated', 'signed');

create table templates (
  id              uuid primary key default gen_random_uuid(),
  notary_id       uuid references notaries(id),
  service_type    service_type not null,
  name            text not null,
  language        text default 'fr' check (language in ('en', 'fr', 'rw')),
  description     text,
  html_content    text not null,
  fields          jsonb not null,
  is_active       boolean default true,
  created_at      timestamptz default now()
);

alter table templates enable row level security;
create policy "view_templates" on templates
  using (notary_id is null or notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create table documents (
  id              uuid primary key default gen_random_uuid(),
  case_id         uuid not null references cases(id) on delete cascade,
  notary_id       uuid not null references notaries(id),
  name            text not null,
  doc_type        doc_type not null default 'upload',
  file_path       text not null,
  file_size       bigint,
  mime_type       text,
  version         integer not null default 1,
  is_final        boolean default false,
  template_id     uuid references templates(id),
  field_data      jsonb,
  uploaded_by     uuid references profiles(id),
  created_at      timestamptz default now()
);

alter table documents enable row level security;
create policy "office_documents" on documents
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create type payment_method as enum ('cash', 'mobile_money', 'bank_transfer', 'pending');

create table fees (
  id              uuid primary key default gen_random_uuid(),
  case_id         uuid not null unique references cases(id) on delete cascade,
  notary_id       uuid not null references notaries(id),
  base_amount     numeric not null,
  premium_pct     numeric default 0,
  premium_amount  numeric generated always as (base_amount * premium_pct) stored,
  total_amount    numeric generated always as (base_amount + base_amount * premium_pct) stored,
  currency        text default 'RWF',
  paid            boolean default false,
  paid_at         timestamptz,
  payment_method  payment_method default 'pending',
  payment_ref     text,
  invoice_number  text unique,
  notes           text,
  created_at      timestamptz default now()
);

alter table fees enable row level security;
create policy "office_fees" on fees
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create table audit_log (
  id          bigserial primary key,
  notary_id   uuid references notaries(id),
  user_id     uuid references auth.users(id),
  action      text not null,
  entity      text not null,
  entity_id   text,
  ip_address  text,
  details     jsonb,
  created_at  timestamptz default now()
);

alter table audit_log enable row level security;
create policy "read_own_logs" on audit_log for select
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create or replace function generate_case_reference(p_notary_id uuid)
returns text as $$
declare
  v_year    text := to_char(now(), 'YYYY');
  v_count   integer;
  v_ref     text;
begin
  select count(*) + 1 into v_count
  from cases
  where notary_id = p_notary_id
    and extract(year from created_at) = extract(year from now());

  v_ref := 'NOT/' || v_year || '/' || lpad(v_count::text, 4, '0');
  return v_ref;
end;
$$ language plpgsql;

create or replace function set_case_reference()
returns trigger as $$
begin
  NEW.reference := generate_case_reference(NEW.notary_id);
  return NEW;
end;
$$ language plpgsql;

create trigger case_reference_trigger
  before insert on cases
  for each row execute function set_case_reference();

-- Also add INSERT policies for all tables (RLS needs explicit INSERT policies)
create policy "insert_own_profile" on profiles for insert
  with check (auth.uid() = id);

create policy "insert_notary" on notaries for insert
  with check (auth.uid() = owner_id);

create policy "insert_clients" on clients for insert
  with check (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "insert_cases" on cases for insert
  with check (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "insert_documents" on documents for insert
  with check (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "insert_fees" on fees for insert
  with check (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "insert_audit_log" on audit_log for insert
  with check (true);

create policy "insert_templates" on templates for insert
  with check (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

-- UPDATE policies
create policy "update_own_profile" on profiles for update
  using (auth.uid() = id);

create policy "update_clients" on clients for update
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "update_cases" on cases for update
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));

create policy "update_fees" on fees for update
  using (notary_id in (
    select notary_id from profiles where id = auth.uid()
  ));
