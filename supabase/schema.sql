-- ============================================================
-- Jadwal Interview - Supabase schema
-- Jalankan seluruh file ini di Supabase SQL Editor
-- ============================================================

create extension if not exists "pgcrypto";

-- 1. Tabel posisi lamaran
create table if not exists positions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Tabel jadwal (dibuat oleh HR)
create table if not exists schedule_slots (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  start_time time not null,
  end_time time not null,
  capacity int not null default 1,
  location_type text check (location_type in ('online', 'offline')),
  location_info text,
  created_at timestamptz not null default now()
);

-- 3. Tabel booking kandidat
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  slot_id uuid not null references schedule_slots(id) on delete cascade,
  candidate_name text not null,
  position text not null,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================

alter table positions enable row level security;
alter table schedule_slots enable row level security;
alter table bookings enable row level security;

-- Kandidat (anon) boleh lihat posisi yang aktif
create policy "public read active positions"
  on positions for select
  to anon, authenticated
  using (is_active = true);

-- Hanya admin (login) yang boleh kelola posisi
create policy "admin manage positions"
  on positions for all
  to authenticated
  using (true)
  with check (true);

-- Kandidat tidak boleh baca schedule_slots langsung (pakai fungsi get_slot_availability)
-- Hanya admin yang boleh kelola jadwal
create policy "admin manage slots"
  on schedule_slots for all
  to authenticated
  using (true)
  with check (true);

-- Kandidat tidak boleh baca/insert bookings langsung (pakai fungsi book_slot)
-- Hanya admin yang boleh baca daftar booking
create policy "admin read bookings"
  on bookings for select
  to authenticated
  using (true);

-- ============================================================
-- Fungsi: get_slot_availability
-- Mengembalikan jadwal + jumlah booked_count TANPA membuka data
-- nama kandidat ke publik (aman untuk dipanggil kandidat/anon).
-- ============================================================
create or replace function get_slot_availability()
returns table (
  id uuid,
  date date,
  start_time time,
  end_time time,
  capacity int,
  location_type text,
  location_info text,
  booked_count bigint
)
language sql
security definer
set search_path = public
as $$
  select
    s.id, s.date, s.start_time, s.end_time, s.capacity,
    s.location_type, s.location_info,
    count(b.id) as booked_count
  from schedule_slots s
  left join bookings b on b.slot_id = s.id
  group by s.id
  order by s.date, s.start_time;
$$;

grant execute on function get_slot_availability() to anon, authenticated;

-- ============================================================
-- Fungsi: book_slot
-- Insert booking dengan pengecekan kapasitas secara aman
-- (row lock supaya tidak double-booking saat diakses bersamaan).
-- ============================================================
create or replace function book_slot(
  p_slot_id uuid,
  p_candidate_name text,
  p_position text
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_capacity int;
  v_booked int;
  v_booking_id uuid;
begin
  perform 1 from schedule_slots where id = p_slot_id for update;

  select capacity into v_capacity from schedule_slots where id = p_slot_id;
  if v_capacity is null then
    raise exception 'Jadwal tidak ditemukan';
  end if;

  select count(*) into v_booked from bookings where slot_id = p_slot_id;

  if v_booked >= v_capacity then
    raise exception 'Jadwal ini sudah penuh';
  end if;

  insert into bookings (slot_id, candidate_name, position)
  values (p_slot_id, trim(p_candidate_name), trim(p_position))
  returning id into v_booking_id;

  return v_booking_id;
end;
$$;

grant execute on function book_slot(uuid, text, text) to anon, authenticated;

-- ============================================================
-- (Opsional) contoh data posisi awal
-- ============================================================
insert into positions (name) values
  ('Software Engineer'),
  ('Product Manager'),
  ('UI/UX Designer')
on conflict do nothing;
