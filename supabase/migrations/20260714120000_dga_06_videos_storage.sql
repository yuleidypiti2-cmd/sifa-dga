/*
# DGA Platform - Step 6: Storage bucket for training videos

Bucket público "videos" donde viven los videos de capacitación de todas las
áreas (Inducción General y, más adelante, las demás áreas operativas).
Lectura pública (cualquiera con el link puede reproducirlos, igual que el
resto de recursos de la Biblioteca); solo admin/instructor pueden subir,
reemplazar o borrar archivos.

Convención de nombre de archivo (ver src/lib/media.ts):
  {modulo}-{NN}-{seccion-slug}.mp4
Ej.: induccion-01-bienvenida.mp4, induccion-04-que-es-un-bl.mp4
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('videos', 'videos', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "videos_public_select" ON storage.objects;
CREATE POLICY "videos_public_select" ON storage.objects FOR SELECT
  USING (bucket_id = 'videos');

DROP POLICY IF EXISTS "videos_admin_insert" ON storage.objects;
CREATE POLICY "videos_admin_insert" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'videos'
    AND EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );

DROP POLICY IF EXISTS "videos_admin_update" ON storage.objects;
CREATE POLICY "videos_admin_update" ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'videos'
    AND EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  )
  WITH CHECK (
    bucket_id = 'videos'
    AND EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );

DROP POLICY IF EXISTS "videos_admin_delete" ON storage.objects;
CREATE POLICY "videos_admin_delete" ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'videos'
    AND EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin', 'instructor'))
  );
