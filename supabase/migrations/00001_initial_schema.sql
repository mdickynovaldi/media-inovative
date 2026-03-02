-- ============================================================================
-- Academic Archive Platform — Initial Schema
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- ENUMS
-- ============================================================================

CREATE TYPE academic_level AS ENUM ('s1', 's2', 's3', 'dosen', 'peneliti');
CREATE TYPE user_role AS ENUM ('admin', 'user');
CREATE TYPE work_status AS ENUM ('draft', 'submitted', 'revision', 'approved', 'rejected', 'published');
CREATE TYPE work_type AS ENUM (
  'website', 'aplikasi', 'jurnal', 'modul',
  'media_pembelajaran', 'poster', 'skripsi',
  'tesis', 'disertasi', 'lainnya'
);
CREATE TYPE file_type AS ENUM ('pdf', 'poster', 'hki', 'other');
CREATE TYPE notification_type AS ENUM ('review_result', 'system', 'submission');

-- ============================================================================
-- TABLES
-- ============================================================================

-- Profiles (extends auth.users)
CREATE TABLE public.profiles (
  id            UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name     TEXT NOT NULL DEFAULT '',
  avatar_url    TEXT,
  bio           TEXT,
  institution   TEXT,
  study_program TEXT,
  academic_level academic_level,
  research_interests TEXT,
  email         TEXT,
  linkedin_url  TEXT,
  orcid_url     TEXT,
  google_scholar_url TEXT,
  sinta_url     TEXT,
  cv_file_path  TEXT,
  role          user_role NOT NULL DEFAULT 'user',
  is_public     BOOLEAN NOT NULL DEFAULT FALSE,
  is_active     BOOLEAN NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at    TIMESTAMPTZ
);

