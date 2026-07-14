/*
# DGA Platform - Step 3: Certificates, library, simulator, notifications, announcements
*/

CREATE TABLE IF NOT EXISTS certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  enrollment_id uuid REFERENCES course_enrollments(id),
  certificate_code text NOT NULL UNIQUE DEFAULT upper(substr(md5(random()::text || clock_timestamp()::text), 1, 12)),
  issued_at timestamptz DEFAULT now(),
  valid_until timestamptz,
  is_revoked boolean DEFAULT false
);

ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "certs_select" ON certificates;
CREATE POLICY "certs_select" ON certificates FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "certs_insert" ON certificates;
CREATE POLICY "certs_insert" ON certificates FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')) OR user_id = auth.uid());

DROP POLICY IF EXISTS "certs_update" ON certificates;
CREATE POLICY "certs_update" ON certificates FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "certs_delete" ON certificates;
CREATE POLICY "certs_delete" ON certificates FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS library_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  category text NOT NULL DEFAULT 'document' CHECK (category IN ('law','regulation','resolution','procedure','guide','presentation','video','manual','other')),
  file_url text,
  external_url text,
  file_type text,
  file_size_kb integer,
  tags text[] DEFAULT '{}',
  department_id uuid REFERENCES departments(id),
  uploaded_by uuid REFERENCES user_profiles(id),
  is_published boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE library_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "library_select" ON library_items;
CREATE POLICY "library_select" ON library_items FOR SELECT TO authenticated
  USING (is_published = true OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "library_insert" ON library_items;
CREATE POLICY "library_insert" ON library_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "library_update" ON library_items;
CREATE POLICY "library_update" ON library_items FOR UPDATE TO authenticated
  USING (uploaded_by = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (uploaded_by = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "library_delete" ON library_items;
CREATE POLICY "library_delete" ON library_items FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS simulator_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_number text NOT NULL UNIQUE,
  title text NOT NULL,
  description text,
  declaration_number text NOT NULL,
  importer text NOT NULL,
  exporter text NOT NULL,
  agent text NOT NULL,
  departure_country text NOT NULL,
  arrival_date date,
  dispatch_type text DEFAULT 'Importación Definitiva',
  cargo_description text,
  declared_value numeric(15,2),
  currency text DEFAULT 'USD',
  case_data jsonb DEFAULT '{}',
  difficulty text NOT NULL DEFAULT 'beginner' CHECK (difficulty IN ('beginner','intermediate','advanced')),
  correct_decision text,
  explanation text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE simulator_cases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sim_cases_select" ON simulator_cases;
CREATE POLICY "sim_cases_select" ON simulator_cases FOR SELECT TO authenticated
  USING (is_active = true OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "sim_cases_insert" ON simulator_cases;
CREATE POLICY "sim_cases_insert" ON simulator_cases FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "sim_cases_update" ON simulator_cases;
CREATE POLICY "sim_cases_update" ON simulator_cases FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "sim_cases_delete" ON simulator_cases;
CREATE POLICY "sim_cases_delete" ON simulator_cases FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS simulator_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES user_profiles(id) ON DELETE CASCADE,
  case_id uuid NOT NULL REFERENCES simulator_cases(id) ON DELETE CASCADE,
  decisions jsonb DEFAULT '[]',
  final_result text,
  score numeric(5,2),
  passed boolean,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE simulator_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "sim_attempts_select" ON simulator_attempts;
CREATE POLICY "sim_attempts_select" ON simulator_attempts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "sim_attempts_insert" ON simulator_attempts;
CREATE POLICY "sim_attempts_insert" ON simulator_attempts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "sim_attempts_update" ON simulator_attempts;
CREATE POLICY "sim_attempts_update" ON simulator_attempts FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "sim_attempts_delete" ON simulator_attempts;
CREATE POLICY "sim_attempts_delete" ON simulator_attempts FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES user_profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  message text NOT NULL,
  type text NOT NULL DEFAULT 'info' CHECK (type IN ('info','warning','success','error')),
  is_read boolean DEFAULT false,
  action_url text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "notif_select" ON notifications;
CREATE POLICY "notif_select" ON notifications FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR user_id IS NULL OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "notif_insert" ON notifications;
CREATE POLICY "notif_insert" ON notifications FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin') OR user_id = auth.uid());

DROP POLICY IF EXISTS "notif_update" ON notifications;
CREATE POLICY "notif_update" ON notifications FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "notif_delete" ON notifications;
CREATE POLICY "notif_delete" ON notifications FOR DELETE TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content text NOT NULL,
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low','normal','high','urgent')),
  published_by uuid REFERENCES user_profiles(id),
  published_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  is_active boolean DEFAULT true
);

ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "ann_select" ON announcements;
CREATE POLICY "ann_select" ON announcements FOR SELECT TO authenticated
  USING (is_active = true OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "ann_insert" ON announcements;
CREATE POLICY "ann_insert" ON announcements FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "ann_update" ON announcements;
CREATE POLICY "ann_update" ON announcements FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "ann_delete" ON announcements;
CREATE POLICY "ann_delete" ON announcements FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE INDEX IF NOT EXISTS idx_certs_user ON certificates(user_id);
CREATE INDEX IF NOT EXISTS idx_certs_code ON certificates(certificate_code);
CREATE INDEX IF NOT EXISTS idx_library_category ON library_items(category);
CREATE INDEX IF NOT EXISTS idx_sim_cases_active ON simulator_cases(is_active);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
