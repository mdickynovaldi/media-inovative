-- Create Admin User
-- Email: admin@pojokinovasi.com
-- Password: Admin@12345

INSERT INTO auth.users (
  instance_id, id, aud, role, email, encrypted_password,
  email_confirmed_at, recovery_sent_at, last_sign_in_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, email_change, email_change_token_new, recovery_token
)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  gen_random_uuid(),
  'authenticated',
  'authenticated',
  'admin@pojokinovasi.com',
  extensions.crypt('Admin@12345', extensions.gen_salt('bf')),
  now(), now(), now(),
  '{"provider":"email","providers":["email"]}',
  '{"full_name":"Admin Pojok Inovasi"}',
  now(), now(),
  '', '', '', ''
)
ON CONFLICT DO NOTHING;

-- Update the auto-created profile to admin role
UPDATE public.profiles
SET
  role = 'admin',
  full_name = 'Admin Pojok Inovasi',
  institution = 'Pojok Inovasi',
  is_active = true
WHERE id = (SELECT id FROM auth.users WHERE email = 'admin@pojokinovasi.com');