-- Categories (managed by admin)
CREATE TABLE public.categories (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL UNIQUE,
  description TEXT,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  is_active   BOOLEAN NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tags
CREATE TABLE public.tags (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL UNIQUE,
  slug       TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Works (karya akademik)
CREATE TABLE public.works (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  abstract     TEXT,
  category_id  UUID REFERENCES public.categories(id) ON DELETE SET NULL,
  work_type    work_type NOT NULL DEFAULT 'lainnya',
  year         INTEGER,
  status       work_status NOT NULL DEFAULT 'draft',
  is_public    BOOLEAN NOT NULL DEFAULT FALSE,
  public_slug  TEXT UNIQUE,
  view_count   INTEGER NOT NULL DEFAULT 0,
  doi          TEXT,
  license      TEXT,
  advisor      TEXT,
  affiliation  TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  published_at TIMESTAMPTZ,
  deleted_at   TIMESTAMPTZ
);

-- Work Files (PDF, poster, HKI documents)
CREATE TABLE public.work_files (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id      UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  file_type    file_type NOT NULL DEFAULT 'pdf',
  file_path    TEXT NOT NULL,
  file_name    TEXT NOT NULL,
  mime_type    TEXT NOT NULL,
  file_size    BIGINT NOT NULL DEFAULT 0,
  version_note TEXT,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Work Links (external URLs)
CREATE TABLE public.work_links (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id    UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  url        TEXT NOT NULL,
  label      TEXT NOT NULL DEFAULT 'Website',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Work Tags (junction table)
CREATE TABLE public.work_tags (
  work_id UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  tag_id  UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (work_id, tag_id)
);

-- Review Logs (moderation history)
CREATE TABLE public.review_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  work_id     UUID NOT NULL REFERENCES public.works(id) ON DELETE CASCADE,
  reviewer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  old_status  work_status,
  new_status  work_status NOT NULL,
  feedback    TEXT,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Notifications
CREATE TABLE public.notifications (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type       notification_type NOT NULL DEFAULT 'system',
  title      TEXT NOT NULL,
  message    TEXT,
  link       TEXT,
  is_read    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Audit Logs (admin actions)
CREATE TABLE public.audit_logs (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id    UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  action      TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id   UUID,
  metadata    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX idx_profiles_role ON public.profiles(role);
CREATE INDEX idx_profiles_is_public ON public.profiles(is_public) WHERE is_public = TRUE;

CREATE INDEX idx_categories_slug ON public.categories(slug);
CREATE INDEX idx_categories_sort ON public.categories(sort_order);

CREATE INDEX idx_tags_slug ON public.tags(slug);

CREATE INDEX idx_works_user_id ON public.works(user_id);
CREATE INDEX idx_works_status ON public.works(status);
CREATE INDEX idx_works_category_id ON public.works(category_id);
CREATE INDEX idx_works_public_slug ON public.works(public_slug) WHERE public_slug IS NOT NULL;
CREATE INDEX idx_works_year ON public.works(year);
CREATE INDEX idx_works_is_public ON public.works(is_public) WHERE is_public = TRUE;
CREATE INDEX idx_works_created_at ON public.works(created_at DESC);
CREATE INDEX idx_works_search ON public.works USING GIN (
  to_tsvector('indonesian', COALESCE(title, '') || ' ' || COALESCE(description, '') || ' ' || COALESCE(abstract, ''))
);

CREATE INDEX idx_work_files_work_id ON public.work_files(work_id);
CREATE INDEX idx_work_links_work_id ON public.work_links(work_id);
CREATE INDEX idx_work_tags_tag_id ON public.work_tags(tag_id);

CREATE INDEX idx_review_logs_work_id ON public.review_logs(work_id);
CREATE INDEX idx_review_logs_created_at ON public.review_logs(created_at DESC);

CREATE INDEX idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX idx_notifications_unread ON public.notifications(user_id, is_read) WHERE is_read = FALSE;

CREATE INDEX idx_audit_logs_actor ON public.audit_logs(actor_id);
CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

-- ============================================================================
-- FUNCTIONS
-- ============================================================================

-- Helper: check if current user is admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin' AND deleted_at IS NULL
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper: check if current user owns a work
CREATE OR REPLACE FUNCTION public.owns_work(work_uuid UUID)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.works
    WHERE id = work_uuid AND user_id = auth.uid() AND deleted_at IS NULL
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Trigger: auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER set_works_updated_at
  BEFORE UPDATE ON public.works
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger: auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    NEW.email
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================================
-- ROW LEVEL SECURITY
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.work_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.review_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- ---------- PROFILES ----------

-- Users can read their own profile
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT USING (auth.uid() = id);

-- Anyone can read public profiles
CREATE POLICY profiles_select_public ON public.profiles
  FOR SELECT USING (is_public = TRUE AND deleted_at IS NULL);

-- Admin can read all profiles
CREATE POLICY profiles_select_admin ON public.profiles
  FOR SELECT USING (public.is_admin());

-- Users can update their own profile (but not role)
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id AND role = (SELECT role FROM public.profiles WHERE id = auth.uid()));

-- Admin can update any profile
CREATE POLICY profiles_update_admin ON public.profiles
  FOR UPDATE USING (public.is_admin());

-- ---------- CATEGORIES ----------

-- Anyone can read active categories
CREATE POLICY categories_select_all ON public.categories
  FOR SELECT USING (is_active = TRUE);

-- Admin can read all categories (including inactive)
CREATE POLICY categories_select_admin ON public.categories
  FOR SELECT USING (public.is_admin());

-- Admin can insert categories
CREATE POLICY categories_insert_admin ON public.categories
  FOR INSERT WITH CHECK (public.is_admin());

-- Admin can update categories
CREATE POLICY categories_update_admin ON public.categories
  FOR UPDATE USING (public.is_admin());

-- Admin can delete categories
CREATE POLICY categories_delete_admin ON public.categories
  FOR DELETE USING (public.is_admin());

-- ---------- TAGS ----------

-- Anyone authenticated can read tags
CREATE POLICY tags_select_all ON public.tags
  FOR SELECT USING (TRUE);

-- Authenticated users can create tags
CREATE POLICY tags_insert_auth ON public.tags
  FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);

-- Admin can delete tags
CREATE POLICY tags_delete_admin ON public.tags
  FOR DELETE USING (public.is_admin());

-- ---------- WORKS ----------

-- Users can read their own works
CREATE POLICY works_select_own ON public.works
  FOR SELECT USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Anyone can read published public works
CREATE POLICY works_select_public ON public.works
  FOR SELECT USING (is_public = TRUE AND status = 'published' AND deleted_at IS NULL);

-- Admin can read all works
CREATE POLICY works_select_admin ON public.works
  FOR SELECT USING (public.is_admin());

-- Users can insert their own works
CREATE POLICY works_insert_own ON public.works
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own works
CREATE POLICY works_update_own ON public.works
  FOR UPDATE USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Admin can update any work (for status changes)
CREATE POLICY works_update_admin ON public.works
  FOR UPDATE USING (public.is_admin());

-- Users can delete their own works (soft delete)
CREATE POLICY works_delete_own ON public.works
  FOR DELETE USING (auth.uid() = user_id);

-- ---------- WORK FILES ----------

-- Users can read files of their own works
CREATE POLICY work_files_select_own ON public.work_files
  FOR SELECT USING (public.owns_work(work_id));

-- Anyone can read files of published public works
CREATE POLICY work_files_select_public ON public.work_files
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.works
      WHERE works.id = work_files.work_id
        AND works.is_public = TRUE
        AND works.status = 'published'
        AND works.deleted_at IS NULL
    )
  );

-- Admin can read all files
CREATE POLICY work_files_select_admin ON public.work_files
  FOR SELECT USING (public.is_admin());

-- Users can insert files for their own works
CREATE POLICY work_files_insert_own ON public.work_files
  FOR INSERT WITH CHECK (public.owns_work(work_id));

-- Users can delete files of their own works
CREATE POLICY work_files_delete_own ON public.work_files
  FOR DELETE USING (public.owns_work(work_id));

-- ---------- WORK LINKS ----------

-- Users can read links of their own works
CREATE POLICY work_links_select_own ON public.work_links
  FOR SELECT USING (public.owns_work(work_id));

-- Anyone can read links of published public works
CREATE POLICY work_links_select_public ON public.work_links
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.works
      WHERE works.id = work_links.work_id
        AND works.is_public = TRUE
        AND works.status = 'published'
        AND works.deleted_at IS NULL
    )
  );

