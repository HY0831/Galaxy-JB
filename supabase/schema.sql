-- Galaxy website: products, settings, uploads and who may change them.
-- Everything here is prefixed site_ and touches no other table.
-- Visitors can only read visible products and the settings row.
-- Only accounts listed in site_admins can add, change or delete anything.

create table public.site_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create table public.site_products (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  description text not null default '' check (char_length(description) <= 20000),
  name_ms text not null default '' check (char_length(name_ms) <= 120),
  description_ms text not null default '' check (char_length(description_ms) <= 20000),
  name_zh text not null default '' check (char_length(name_zh) <= 120),
  description_zh text not null default '' check (char_length(description_zh) <= 20000),
  image_path text not null default '' check (char_length(image_path) <= 200),
  visible boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create index site_products_sort_idx on public.site_products (sort, created_at);

create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  theme text not null default 'auto' check (char_length(theme) <= 30),
  whatsapp text not null default '60187911077' check (whatsapp ~ '^[0-9]{8,15}$'),
  festival_dates jsonb not null default '{}'::jsonb check (jsonb_typeof(festival_dates) = 'object'),
  -- music_path is the recording for all designs; music holds one path per festival.
  music_path text not null default '' check (char_length(music_path) <= 200),
  music jsonb not null default '{}'::jsonb check (jsonb_typeof(music) = 'object' and length(music::text) <= 4000),
  -- { autoplay: bool, songs: { <festival or all>: { from, to, loop } } }, times in seconds.
  music_options jsonb not null default '{}'::jsonb check (jsonb_typeof(music_options) = 'object' and length(music_options::text) <= 4000)
);
insert into public.site_settings (id) values (1);

alter table public.site_admins enable row level security;
alter table public.site_products enable row level security;
alter table public.site_settings enable row level security;

revoke all on public.site_admins, public.site_products, public.site_settings from anon, authenticated;
grant select on public.site_products, public.site_settings to anon, authenticated;
grant select on public.site_admins to authenticated;
grant insert, update, delete on public.site_products to authenticated;
grant update on public.site_settings to authenticated;

-- A signed-in person can see only whether they themselves are an admin.
create policy site_admins_read_self on public.site_admins
  for select to authenticated using (user_id = (select auth.uid()));

create policy site_products_read on public.site_products
  for select to anon, authenticated using (visible);
create policy site_products_read_hidden on public.site_products
  for select to authenticated using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
create policy site_products_insert on public.site_products
  for insert to authenticated with check (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
create policy site_products_update on public.site_products
  for update to authenticated
  using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
create policy site_products_delete on public.site_products
  for delete to authenticated using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));

create policy site_settings_read on public.site_settings
  for select to anon, authenticated using (true);
create policy site_settings_update on public.site_settings
  for update to authenticated
  using (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())))
  with check (exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));

-- Uploaded pictures and music. Public to view, admins only to change.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 15728640,
        array['image/webp', 'image/jpeg', 'image/png', 'audio/mpeg', 'audio/mp4', 'audio/x-m4a']);

create policy site_media_select on storage.objects
  for select to authenticated
  using (bucket_id = 'site-media' and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
create policy site_media_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'site-media' and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
create policy site_media_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'site-media' and exists (select 1 from public.site_admins a where a.user_id = (select auth.uid())));
