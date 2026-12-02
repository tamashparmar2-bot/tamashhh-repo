-- YASHFX Supabase Row Level Security (RLS) Policies
-- Run this migration in your Supabase SQL Editor to enforce server-side admin authorization.

-- 1. Authorized Administrators Table
CREATE TABLE IF NOT EXISTS public.admin_users (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.admin_users ENABLE ROW LEVEL SECURITY;

-- Only admins can read the admin_users list
DROP POLICY IF EXISTS "Admins can view admin_users" ON public.admin_users;
CREATE POLICY "Admins can view admin_users"
  ON public.admin_users
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Security-definer helper function to check admin authorization
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users
    WHERE user_id = auth.uid()
  );
$$;

-- 2. Protected Resources Table (/resources)
CREATE TABLE IF NOT EXISTS public.resources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size TEXT NOT NULL,
  file_type TEXT NOT NULL,
  downloads INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.resources ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view resources" ON public.resources;
CREATE POLICY "Public can view resources"
  ON public.resources
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Only admins can insert resources" ON public.resources;
CREATE POLICY "Only admins can insert resources"
  ON public.resources
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can update resources" ON public.resources;
CREATE POLICY "Only admins can update resources"
  ON public.resources
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete resources" ON public.resources;
CREATE POLICY "Only admins can delete resources"
  ON public.resources
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 3. Client Portal Projects Table (/portal)
ALTER TABLE public.client_portal_projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view client_portal_projects" ON public.client_portal_projects;
CREATE POLICY "Public can view client_portal_projects"
  ON public.client_portal_projects
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Only admins can insert client_portal_projects" ON public.client_portal_projects;
CREATE POLICY "Only admins can insert client_portal_projects"
  ON public.client_portal_projects
  FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can update client_portal_projects" ON public.client_portal_projects;
CREATE POLICY "Only admins can update client_portal_projects"
  ON public.client_portal_projects
  FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "Only admins can delete client_portal_projects" ON public.client_portal_projects;
CREATE POLICY "Only admins can delete client_portal_projects"
  ON public.client_portal_projects
  FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 4. Contact Form Submissions (/contact)
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can submit contact_submissions" ON public.contact_submissions;
CREATE POLICY "Public can submit contact_submissions"
  ON public.contact_submissions
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Only admins can read contact_submissions" ON public.contact_submissions;
CREATE POLICY "Only admins can read contact_submissions"
  ON public.contact_submissions
  FOR SELECT
  TO authenticated
  USING (public.is_admin());

-- IMPORTANT: After creating your admin user in Supabase Authentication -> Users,
-- register them as an authorized admin by running:
-- INSERT INTO public.admin_users (user_id, email)
-- SELECT id, email FROM auth.users WHERE email = 'your-admin-email@yashfx.in';
