-- Seed file for local development

-- Create Categories
INSERT INTO public.categories (name, slug, description, sort_order)
VALUES
  ('Website', 'website', 'Proyek website atau web application', 1),
  ('Aplikasi', 'aplikasi', 'Aplikasi mobile atau desktop', 2),
  ('Jurnal', 'jurnal', 'Artikel jurnal ilmiah', 3),
  ('Modul', 'modul', 'Modul pembelajaran', 4),
  ('Media Pembelajaran', 'media-pembelajaran', 'Media pembelajaran interaktif', 5),
  ('Poster', 'poster', 'Poster akademik atau penelitian', 6),
  ('Skripsi', 'skripsi', 'Tugas akhir jenjang S1', 7),
  ('Tesis', 'tesis', 'Tugas akhir jenjang S2', 8),
  ('Disertasi', 'disertasi', 'Tugas akhir jenjang S3', 9)
ON CONFLICT (slug) DO NOTHING;

-- Create Admin User
-- UUID: 00000000-0000-0000-0000-000000000001
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000001', 'authenticated', 'authenticated', 'admin@example.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Admin User"}', now(), now(), '', '', '', '')
ON CONFLICT (id) DO NOTHING;

-- Note: profile auto-created via trigger, but update role to admin
UPDATE public.profiles SET role = 'admin', full_name = 'Admin User', institution = 'Universitas Contoh', is_active = true
WHERE id = '00000000-0000-0000-0000-000000000001';

-- Create Regular User
-- UUID: 00000000-0000-0000-0000-000000000002
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, recovery_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
VALUES
  ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000002', 'authenticated', 'authenticated', 'user@example.com', crypt('password123', gen_salt('bf')), now(), now(), now(), '{"provider":"email","providers":["email"]}', '{"full_name":"Regular User"}', now(), now(), '', '', '', '')
ON CONFLICT (id) DO NOTHING;

UPDATE public.profiles SET full_name = 'Regular User', institution = 'Universitas Contoh', study_program = 'Teknik Informatika', academic_level = 's1', is_active = true
WHERE id = '00000000-0000-0000-0000-000000000002';

-- Create sample tags
INSERT INTO public.tags (name, slug)
VALUES
  ('Machine Learning', 'machine-learning'),
  ('Web Development', 'web-development'),
  ('Data Science', 'data-science'),
  ('Internet of Things', 'internet-of-things'),
  ('Artificial Intelligence', 'artificial-intelligence'),
  ('Mobile Development', 'mobile-development'),
  ('Pendidikan', 'pendidikan'),
  ('Penelitian', 'penelitian')
ON CONFLICT (name) DO NOTHING;
