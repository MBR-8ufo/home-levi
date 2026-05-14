-- =====================================================
-- ניהול הבית של משפחת לוי - Database Schema
-- =====================================================

create extension if not exists "uuid-ossp";

-- =====================================================
-- טבלת משתמשי הבית
-- =====================================================
create table if not exists public.household_users (
  id uuid primary key default uuid_generate_v4(),
  username text unique not null,
  display_name text not null,
  color text default '#F4A261',
  avatar_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_household_users_username on public.household_users(username);

-- =====================================================
-- טבלת משימות
-- =====================================================
create table if not exists public.tasks (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  assigned_user_id uuid references public.household_users(id) on delete set null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'done')),
  priority text not null default 'normal' check (priority in ('low', 'normal', 'high')),
  category text default 'general' check (category in ('cleaning','shopping','organizing','maintenance','laundry','kitchen','bills','general')),
  due_date date,
  created_by uuid references public.household_users(id) on delete set null,
  updated_by uuid references public.household_users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_tasks_status on public.tasks(status);
create index if not exists idx_tasks_assigned on public.tasks(assigned_user_id);
create index if not exists idx_tasks_due_date on public.tasks(due_date);
create index if not exists idx_tasks_category on public.tasks(category);

-- =====================================================
-- טבלת אזורי אחסון
-- =====================================================
create table if not exists public.storage_areas (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  location text,
  description text,
  purpose text,
  notes text,
  created_by uuid references public.household_users(id) on delete set null,
  updated_by uuid references public.household_users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_storage_areas_name on public.storage_areas(name);
create index if not exists idx_storage_areas_location on public.storage_areas(location);

-- =====================================================
-- טבלת תמונות לאזורי אחסון
-- =====================================================
create table if not exists public.storage_images (
  id uuid primary key default uuid_generate_v4(),
  storage_area_id uuid references public.storage_areas(id) on delete cascade not null,
  image_url text not null,
  caption text,
  uploaded_by uuid references public.household_users(id) on delete set null,
  created_at timestamptz default now()
);

create index if not exists idx_storage_images_area on public.storage_images(storage_area_id);

-- =====================================================
-- טבלת פריטים באזורי אחסון
-- =====================================================
create table if not exists public.storage_items (
  id uuid primary key default uuid_generate_v4(),
  storage_area_id uuid references public.storage_areas(id) on delete cascade not null,
  name text not null,
  quantity text,
  category text,
  notes text,
  created_by uuid references public.household_users(id) on delete set null,
  updated_by uuid references public.household_users(id) on delete set null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_storage_items_area on public.storage_items(storage_area_id);
create index if not exists idx_storage_items_name on public.storage_items(name);

-- =====================================================
-- טבלת יומן שינויים
-- =====================================================
create table if not exists public.activity_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.household_users(id) on delete set null,
  action_type text not null check (action_type in (
    'created','updated','deleted','completed','reopened','moved',
    'image_added','image_deleted','user_created'
  )),
  entity_type text not null check (entity_type in (
    'task','storage_area','storage_item','storage_image','user'
  )),
  entity_id uuid,
  description text not null,
  created_at timestamptz default now()
);

create index if not exists idx_activity_logs_created_at on public.activity_logs(created_at desc);
create index if not exists idx_activity_logs_user on public.activity_logs(user_id);

-- =====================================================
-- Trigger ל-updated_at
-- =====================================================
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_household_users_updated_at on public.household_users;
create trigger trg_household_users_updated_at
  before update on public.household_users
  for each row execute function public.set_updated_at();

drop trigger if exists trg_tasks_updated_at on public.tasks;
create trigger trg_tasks_updated_at
  before update on public.tasks
  for each row execute function public.set_updated_at();

drop trigger if exists trg_storage_areas_updated_at on public.storage_areas;
create trigger trg_storage_areas_updated_at
  before update on public.storage_areas
  for each row execute function public.set_updated_at();

drop trigger if exists trg_storage_items_updated_at on public.storage_items;
create trigger trg_storage_items_updated_at
  before update on public.storage_items
  for each row execute function public.set_updated_at();

-- =====================================================
-- RLS
-- =====================================================
alter table public.household_users enable row level security;
alter table public.tasks enable row level security;
alter table public.storage_areas enable row level security;
alter table public.storage_images enable row level security;
alter table public.storage_items enable row level security;
alter table public.activity_logs enable row level security;

create policy "allow_all_household_users" on public.household_users for all using (true) with check (true);
create policy "allow_all_tasks" on public.tasks for all using (true) with check (true);
create policy "allow_all_storage_areas" on public.storage_areas for all using (true) with check (true);
create policy "allow_all_storage_images" on public.storage_images for all using (true) with check (true);
create policy "allow_all_storage_items" on public.storage_items for all using (true) with check (true);
create policy "allow_all_activity_logs" on public.activity_logs for all using (true) with check (true);

-- =====================================================
-- Seed Data
-- =====================================================
insert into public.household_users (username, display_name, color) values
  ('yahli', 'יהלי לוי', '#E76F51'),
  ('noa',   'נועה לוי', '#2A9D8F'),
  ('ido',   'עידו לוי', '#264653'),
  ('maya',  'מאיה לוי', '#E9C46A')
on conflict (username) do nothing;

insert into public.storage_areas (name, location, purpose, description) values
  ('ארון מטבח',     'מטבח',      'אחסון כלי מטבח, צלחות וכוסות', 'הארון מעל הכיור'),
  ('מדף סלון',      'סלון',      'ספרים ועיצוב',                  'מדף מעץ מעל הספה'),
  ('ארון אמבטיה',   'אמבטיה',    'מוצרי טיפוח, מגבות',           'מתחת לכיור'),
  ('מגירת כלים',    'מחסן',      'כלי עבודה ותחזוקה',            'מגירה תחתונה'),
  ('מחסן',          'מחסן',      'אחסון כללי',                    'במרפסת השירות'),
  ('ארון כניסה',    'כניסה',     'מפתחות, מטריות, נעליים',       'הארון ליד הדלת')
on conflict do nothing;

do $$
declare
  v_yahli uuid;
  v_noa   uuid;
  v_ido   uuid;
  v_maya  uuid;
begin
  select id into v_yahli from public.household_users where username='yahli';
  select id into v_noa   from public.household_users where username='noa';
  select id into v_ido   from public.household_users where username='ido';
  select id into v_maya  from public.household_users where username='maya';

  insert into public.tasks (title, description, assigned_user_id, status, priority, category, created_by) values
    ('לסדר את ארון המטבח',          'לארגן צלחות וכוסות לפי גודל',    v_yahli, 'open',        'normal', 'organizing', v_yahli),
    ('לנקות את המדף בסלון',          'להוריד אבק ולסדר ספרים',         v_noa,   'open',        'low',    'cleaning',   v_noa),
    ('לבדוק מה חסר בארון האמבטיה',  'לעשות רשימת קניות',              v_maya,  'in_progress', 'normal', 'shopping',   v_maya),
    ('להעביר כבלים מיותרים למחסן',  null,                              v_ido,   'open',        'low',    'organizing', v_ido),
    ('לסדר את ארון הכניסה',          'לסדר נעליים ולתלות מעילים',     v_yahli, 'open',        'high',   'organizing', v_yahli)
  on conflict do nothing;
end $$;

do $$
declare
  v_kitchen   uuid;
  v_bathroom  uuid;
  v_tools     uuid;
  v_entrance  uuid;
begin
  select id into v_kitchen  from public.storage_areas where name='ארון מטבח';
  select id into v_bathroom from public.storage_areas where name='ארון אמבטיה';
  select id into v_tools    from public.storage_areas where name='מגירת כלים';
  select id into v_entrance from public.storage_areas where name='ארון כניסה';

  insert into public.storage_items (storage_area_id, name, quantity, category, notes) values
    (v_tools,    'כבל מאריך',       '2',  'חשמל',   '3 מטר ו-5 מטר'),
    (v_tools,    'סוללות',          '12', 'חשמל',   'גודל AA ו-AAA'),
    (v_bathroom, 'מגבות ידיים',     '6',  'טקסטיל', null),
    (v_bathroom, 'חומרי ניקוי',     '4',  'ניקיון', 'מתחת לכיור'),
    (v_entrance, 'ניירות חשובים',   '1',  'מסמכים', 'בתיק תכלת'),
    (v_tools,    'כלי עבודה',       '1',  'תחזוקה', 'ערכת בסיס')
  on conflict do nothing;
end $$;

-- =====================================================
-- Storage Bucket (Run separately if needed)
-- Go to Storage → New Bucket → Name: household-images → Public
-- =====================================================
