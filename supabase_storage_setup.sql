-- ==========================================
-- MindMerge AI — Supabase Storage Setup Script
-- Paste this script directly into your Supabase SQL Editor.
-- ==========================================

-- 1. Create a public bucket for PDF attachments
INSERT INTO storage.buckets (id, name, public)
VALUES ('note-attachments', 'note-attachments', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- 2. Policy: Allow anyone (public) to view and download PDF files in this bucket
DROP POLICY IF EXISTS "Allow public read access to note-attachments" ON storage.objects;
CREATE POLICY "Allow public read access to note-attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'note-attachments');

-- 3. Policy: Allow authenticated users to upload PDF notes into their own folder
DROP POLICY IF EXISTS "Allow authenticated users to upload to note-attachments" ON storage.objects;
CREATE POLICY "Allow authenticated users to upload to note-attachments"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'note-attachments'
  AND (select auth.uid()) IS NOT NULL
  AND (storage.foldername(name))[1] = (select auth.uid())::text
);

-- 4. Policy: Allow owners to update/modify their uploaded PDFs
DROP POLICY IF EXISTS "Allow users to update their own note-attachments" ON storage.objects;
CREATE POLICY "Allow users to update their own note-attachments"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'note-attachments' AND (select auth.uid()) = owner)
WITH CHECK (bucket_id = 'note-attachments' AND (select auth.uid()) = owner);

-- 5. Policy: Allow owners to delete their uploaded PDFs
DROP POLICY IF EXISTS "Allow users to delete their own note-attachments" ON storage.objects;
CREATE POLICY "Allow users to delete their own note-attachments"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'note-attachments' AND (select auth.uid()) = owner);