-- Admin can read all links
CREATE POLICY work_links_select_admin ON public.work_links
  FOR SELECT USING (public.is_admin());

-- Users can manage links for their own works
CREATE POLICY work_links_insert_own ON public.work_links
  FOR INSERT WITH CHECK (public.owns_work(work_id));

CREATE POLICY work_links_update_own ON public.work_links
  FOR UPDATE USING (public.owns_work(work_id));

CREATE POLICY work_links_delete_own ON public.work_links
  FOR DELETE USING (public.owns_work(work_id));

-- ---------- WORK TAGS ----------

-- Anyone can read work tags (for public works too)
CREATE POLICY work_tags_select_all ON public.work_tags
  FOR SELECT USING (TRUE);

-- Users can manage tags on their own works
CREATE POLICY work_tags_insert_own ON public.work_tags
  FOR INSERT WITH CHECK (public.owns_work(work_id));

CREATE POLICY work_tags_delete_own ON public.work_tags
  FOR DELETE USING (public.owns_work(work_id));

-- ---------- REVIEW LOGS ----------

-- Work owners can read reviews of their works
CREATE POLICY review_logs_select_owner ON public.review_logs
  FOR SELECT USING (public.owns_work(work_id));

-- Admin can read all reviews
CREATE POLICY review_logs_select_admin ON public.review_logs
  FOR SELECT USING (public.is_admin());

-- Only admin can create reviews
CREATE POLICY review_logs_insert_admin ON public.review_logs
  FOR INSERT WITH CHECK (public.is_admin());

-- ---------- NOTIFICATIONS ----------

-- Users can read their own notifications
CREATE POLICY notifications_select_own ON public.notifications
  FOR SELECT USING (auth.uid() = user_id);

-- Users can update their own notifications (mark as read)
CREATE POLICY notifications_update_own ON public.notifications
  FOR UPDATE USING (auth.uid() = user_id);

-- System/admin can insert notifications (via service role or triggers)
CREATE POLICY notifications_insert_admin ON public.notifications
  FOR INSERT WITH CHECK (public.is_admin() OR auth.uid() = user_id);

-- Users can delete their own notifications
CREATE POLICY notifications_delete_own ON public.notifications
  FOR DELETE USING (auth.uid() = user_id);

-- ---------- AUDIT LOGS ----------

-- Only admin can read audit logs
CREATE POLICY audit_logs_select_admin ON public.audit_logs
  FOR SELECT USING (public.is_admin());

-- Only admin can insert audit logs
CREATE POLICY audit_logs_insert_admin ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_admin());

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('cv-files', 'cv-files', FALSE, 10485760, ARRAY['application/pdf']),
  ('work-pdfs', 'work-pdfs', FALSE, 20971520, ARRAY['application/pdf']),
  ('work-posters', 'work-posters', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('work-hki', 'work-hki', FALSE, 20971520, ARRAY['application/pdf', 'image/jpeg', 'image/png'])
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- STORAGE POLICIES
-- ============================================================================

-- Avatars: public read, owner upload/delete
CREATE POLICY avatars_select ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');

CREATE POLICY avatars_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY avatars_update ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY avatars_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- CV Files: owner only
CREATE POLICY cv_files_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'cv-files'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

CREATE POLICY cv_files_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'cv-files'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY cv_files_update ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'cv-files'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY cv_files_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'cv-files'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Work PDFs: owner + public for published works
CREATE POLICY work_pdfs_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'work-pdfs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

CREATE POLICY work_pdfs_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'work-pdfs'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_pdfs_update ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'work-pdfs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_pdfs_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'work-pdfs'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Work Posters: public read, owner upload
CREATE POLICY work_posters_select ON storage.objects
  FOR SELECT USING (bucket_id = 'work-posters');

CREATE POLICY work_posters_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'work-posters'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_posters_update ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'work-posters'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_posters_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'work-posters'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

-- Work HKI: owner + admin only
CREATE POLICY work_hki_select ON storage.objects
  FOR SELECT USING (
    bucket_id = 'work-hki'
    AND (
      (storage.foldername(name))[1] = auth.uid()::TEXT
      OR public.is_admin()
    )
  );

CREATE POLICY work_hki_insert ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'work-hki'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_hki_update ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'work-hki'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );

CREATE POLICY work_hki_delete ON storage.objects
  FOR DELETE USING (
    bucket_id = 'work-hki'
    AND (storage.foldername(name))[1] = auth.uid()::TEXT
  );
