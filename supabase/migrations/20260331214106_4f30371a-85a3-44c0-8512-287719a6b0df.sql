-- Fix feedback-images: add admin-only DELETE and UPDATE policies
CREATE POLICY "Admin can delete feedback images" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'feedback-images'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can update feedback images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'feedback-images'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

-- Fix lead-audios: add admin-only DELETE and UPDATE policies
CREATE POLICY "Admin can delete lead audios" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'lead-audios'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );

CREATE POLICY "Admin can update lead audios" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'lead-audios'
    AND EXISTS (
      SELECT 1 FROM public.admin_users
      WHERE admin_users.user_id = auth.uid()
    )
  );