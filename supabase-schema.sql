-- Diginoma Phase 1: Database Schema
-- Run this in Supabase SQL Editor

-- 店舗テーブル
create table stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  name text not null,
  description text,
  category text,
  address text,
  keywords text[] default '{}',
  logo_url text,
  created_at timestamptz default now()
);

-- アンケートテーブル
create table surveys (
  id uuid primary key default gen_random_uuid(),
  store_id uuid references stores(id) on delete cascade,
  title text not null,
  questions jsonb not null default '[]',
  design jsonb default '{}',
  keywords text[] default '{}',
  min_chars int default 150,
  max_chars int default 300,
  is_active boolean default true,
  redirect_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- アンケート回答テーブル
create table survey_responses (
  id uuid primary key default gen_random_uuid(),
  survey_id uuid references surveys(id) on delete cascade,
  answers jsonb not null default '{}',
  language text default 'ja',
  generated_review text,
  posted_to_google boolean default false,
  created_at timestamptz default now()
);

-- RLS設定
alter table stores enable row level security;
alter table surveys enable row level security;
alter table survey_responses enable row level security;

create policy "stores: owner only"
  on stores for all
  using (auth.uid() = user_id);

create policy "surveys: owner only"
  on surveys for all
  using (
    store_id in (select id from stores where user_id = auth.uid())
  );

create policy "surveys: public read"
  on surveys for select
  using (is_active = true);

create policy "responses: owner read"
  on survey_responses for select
  using (
    survey_id in (
      select id from surveys where store_id in (
        select id from stores where user_id = auth.uid()
      )
    )
  );

create policy "responses: public insert"
  on survey_responses for insert
  with check (true);
