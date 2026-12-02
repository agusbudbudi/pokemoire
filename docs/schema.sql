-- Draft skema Postgres untuk katalog admin (phase 2).
-- Memetakan 1:1 ke tipe `Card` di src/lib/catalog/types.ts.

create type era as enum ('vintage', 'modern');
create type energy_type as enum ('fire','water','lightning','psychic','grass','fighting','darkness','metal','dragon','colorless');
create type card_category as enum ('single', 'holo-rare', 'sealed');
create type lot_status as enum ('draft', 'available', 'booked', 'sold');
create type condition_kind as enum ('raw', 'graded', 'sealed');

create table cards (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique,
  lot_number      integer not null unique,
  name            text not null,
  name_accent     text,
  set_name        text not null,
  set_variant     text,
  release_year    smallint not null,
  card_number     text,
  era             era not null,
  energy_type     energy_type not null,
  category        card_category not null default 'single',

  condition_kind  condition_kind not null,
  raw_grade       text check (raw_grade in ('NM','LP','MP','HP','DMG')),
  grading_company text check (grading_company in ('PSA','BGS','CGC')),
  grade           text,
  grade_label     text,
  cert_number     text,
  constraint condition_shape check (
    (condition_kind = 'raw'    and raw_grade is not null and grading_company is null) or
    (condition_kind = 'graded' and grading_company is not null and grade is not null) or
    (condition_kind = 'sealed')
  ),

  rarity          text,
  language        text not null default 'Inggris',
  price           bigint not null check (price >= 0),
  stock           integer not null default 1 check (stock >= 0),
  status          lot_status not null default 'draft',
  image_front     text,
  image_back      text,
  image_slab      text,
  description     text,
  featured        boolean not null default false,
  hero_order      smallint check (hero_order between 1 and 3),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create unique index cards_hero_order_uniq on cards (hero_order) where hero_order is not null;
create index cards_listed_idx on cards (status, lot_number) where status in ('available', 'booked');

-- Opsional: booking yang menahan stok
create table bookings (
  id          uuid primary key default gen_random_uuid(),
  card_id     uuid not null references cards(id),
  name        text not null,
  city        text not null,
  shipping    text not null,
  note        text,
  status      text not null default 'pending' check (status in ('pending','confirmed','cancelled','expired')),
  expires_at  timestamptz,
  created_at  timestamptz not null default now()
);
