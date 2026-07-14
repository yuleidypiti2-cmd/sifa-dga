/*
# DGA Platform - Step 2: Courses, modules, enrollments, evaluations
*/

CREATE TABLE IF NOT EXISTS courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  department_id uuid REFERENCES departments(id),
  instructor_id uuid REFERENCES user_profiles(id),
  duration_hours numeric(5,1) DEFAULT 0,
  objectives text[] DEFAULT '{}',
  passing_score integer NOT NULL DEFAULT 70,
  thumbnail_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','archived')),
  order_index integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE courses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "courses_select" ON courses;
CREATE POLICY "courses_select" ON courses FOR SELECT TO authenticated
  USING (status = 'published' OR instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "courses_insert" ON courses;
CREATE POLICY "courses_insert" ON courses FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "courses_update" ON courses;
CREATE POLICY "courses_update" ON courses FOR UPDATE TO authenticated
  USING (instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'))
  WITH CHECK (instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

DROP POLICY IF EXISTS "courses_delete" ON courses;
CREATE POLICY "courses_delete" ON courses FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS course_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  module_type text NOT NULL DEFAULT 'video' CHECK (module_type IN ('video','document','simulation','evaluation')),
  content_url text,
  content_data jsonb DEFAULT '{}',
  duration_minutes integer DEFAULT 0,
  order_index integer DEFAULT 0,
  is_required boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE course_modules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "modules_select" ON course_modules;
CREATE POLICY "modules_select" ON course_modules FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.status = 'published' OR c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "modules_insert" ON course_modules;
CREATE POLICY "modules_insert" ON course_modules FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "modules_update" ON course_modules;
CREATE POLICY "modules_update" ON course_modules FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))))
  WITH CHECK (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "modules_delete" ON course_modules;
CREATE POLICY "modules_delete" ON course_modules FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

CREATE TABLE IF NOT EXISTS course_enrollments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES user_profiles(id) ON DELETE CASCADE,
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'enrolled' CHECK (status IN ('enrolled','in_progress','completed','failed')),
  progress_percent integer NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  score numeric(5,2),
  assigned_by uuid REFERENCES user_profiles(id),
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, course_id)
);

ALTER TABLE course_enrollments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "enrollments_select" ON course_enrollments;
CREATE POLICY "enrollments_select" ON course_enrollments FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "enrollments_insert" ON course_enrollments;
CREATE POLICY "enrollments_insert" ON course_enrollments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "enrollments_update" ON course_enrollments;
CREATE POLICY "enrollments_update" ON course_enrollments FOR UPDATE TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))
  WITH CHECK (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "enrollments_delete" ON course_enrollments;
CREATE POLICY "enrollments_delete" ON course_enrollments FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS module_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enrollment_id uuid NOT NULL REFERENCES course_enrollments(id) ON DELETE CASCADE,
  module_id uuid NOT NULL REFERENCES course_modules(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed')),
  time_spent_minutes integer DEFAULT 0,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(enrollment_id, module_id)
);

ALTER TABLE module_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "mod_progress_select" ON module_progress;
CREATE POLICY "mod_progress_select" ON module_progress FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM course_enrollments e WHERE e.id = enrollment_id AND (e.user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "mod_progress_insert" ON module_progress;
CREATE POLICY "mod_progress_insert" ON module_progress FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM course_enrollments e WHERE e.id = enrollment_id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "mod_progress_update" ON module_progress;
CREATE POLICY "mod_progress_update" ON module_progress FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM course_enrollments e WHERE e.id = enrollment_id AND e.user_id = auth.uid()))
  WITH CHECK (EXISTS (SELECT 1 FROM course_enrollments e WHERE e.id = enrollment_id AND e.user_id = auth.uid()));

DROP POLICY IF EXISTS "mod_progress_delete" ON module_progress;
CREATE POLICY "mod_progress_delete" ON module_progress FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id uuid NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  questions jsonb NOT NULL DEFAULT '[]',
  passing_score integer NOT NULL DEFAULT 70,
  time_limit_minutes integer DEFAULT 60,
  max_attempts integer DEFAULT 3,
  is_final boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE evaluations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "evals_select" ON evaluations;
CREATE POLICY "evals_select" ON evaluations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.status = 'published' OR c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "evals_insert" ON evaluations;
CREATE POLICY "evals_insert" ON evaluations FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "evals_update" ON evaluations;
CREATE POLICY "evals_update" ON evaluations FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))))
  WITH CHECK (EXISTS (SELECT 1 FROM courses c WHERE c.id = course_id AND (c.instructor_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')))));

DROP POLICY IF EXISTS "evals_delete" ON evaluations;
CREATE POLICY "evals_delete" ON evaluations FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE TABLE IF NOT EXISTS evaluation_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES user_profiles(id) ON DELETE CASCADE,
  evaluation_id uuid NOT NULL REFERENCES evaluations(id) ON DELETE CASCADE,
  enrollment_id uuid REFERENCES course_enrollments(id),
  answers jsonb DEFAULT '[]',
  score numeric(5,2),
  passed boolean,
  attempt_number integer NOT NULL DEFAULT 1,
  started_at timestamptz DEFAULT now(),
  completed_at timestamptz
);

ALTER TABLE evaluation_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "attempts_select" ON evaluation_attempts;
CREATE POLICY "attempts_select" ON evaluation_attempts FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role IN ('admin','instructor')));

DROP POLICY IF EXISTS "attempts_insert" ON evaluation_attempts;
CREATE POLICY "attempts_insert" ON evaluation_attempts FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "attempts_update" ON evaluation_attempts;
CREATE POLICY "attempts_update" ON evaluation_attempts FOR UPDATE TO authenticated
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "attempts_delete" ON evaluation_attempts;
CREATE POLICY "attempts_delete" ON evaluation_attempts FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM user_profiles WHERE id = auth.uid() AND role = 'admin'));

CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_department ON courses(department_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_user ON course_enrollments(user_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course ON course_enrollments(course_id);
