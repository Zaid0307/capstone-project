-- E93: the user's training equipment in the profile, so the exercise library and
-- the exercise selection show matching exercises on every device.
-- training_equipment: { "place": "home" | "gym" | "custom", "equipment": ["dumbbells", …] }
--   place "gym" means everything is there (equipment empty); "home" and "custom"
--   list the equipment ids of the app (src/data/equipment.js). null = not chosen.
-- Prepared by the planning helper; applied by the app lead (supabase db push).
-- The existing row level security of profiles (own row only) covers the column.

alter table public.profiles
  add column if not exists training_equipment jsonb
    check (
      training_equipment is null
      or (
        jsonb_typeof(training_equipment) = 'object'
        and training_equipment ->> 'place' in ('home', 'gym', 'custom')
        and jsonb_typeof(coalesce(training_equipment -> 'equipment', '[]'::jsonb)) = 'array'
        and jsonb_array_length(coalesce(training_equipment -> 'equipment', '[]'::jsonb)) <= 100
      )
    );

comment on column public.profiles.training_equipment is
  'Training equipment of the user: {place: home|gym|custom, equipment: [ids]}; null = not chosen yet.';
