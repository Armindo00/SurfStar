-- Run once in Supabase → SQL Editor (SurfStar)
-- Migration 34: equipment evaluations rate board + fins as one setup

alter table public.equipment_evaluations
  add column if not exists board_id uuid references public.athlete_boards (id) on delete set null,
  add column if not exists fin_id uuid references public.athlete_fins (id) on delete set null;

update public.equipment_evaluations
set board_id = equipment_id
where equipment_type = 'board'
  and board_id is null
  and equipment_id is not null;

update public.equipment_evaluations
set fin_id = equipment_id
where equipment_type = 'fin'
  and fin_id is null
  and equipment_id is not null;

alter table public.equipment_evaluations
  alter column equipment_type drop not null;

alter table public.equipment_evaluations
  alter column equipment_id drop not null;

alter table public.equipment_evaluations
  drop constraint if exists equipment_evaluations_setup_check;

alter table public.equipment_evaluations
  add constraint equipment_evaluations_setup_check
  check (board_id is not null or fin_id is not null);

create index if not exists equipment_evaluations_board_idx
  on public.equipment_evaluations (board_id)
  where board_id is not null;

create index if not exists equipment_evaluations_fin_idx
  on public.equipment_evaluations (fin_id)
  where fin_id is not null;
