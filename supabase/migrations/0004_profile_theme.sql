-- E75: appearance in the profile, so it follows the user to every device.
-- theme: surface variant; accent: preset name or a free color as #RRGGBB.
-- Prepared by the platform helper; applied by the app lead (supabase db push).
-- The existing row level security of profiles (own row only) covers the columns.

alter table public.profiles
  add column if not exists theme text check (theme in ('dark', 'light', 'white')),
  add column if not exists accent text check (accent ~ '^(blue|pink|green|#[0-9A-Fa-f]{6})$');

comment on column public.profiles.theme is 'Surface variant of the app: dark, light or white; null = not chosen yet.';
comment on column public.profiles.accent is 'Accent color: blue, pink, green or #RRGGBB; null = not chosen yet.';
