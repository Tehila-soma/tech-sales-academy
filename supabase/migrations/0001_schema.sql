-- Tech Sales Academy: schema + Row Level Security. Run once in Supabase SQL Editor.

-- ========== Profiles ==========
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  daily_goal_minutes int not null default 45 check (daily_goal_minutes between 5 and 240),
  created_at timestamptz not null default now()
);

create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ========== Course content (read-only for students) ==========
create table public.modules (
  id serial primary key,
  position int not null unique,
  title text not null,
  description text not null,
  est_minutes int not null default 0
);
create table public.lessons (
  id serial primary key,
  module_id int not null references public.modules(id) on delete cascade,
  position int not null,
  slug text not null unique,
  title text not null,
  content jsonb not null default '{}'::jsonb,
  est_minutes int not null default 15,
  unique (module_id, position)
);
create table public.quiz_questions (
  id serial primary key,
  module_id int not null references public.modules(id) on delete cascade,
  lesson_id int references public.lessons(id) on delete set null,
  kind text not null check (kind in ('multiple_choice','true_false','scenario','matching','short_answer')),
  prompt text not null,
  options jsonb,
  explanation jsonb
);
-- Correct answers live apart from questions. RLS is on with NO policies,
-- so the browser can never read them. Grading happens in a server-side function (Phase 4).
create table public.quiz_answer_keys (
  question_id int primary key references public.quiz_questions(id) on delete cascade,
  correct jsonb not null
);

-- ========== Per-user records ==========
create table public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id int not null references public.lessons(id) on delete cascade,
  status text not null default 'in_progress' check (status in ('in_progress','completed')),
  scroll_position real not null default 0,
  completed_at timestamptz,
  last_accessed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create table public.quiz_attempts (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  module_id int not null references public.modules(id) on delete cascade,
  score_pct numeric(5,2) check (score_pct between 0 and 100),
  passed boolean,
  started_at timestamptz not null default now(),
  finished_at timestamptz
);
create table public.quiz_attempt_answers (
  attempt_id bigint not null references public.quiz_attempts(id) on delete cascade,
  question_id int not null references public.quiz_questions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  answer jsonb,
  is_correct boolean,
  flagged_for_revision boolean not null default false,
  primary key (attempt_id, question_id)
);
create table public.bookmarks (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('lesson','glossary_term')),
  ref text not null,
  created_at timestamptz not null default now(),
  unique (user_id, kind, ref)
);
create table public.notes (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id int references public.lessons(id) on delete cascade,
  body text not null default '',
  updated_at timestamptz not null default now()
);
create table public.flashcard_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  term_ref text not null,
  box int not null default 1 check (box between 1 and 5),
  next_review date not null default current_date,
  primary key (user_id, term_ref)
);
create table public.practice_attempts (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  exercise_key text not null,
  response jsonb not null,
  feedback jsonb,
  score numeric(5,2),
  created_at timestamptz not null default now()
);
create table public.study_sessions (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  study_date date not null default current_date,
  minutes int not null check (minutes > 0),
  created_at timestamptz not null default now()
);

-- Indexes on the columns we filter by
create index on public.lessons (module_id, position);
create index on public.quiz_questions (module_id);
create index on public.lesson_progress (user_id, last_accessed_at desc);
create index on public.quiz_attempts (user_id, module_id);
create index on public.quiz_attempt_answers (user_id, flagged_for_revision);
create index on public.bookmarks (user_id, kind);
create index on public.notes (user_id, lesson_id);
create index on public.study_sessions (user_id, study_date);
create index on public.practice_attempts (user_id, exercise_key);

-- ========== Row Level Security ==========
alter table public.profiles enable row level security;
alter table public.modules enable row level security;
alter table public.lessons enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_answer_keys enable row level security;  -- intentionally no policy
alter table public.lesson_progress enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.quiz_attempt_answers enable row level security;
alter table public.bookmarks enable row level security;
alter table public.notes enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.study_sessions enable row level security;

create policy "own profile read" on public.profiles for select using (auth.uid() = id);
create policy "own profile update" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

create policy "signed-in read modules" on public.modules for select to authenticated using (true);
create policy "signed-in read lessons" on public.lessons for select to authenticated using (true);
create policy "signed-in read questions" on public.quiz_questions for select to authenticated using (true);

do $$
declare t text;
begin
  foreach t in array array['lesson_progress','quiz_attempts','quiz_attempt_answers','bookmarks','notes','flashcard_progress','practice_attempts','study_sessions']
  loop
    execute format('create policy "own rows" on public.%I for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id)', t);
  end loop;
end $$;

-- Starter row so you can see the dashboard read live data before content arrives
insert into public.modules (position, title, description, est_minutes) values
  (1, 'Introduction to Sales and the B2B Sales Industry', 'How businesses sell to businesses, and who does what on a sales team.', 180);
