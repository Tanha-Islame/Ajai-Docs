insert into public.app_users (id, name, email)
values
  ('11111111-1111-4111-8111-111111111111', 'Tanha Islam', 'tanha@example.com'),
  ('22222222-2222-4222-8222-222222222222', 'Alex Rivera', 'alex@example.com'),
  ('33333333-3333-4333-8333-333333333333', 'Reviewer User', 'reviewer@example.com')
on conflict (email) do update
set
  id = excluded.id,
  name = excluded.name;
