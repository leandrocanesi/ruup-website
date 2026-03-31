-- Fix admin_users SELECT policy: restrict from 'public' to 'authenticated' only
DROP POLICY IF EXISTS "Admin users can view their own data" ON public.admin_users;
CREATE POLICY "Admin users can view their own data"
  ON public.admin_users FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);