ALTER TABLE public.inquiries
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'استفسار',
  ADD COLUMN IF NOT EXISTS image_url text;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'inquiries_kind_check'
  ) THEN
    ALTER TABLE public.inquiries
      ADD CONSTRAINT inquiries_kind_check CHECK (kind IN ('استفسار','شكوى'));
  END IF;
END $$;

DROP POLICY IF EXISTS "public upload complaint media" ON storage.objects;
CREATE POLICY "public upload complaint media"
ON storage.objects FOR INSERT TO anon, authenticated
WITH CHECK (bucket_id = 'media' AND (storage.foldername(name))[1] = 'complaints');