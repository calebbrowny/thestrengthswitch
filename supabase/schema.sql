-- TheStrengthSwitch — Supabase Schema
-- Run this in the Supabase SQL Editor to set up the database.

-- MEETS
create table if not exists meets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  federation text default 'IPL',
  date date not null,
  location text,
  country text default 'Australia',
  state text,
  weight_classes_kg text[] default array['52','56','60','67.5','75','82.5','90','100','110','125','140','140+'],
  equipment text default 'Raw',
  divisions text[] default array['Open','Junior','Sub-Junior','Master 1','Master 2','Master 3','Master 4'],
  status text default 'setup' check (status in ('setup','active','complete')),
  current_flight text,
  current_lift_type text default 'squat' check (current_lift_type in ('squat','bench','deadlift')),
  current_round integer default 1,
  current_lifter_id uuid,
  clock_seconds integer default 60,
  clock_running boolean default false,
  clock_started_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- LIFTERS
create table if not exists lifters (
  id uuid primary key default gen_random_uuid(),
  meet_id uuid references meets(id) on delete cascade,
  name text not null,
  lot_number integer,
  flight text not null default 'A',
  division text not null default 'Open',
  weight_class_kg text not null,
  equipment text default 'Raw',
  bodyweight_kg numeric(5,2),
  squat_opener_kg numeric(5,2),
  squat_2_kg numeric(5,2),
  squat_3_kg numeric(5,2),
  bench_opener_kg numeric(5,2),
  bench_2_kg numeric(5,2),
  bench_3_kg numeric(5,2),
  deadlift_opener_kg numeric(5,2),
  deadlift_2_kg numeric(5,2),
  deadlift_3_kg numeric(5,2),
  squat_1_result text check (squat_1_result in ('good','no_lift','did_not_attempt',null)),
  squat_2_result text check (squat_2_result in ('good','no_lift','did_not_attempt',null)),
  squat_3_result text check (squat_3_result in ('good','no_lift','did_not_attempt',null)),
  bench_1_result text check (bench_1_result in ('good','no_lift','did_not_attempt',null)),
  bench_2_result text check (bench_2_result in ('good','no_lift','did_not_attempt',null)),
  bench_3_result text check (bench_3_result in ('good','no_lift','did_not_attempt',null)),
  deadlift_1_result text check (deadlift_1_result in ('good','no_lift','did_not_attempt',null)),
  deadlift_2_result text check (deadlift_2_result in ('good','no_lift','did_not_attempt',null)),
  deadlift_3_result text check (deadlift_3_result in ('good','no_lift','did_not_attempt',null)),
  best_squat_kg numeric(5,2) generated always as (
    greatest(
      case when squat_1_result = 'good' then squat_opener_kg else 0 end,
      case when squat_2_result = 'good' then squat_2_kg else 0 end,
      case when squat_3_result = 'good' then squat_3_kg else 0 end
    )
  ) stored,
  best_bench_kg numeric(5,2) generated always as (
    greatest(
      case when bench_1_result = 'good' then bench_opener_kg else 0 end,
      case when bench_2_result = 'good' then bench_2_kg else 0 end,
      case when bench_3_result = 'good' then bench_3_kg else 0 end
    )
  ) stored,
  best_deadlift_kg numeric(5,2) generated always as (
    greatest(
      case when deadlift_1_result = 'good' then deadlift_opener_kg else 0 end,
      case when deadlift_2_result = 'good' then deadlift_2_kg else 0 end,
      case when deadlift_3_result = 'good' then deadlift_3_kg else 0 end
    )
  ) stored,
  total_kg numeric(6,2) generated always as (
    case
      when (
        greatest(case when squat_1_result='good' then squat_opener_kg else 0 end, case when squat_2_result='good' then squat_2_kg else 0 end, case when squat_3_result='good' then squat_3_kg else 0 end) > 0
        and greatest(case when bench_1_result='good' then bench_opener_kg else 0 end, case when bench_2_result='good' then bench_2_kg else 0 end, case when bench_3_result='good' then bench_3_kg else 0 end) > 0
        and greatest(case when deadlift_1_result='good' then deadlift_opener_kg else 0 end, case when deadlift_2_result='good' then deadlift_2_kg else 0 end, case when deadlift_3_result='good' then deadlift_3_kg else 0 end) > 0
      )
      then (
        greatest(case when squat_1_result='good' then squat_opener_kg else 0 end, case when squat_2_result='good' then squat_2_kg else 0 end, case when squat_3_result='good' then squat_3_kg else 0 end) +
        greatest(case when bench_1_result='good' then bench_opener_kg else 0 end, case when bench_2_result='good' then bench_2_kg else 0 end, case when bench_3_result='good' then bench_3_kg else 0 end) +
        greatest(case when deadlift_1_result='good' then deadlift_opener_kg else 0 end, case when deadlift_2_result='good' then deadlift_2_kg else 0 end, case when deadlift_3_result='good' then deadlift_3_kg else 0 end)
      )
      else null
    end
  ) stored,
  wilks_points numeric(6,3),
  dots_points numeric(6,3),
  notes text,
  created_at timestamptz default now()
);

-- JUDGE DECISIONS
create table if not exists judge_decisions (
  id uuid primary key default gen_random_uuid(),
  meet_id uuid references meets(id) on delete cascade,
  lifter_id uuid references lifters(id) on delete cascade,
  lift_type text not null check (lift_type in ('squat','bench','deadlift')),
  round integer not null check (round in (1,2,3)),
  judge_position text not null check (judge_position in ('left','center','right')),
  decision text not null check (decision in ('white','red')),
  cards jsonb default '[]',
  submitted_at timestamptz default now()
);

-- ATTEMPT LOG
create table if not exists attempt_log (
  id uuid primary key default gen_random_uuid(),
  meet_id uuid references meets(id) on delete cascade,
  lifter_id uuid references lifters(id) on delete cascade,
  lift_type text not null,
  round integer not null,
  weight_kg numeric(5,2) not null,
  result text check (result in ('good','no_lift','did_not_attempt')),
  white_count integer,
  red_count integer,
  logged_at timestamptz default now()
);

-- Row-level security (open policies — add passcode auth in v2)
alter table meets enable row level security;
alter table lifters enable row level security;
alter table judge_decisions enable row level security;
alter table attempt_log enable row level security;

create policy "public_all_meets" on meets for all using (true) with check (true);
create policy "public_all_lifters" on lifters for all using (true) with check (true);
create policy "public_all_judge_decisions" on judge_decisions for all using (true) with check (true);
create policy "public_all_attempt_log" on attempt_log for all using (true) with check (true);

-- Realtime
alter publication supabase_realtime add table meets;
alter publication supabase_realtime add table lifters;
alter publication supabase_realtime add table judge_decisions;
alter publication supabase_realtime add table attempt_log;

-- Indexes
create index on lifters(meet_id, flight);
create index on judge_decisions(meet_id, lifter_id, lift_type, round);
create index on attempt_log(meet_id, logged_at desc);
