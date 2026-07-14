export type UserRole = 'admin' | 'instructor' | 'collaborator' | 'contributor';

export interface UserProfile {
  id: string;
  full_name: string;
  email: string;
  department_id?: string;
  position?: string;
  employee_code?: string;
  role: UserRole;
  avatar_url?: string;
  phone?: string;
  area?: string;
  supervisor?: string;
  join_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  department?: Department;
}

export interface Department {
  id: string;
  name: string;
  code: string;
  description?: string;
  created_at: string;
}

export interface Course {
  id: string;
  title: string;
  description?: string;
  department_id?: string;
  instructor_id?: string;
  duration_hours: number;
  objectives: string[];
  passing_score: number;
  thumbnail_url?: string;
  status: 'draft' | 'published' | 'archived';
  order_index: number;
  created_at: string;
  updated_at: string;
  department?: Department;
  instructor?: UserProfile;
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  module_type: 'video' | 'document' | 'simulation' | 'evaluation';
  content_url?: string;
  content_data?: Record<string, unknown>;
  duration_minutes: number;
  order_index: number;
  is_required: boolean;
  created_at: string;
}

export interface CourseEnrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'failed';
  progress_percent: number;
  score?: number;
  assigned_by?: string;
  started_at?: string;
  completed_at?: string;
  created_at: string;
  course?: Course;
  user?: UserProfile;
}

export interface Evaluation {
  id: string;
  course_id: string;
  title: string;
  description?: string;
  questions: EvaluationQuestion[];
  passing_score: number;
  time_limit_minutes?: number;
  max_attempts: number;
  is_final: boolean;
  created_at: string;
}

export interface EvaluationQuestion {
  id: string;
  text: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

export interface EvaluationAttempt {
  id: string;
  user_id: string;
  evaluation_id: string;
  enrollment_id?: string;
  answers: number[];
  score?: number;
  passed?: boolean;
  attempt_number: number;
  started_at: string;
  completed_at?: string;
}

export interface Certificate {
  id: string;
  user_id: string;
  course_id: string;
  enrollment_id?: string;
  certificate_code: string;
  issued_at: string;
  valid_until?: string;
  is_revoked: boolean;
  course?: Course;
  user?: UserProfile;
}

export interface LibraryItem {
  id: string;
  title: string;
  description?: string;
  category: 'law' | 'regulation' | 'resolution' | 'procedure' | 'guide' | 'presentation' | 'video' | 'manual' | 'other';
  file_url?: string;
  external_url?: string;
  file_type?: string;
  file_size_kb?: number;
  tags: string[];
  department_id?: string;
  uploaded_by?: string;
  is_published: boolean;
  created_at: string;
  department?: Department;
}

export interface SimulatorCase {
  id: string;
  case_number: string;
  title: string;
  description?: string;
  declaration_number: string;
  importer: string;
  exporter: string;
  agent: string;
  departure_country: string;
  arrival_date?: string;
  dispatch_type: string;
  cargo_description?: string;
  declared_value?: number;
  currency: string;
  case_data: SimulatorCaseData;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  correct_decision?: string;
  explanation?: string;
  is_active: boolean;
  created_at: string;
}

export interface SimulatorHistoryEvent {
  date: string;
  action: string;
  user: string;
  type: 'info' | 'warning' | 'error';
}

export interface SimulatorCaseData {
  documents: SimulatorDocument[];
  verifications: SimulatorVerification[];
  options: string[];
  history?: SimulatorHistoryEvent[];
}

export interface SimulatorDocument {
  name: string;
  status: string;
  discrepancy?: boolean;
  declared?: number;
  actual?: number;
  note?: string;
}

export interface SimulatorVerification {
  type: string;
  status: 'conforme' | 'alerta' | 'critico' | 'alto' | 'medio';
  detail: string;
}

export interface Notification {
  id: string;
  user_id?: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  is_read: boolean;
  action_url?: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: 'low' | 'normal' | 'high' | 'urgent';
  published_by?: string;
  published_at: string;
  expires_at?: string;
  is_active: boolean;
}

export interface CalendarNote {
  id: string;
  user_id?: string;
  /** Fecha en formato YYYY-MM-DD (clave del día, sin hora) */
  date: string;
  note: string;
  created_at: string;
}
