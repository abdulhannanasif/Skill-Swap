-- ============================================================================
-- SkillSwap Campus — Migration 0004: Storage Buckets & Security Policies
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'profile-images',
    'profile-images',
    TRUE,
    3145728, -- 3 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'community-images',
    'community-images',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'skill-images',
    'skill-images',
    TRUE,
    5242880, -- 5 MB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access for uploaded media in these 3 buckets
CREATE POLICY "storage_public_read_campus_buckets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id IN ('profile-images', 'community-images', 'skill-images'));

-- Authenticated users can upload only inside their own <auth.uid()>/... folder
CREATE POLICY "storage_authenticated_upload_own_folder"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('profile-images', 'community-images', 'skill-images')
    AND (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Authenticated users can update only their own files
CREATE POLICY "storage_authenticated_update_own_folder"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'community-images', 'skill-images')
    AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select private.is_admin()))
  )
  WITH CHECK (
    bucket_id IN ('profile-images', 'community-images', 'skill-images')
    AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select private.is_admin()))
  );

-- Authenticated users (or admin) can delete only their own files
CREATE POLICY "storage_authenticated_delete_own_folder"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('profile-images', 'community-images', 'skill-images')
    AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select private.is_admin()))
  );
