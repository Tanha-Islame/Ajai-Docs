create table if not exists public.app_users (
  id uuid primary key,
  name text not null,
  email text not null unique,
  created_at timestamptz default now()
);

create table if not exists public.documents (
  id uuid primary key,
  owner_id uuid references public.app_users(id),
  title text not null,
  content_json jsonb,
  content_text text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.document_shares (
  id uuid primary key,
  document_id uuid references public.documents(id) on delete cascade,
  user_id uuid references public.app_users(id) on delete cascade,
  role text default 'editor',
  created_at timestamptz default now(),
  constraint document_shares_document_id_user_id_key unique (document_id, user_id)
);
