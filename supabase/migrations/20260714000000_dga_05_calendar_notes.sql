/*
# DGA Platform - Step 5: Personal calendar notes (Dashboard widget)

Notas/recordatorios cortos que cada usuario agrega a un día del mini-calendario
del Dashboard. Cada usuario solo puede ver, crear, actualizar y borrar sus
propias notas (RLS por user_id = auth.uid()).
*/

CREATE TABLE IF NOT EXISTS calendar_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES user_profiles(id) ON DELETE CASCADE,
  date date NOT NULL,
  note text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_id, date)
);

ALTER TABLE calendar_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "calendar_notes_select" ON calendar_notes;
CREATE POLICY "calendar_notes_select" ON calendar_notes FOR SELECT TO authenticated
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "calendar_notes_insert" ON calendar_notes;
CREATE POLICY "calendar_notes_insert" ON calendar_notes FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "calendar_notes_update" ON calendar_notes;
CREATE POLICY "calendar_notes_update" ON calendar_notes FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "calendar_notes_delete" ON calendar_notes;
CREATE POLICY "calendar_notes_delete" ON calendar_notes FOR DELETE TO authenticated
  USING (user_id = auth.uid());

CREATE INDEX IF NOT EXISTS idx_calendar_notes_user_date ON calendar_notes(user_id, date);
