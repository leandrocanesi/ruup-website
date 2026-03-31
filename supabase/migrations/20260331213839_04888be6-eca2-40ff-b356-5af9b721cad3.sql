-- Fix lead-audios storage SELECT policy: restrict to admin users only
DROP POLICY IF EXISTS "Admin can view audio files" ON storage.objects;
CREATE POLICY "Admin can view audio files" ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id = 'lead-audios'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );