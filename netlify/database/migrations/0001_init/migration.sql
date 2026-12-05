-- Ascent schema: workout templates, their exercises, completed workouts
-- (with the weight used per exercise), and app settings.

CREATE TABLE workouts (
  id          text PRIMARY KEY,
  position    integer NOT NULL,
  name        text NOT NULL,
  focus       text NOT NULL DEFAULT '',
  cycle       boolean NOT NULL DEFAULT false,
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE exercises (
  id          text PRIMARY KEY,
  workout_id  text NOT NULL REFERENCES workouts(id) ON DELETE CASCADE,
  position    integer NOT NULL,
  name        text NOT NULL,
  weight      numeric NOT NULL DEFAULT 0,
  format      text NOT NULL CHECK (format IN ('3x12', '3x8'))
);
CREATE INDEX exercises_workout_idx ON exercises (workout_id, position);

-- A completed workout. workout_id is not a foreign key so history survives
-- deleting or resetting a workout.
CREATE TABLE sessions (
  id            text PRIMARY KEY,
  workout_id    text,
  name          text NOT NULL,
  completed_at  timestamptz NOT NULL,
  minutes       integer NOT NULL
);
CREATE INDEX sessions_completed_idx ON sessions (completed_at DESC);

-- Strength history: one row per exercise per completed workout.
CREATE TABLE session_exercises (
  session_id      text NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  position        integer NOT NULL,
  exercise_id     text,
  name            text NOT NULL,
  weight          numeric NOT NULL,
  format          text NOT NULL,
  reps            integer NOT NULL,
  completed_sets  integer NOT NULL,
  PRIMARY KEY (session_id, position)
);
CREATE INDEX session_exercises_name_idx ON session_exercises (lower(name));

CREATE TABLE app_settings (
  key         text PRIMARY KEY,
  value       jsonb NOT NULL,
  updated_at  timestamptz NOT NULL DEFAULT now()
);
