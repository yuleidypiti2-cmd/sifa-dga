import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen, Award, CheckCircle,
  ClipboardList, ArrowRight, Building2, GraduationCap,
  Lightbulb, RotateCcw, Download, PartyPopper, Layers, Monitor, Library,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useInductionStatus } from '../lib/induction';
import { useCountUp } from '../lib/useCountUp';
import { supabase } from '../lib/supabase';
import { SkeletonCard } from '../components/Layout';
import CalendarWidget from '../components/CalendarWidget';
import type { CourseEnrollment, Certificate, Announcement } from '../types';
import type { PageKey } from '../components/Layout';

interface Props { onNavigate: (page: PageKey, param?: string) => void; }

/* Estilo de tarjeta "premium" — blanco plano, borde fino, sombra muy suave.
   Se mantiene la clase `card` (además del style) porque las reglas de color
   de texto (.card .text-slate-*) dependen de ese ancestro para forzar tinta
   oscura sobre fondo claro; el `style` sólo reemplaza look visual (fondo,
   radio, sombra) sin tocar esa cascada ni los tokens de color del Bloque 1. */
const PANEL_STYLE: React.CSSProperties = {
  background: 'linear-gradient(90deg, #2563eb, #16a34a) top / 100% 3px no-repeat, #ffffff',
  borderRadius: 16,
  border: '1px solid #e6e9ee',
  boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 6px 16px rgba(15,23,42,0.04)',
};

/* ─── Entrada en cascada — cada bloque aparece con un delay progresivo ──── */
function Reveal({ delay, className, children }: { delay: number; className?: string; children: React.ReactNode }) {
  return (
    <div className={`animate-fade-in ${className ?? ''}`} style={{ animationDelay: `${delay}ms`, animationFillMode: 'both' }}>
      {children}
    </div>
  );
}

/* ─── Demo data ──────────────────────────────────────────────────────────── */
const DEMO_ENROLLMENTS: CourseEnrollment[] = [
  {
    id: 'enr-1', user_id: 'demo-user', course_id: 'curso-1',
    status: 'completed', progress_percent: 100, score: 90,
    started_at: '2026-06-01T08:00:00Z', completed_at: '2026-06-10T14:30:00Z', created_at: '2026-06-01T08:00:00Z',
    course: { id: 'curso-1', title: 'Inducción General DGA', duration_hours: 8, objectives: [], passing_score: 80, status: 'published', order_index: 1, created_at: '', updated_at: '', department: { id: '', name: 'Institucional', code: 'INST', created_at: '' } },
  },
  {
    id: 'enr-2', user_id: 'demo-user', course_id: 'curso-2',
    status: 'in_progress', progress_percent: 65, score: undefined,
    started_at: '2026-06-11T09:00:00Z', created_at: '2026-06-11T09:00:00Z',
    course: { id: 'curso-2', title: 'Aforo — Verificación Documental', duration_hours: 12, objectives: [], passing_score: 80, status: 'published', order_index: 2, created_at: '', updated_at: '', department: { id: '', name: 'Aforo', code: 'AFO', created_at: '' } },
  },
  {
    id: 'enr-3', user_id: 'demo-user', course_id: 'curso-3',
    status: 'enrolled', progress_percent: 0, created_at: '2026-06-11T09:00:00Z',
    course: { id: 'curso-3', title: 'Aforo Técnico — Valoración', duration_hours: 16, objectives: [], passing_score: 80, status: 'published', order_index: 3, created_at: '', updated_at: '', department: { id: '', name: 'Aforo Técnico', code: 'AFT', created_at: '' } },
  },
  {
    id: 'enr-4', user_id: 'demo-user', course_id: 'curso-4',
    status: 'enrolled', progress_percent: 0, created_at: '2026-06-11T09:00:00Z',
    course: { id: 'curso-4', title: 'Servicio al Contribuyente', duration_hours: 8, objectives: [], passing_score: 80, status: 'published', order_index: 4, created_at: '', updated_at: '', department: { id: '', name: 'Serv. Contribuyente', code: 'SVC', created_at: '' } },
  },
  {
    id: 'enr-5', user_id: 'demo-user', course_id: 'curso-5',
    status: 'enrolled', progress_percent: 0, created_at: '2026-06-11T09:00:00Z',
    course: { id: 'curso-5', title: 'Despacho — Permisos y Documentación', duration_hours: 12, objectives: [], passing_score: 80, status: 'published', order_index: 5, created_at: '', updated_at: '', department: { id: '', name: 'Despacho', code: 'DSP', created_at: '' } },
  },
  {
    id: 'enr-6', user_id: 'demo-user', course_id: 'curso-6',
    status: 'enrolled', progress_percent: 0, created_at: '2026-06-11T09:00:00Z',
    course: { id: 'curso-6', title: 'Exportación y Zonas Francas', duration_hours: 14, objectives: [], passing_score: 80, status: 'published', order_index: 6, created_at: '', updated_at: '', department: { id: '', name: 'Exportación / ZF', code: 'EXP', created_at: '' } },
  },
];

const DEMO_CERTIFICATES: Certificate[] = [
  {
    id: 'cert-demo-1', user_id: 'demo-user', course_id: 'curso-1',
    certificate_code: 'DGA-2026-IND-00147',
    issued_at: '2026-06-10T14:30:00Z', is_revoked: false,
    course: { id: 'curso-1', title: 'Inducción General DGA', duration_hours: 8, objectives: [], passing_score: 80, status: 'published', order_index: 1, created_at: '', updated_at: '' },
  },
];

const DEMO_ANNOUNCEMENTS: Announcement[] = [
  { id: 'a1', title: 'Actualización del Arancel Nacional 2026', content: 'El MICM publicó actualizaciones a la nomenclatura arancelaria vigente a partir del 1 de julio de 2026. Se han añadido nuevas partidas para equipos de energía renovable.', priority: 'high', is_active: true, published_at: '2026-06-20T08:00:00Z', published_by: 'admin' },
  { id: 'a2', title: 'Simulacro de Emergencia — Puerto Caucedo', content: 'El día 15 de julio se realizará un simulacro de emergencia en el Puerto de Caucedo. El personal asignado a esa regional recibirá notificación por separado.', priority: 'normal', is_active: true, published_at: '2026-06-18T12:00:00Z', published_by: 'admin' },
];

/* Etiqueta de módulo actual — sólo demo, alineada al número real de módulos
   de Aforo (5) definido en Courses.tsx, no a un valor arbitrario. */
const MODULE_LABELS: Record<string, string> = {
  'curso-2': 'Módulo 3 de 5 · Análisis de Documentos de Aforo',
};

/* Actividad semanal demo (L-D): módulos completados / intentos de evaluación por día. */
const DEMO_WEEKLY_ACTIVITY = [0, 1, 0, 1, 0, 1, 0];

export default function Dashboard({ onNavigate }: Props) {
  const { profile, isDemo } = useAuth();
  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(!isDemo);

  useEffect(() => {
    if (isDemo) {
      setEnrollments(DEMO_ENROLLMENTS);
      setCertificates(DEMO_CERTIFICATES);
      setAnnouncements(DEMO_ANNOUNCEMENTS);
      return;
    }
    async function load() {
      const [eRes, cRes, aRes] = await Promise.all([
        supabase.from('course_enrollments').select('*, course:courses(title,duration_hours,department:departments(name))').order('created_at', { ascending: false }).limit(6),
        supabase.from('certificates').select('*, course:courses(title)').order('issued_at', { ascending: false }).limit(3),
        supabase.from('announcements').select('*').eq('is_active', true).order('published_at', { ascending: false }).limit(3),
      ]);
      setEnrollments((eRes.data ?? []) as CourseEnrollment[]);
      setCertificates((cRes.data ?? []) as Certificate[]);
      setAnnouncements((aRes.data ?? []) as Announcement[]);
      setLoading(false);
    }
    load();
  }, [isDemo]);

  const avgProgress = enrollments.length
    ? Math.round(enrollments.reduce((s, e) => s + e.progress_percent, 0) / enrollments.length)
    : 0;

  const isContributor = profile?.role === 'contributor';
  const { completed: inductionComplete } = useInductionStatus();
  const showInductionCta = !isContributor && !inductionComplete && (profile?.role === 'collaborator' || isDemo);

  // El curso a "continuar" es el in_progress más avanzado; si hay varios, el de mayor %.
  const currentCourse = useMemo(() => {
    const inProgress = enrollments.filter((e) => e.status === 'in_progress');
    if (inProgress.length) return inProgress.reduce((a, b) => (b.progress_percent > a.progress_percent ? b : a));
    return enrollments.find((e) => e.status === 'enrolled') ?? null;
  }, [enrollments]);

  const suggestion = useMemo(() => getSuggestion(enrollments, certificates), [enrollments, certificates]);

  if (loading) {
    return (
      <div className="p-5 md:p-8 max-w-6xl mx-auto space-y-6">
        <SkeletonCard />
      </div>
    );
  }

  return (
    <div className="animate-fade-in p-5 md:p-8 max-w-6xl mx-auto space-y-6">
      <Reveal delay={0}>
        <WelcomeBanner
          firstName={profile?.full_name?.split(' ')[0] ?? 'Usuario'}
          employeeCode={profile?.employee_code ?? (isDemo ? 'DGA-2026-0042' : undefined)}
        />
      </Reveal>

      {!isContributor && (
        <Reveal delay={90}>
          <PillarsRow certificateCount={certificates.length} onNavigate={onNavigate} />
        </Reveal>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Reveal delay={170} className="lg:col-span-2">
          <OverallProgressCard avgProgress={avgProgress} onNavigate={onNavigate} />
        </Reveal>
        <Reveal delay={170}>
          <CalendarWidget style={PANEL_STYLE} />
        </Reveal>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Reveal delay={260} className="lg:col-span-2">
          <ContinueCard
            isContributor={isContributor}
            showInductionCta={showInductionCta}
            currentCourse={currentCourse}
            onNavigate={onNavigate}
          />
        </Reveal>
        <Reveal delay={350}>
          <SuggestionCard suggestion={suggestion} onNavigate={onNavigate} />
        </Reveal>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Reveal delay={440}>
          <WeeklyActivityChart isDemo={isDemo} enrollments={enrollments} />
        </Reveal>
        <Reveal delay={440}>
          <AnnouncementsCard announcements={announcements} onNavigate={onNavigate} />
        </Reveal>
      </div>
    </div>
  );
}

/* ─── Lógica de sugerencia — un único mensaje según el estado real ──────── */
interface Suggestion {
  icon: React.ElementType;
  bg: string; color: string;
  title: string; desc: string;
  cta?: string; page?: PageKey;
}
function getSuggestion(enrollments: CourseEnrollment[], certificates: Certificate[]): Suggestion {
  const certifiedCourseIds = new Set(certificates.map((c) => c.course_id));
  const pendingEval = enrollments.find((e) => e.status === 'completed' && !certifiedCourseIds.has(e.course_id));
  if (pendingEval) {
    const title = (pendingEval.course as { title?: string } | undefined)?.title ?? 'tu curso';
    return {
      icon: ClipboardList, bg: '#dbeafe', color: '#1d4ed8',
      title: 'Evaluación pendiente', desc: `Completaste ${title}. Toma tu evaluación para certificarte.`,
      cta: 'Ir a evaluación', page: 'evaluations',
    };
  }

  if (certificates.length > 0) {
    const latest = [...certificates].sort((a, b) => +new Date(b.issued_at) - +new Date(a.issued_at))[0];
    const title = (latest.course as { title?: string } | undefined)?.title ?? 'tu curso';
    return {
      icon: Download, bg: '#fef3c7', color: '#92400e',
      title: '¡Certificado disponible!', desc: `Ya puedes descargar tu certificado de ${title}.`,
      cta: 'Ver certificado', page: 'certificates',
    };
  }

  const stale = enrollments.find((e) => e.status === 'in_progress' && e.started_at
    && (Date.now() - new Date(e.started_at).getTime()) / 86400000 > 3);
  if (stale) {
    const title = (stale.course as { title?: string } | undefined)?.title ?? 'tu curso';
    return {
      icon: RotateCcw, bg: '#e8f5db', color: '#4d7a17',
      title: 'Retoma tu progreso', desc: `Tienes ${title} en progreso. Un poco más y lo terminas.`,
      cta: 'Continuar', page: 'courses',
    };
  }

  return {
    icon: PartyPopper, bg: '#ede9fe', color: '#6b21a8',
    title: '¡Vas muy bien!', desc: 'Sigue así — cada módulo te acerca más a tu certificación.',
  };
}

/* ─── Banner de bienvenida — degradado de marca SIFA, look "portada" ────── */
function WelcomeBanner({ firstName, employeeCode }: { firstName: string; employeeCode?: string }) {
  const now = new Date();
  const dateLabel = now.toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div
      className="relative overflow-hidden rounded-2xl p-6 md:p-8"
      style={{
        background: 'linear-gradient(120deg, #0a2142 0%, #123564 45%, #3c611a 100%)',
        boxShadow: '0 10px 30px -12px rgba(10,33,66,0.45)',
      }}
    >
      <div
        className="absolute inset-0 opacity-[0.07] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,0.7) 1px, transparent 1px)', backgroundSize: '18px 18px' }}
      />
      <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">¡Bienvenido a SIFA, {firstName}!</h1>
          <p className="text-sm text-white/70 max-w-lg">
            Tu plataforma de aprendizaje para fortalecer tus conocimientos y crecer junto a la Dirección General de Aduanas.
          </p>
          <p className="text-xs text-white/50 mt-2 capitalize">{dateLabel}</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.15)', color: '#fff' }}>
            <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#9fd455' }} />
            Activo
          </span>
          {employeeCode && <span className="text-xs font-mono text-white/50">Cód. {employeeCode}</span>}
        </div>
      </div>
    </div>
  );
}

/* ─── "Continuar donde lo dejaste" — tarjeta protagonista de acción ─────── */
function ContinueCard({
  isContributor, showInductionCta, currentCourse, onNavigate,
}: {
  isContributor: boolean;
  showInductionCta: boolean;
  currentCourse: CourseEnrollment | null;
  onNavigate: (page: PageKey) => void;
}) {
  // Hook llamado siempre en el mismo orden (regla de hooks): usa 0 cuando no aplica.
  const pctCount = useCountUp(currentCourse?.progress_percent ?? 0, 900);

  if (isContributor) {
    return (
      <div className="card p-6 h-full animate-slide-in-left" style={PANEL_STYLE}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#dbeafe' }}>
            <Building2 className="w-6 h-6" style={{ color: '#1d4ed8' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-800 mb-1.5">Portal del Contribuyente</h2>
            <p className="text-sm text-slate-500 max-w-md mb-5">
              Orientación sobre procedimientos aduaneros, documentación requerida y normativa vigente.
            </p>
            <button onClick={() => onNavigate('courses')} className="btn-primary !px-6 !py-3 !text-sm gap-2">
              Explorar portal <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (showInductionCta) {
    return (
      <div className="card p-6 h-full animate-slide-in-left" style={PANEL_STYLE}>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#fef3c7' }}>
            <GraduationCap className="w-6 h-6" style={{ color: '#92400e' }} />
          </div>
          <div className="flex-1 min-w-0">
            <span className="inline-block text-xs font-semibold px-2.5 py-1 rounded-full mb-2" style={{ background: '#fef3c7', color: '#92400e' }}>
              Paso obligatorio
            </span>
            <h2 className="text-xl font-bold text-slate-800 mb-1">Inducción General DGA</h2>
            <p className="text-sm text-slate-500">Complétala y apruébala para desbloquear tus módulos por área.</p>
          </div>
          <button onClick={() => onNavigate('induction')} className="flex-shrink-0 btn-primary !px-6 !py-3 !text-sm gap-2">
            Continuar inducción <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  if (!currentCourse) {
    return (
      <div className="card p-6 h-full animate-slide-in-left" style={PANEL_STYLE}>
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#e8f5db' }}>
            <CheckCircle className="w-6 h-6" style={{ color: '#4d7a17' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-800 mb-1.5">Empieza aquí</h2>
            <p className="text-sm text-slate-500 mb-5">No tienes capacitaciones en progreso. Explora las áreas disponibles para comenzar.</p>
            <button onClick={() => onNavigate('courses')} className="btn-primary !px-6 !py-3 !text-sm gap-2">
              Ver capacitaciones <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  const course = currentCourse.course as { title?: string } | undefined;
  const title = course?.title ?? 'Curso';
  const pct = currentCourse.progress_percent;
  const moduleLabel = MODULE_LABELS[currentCourse.course_id];

  return (
    <div className="card p-6 h-full animate-slide-in-left" style={PANEL_STYLE}>
      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Continuar donde lo dejaste</div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
        <div className="flex items-center gap-4 flex-1 min-w-0">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#e8f5db' }}>
            <BookOpen className="w-6 h-6" style={{ color: '#4d7a17' }} />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-slate-800 mb-1 truncate">{title}</h2>
            {moduleLabel && <p className="text-sm text-slate-500 mb-3">{moduleLabel}</p>}
            <div className="flex items-center gap-3 max-w-sm">
              <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ background: '#eef1f4' }}>
                <div className="h-full rounded-full animate-progress-fill" style={{ width: `${pct}%`, background: '#6aa524' }} />
              </div>
              <span className="text-sm font-semibold text-slate-700 w-11 text-right flex-shrink-0 tabular-nums">{pctCount}%</span>
            </div>
          </div>
        </div>
        <button onClick={() => onNavigate('courses')} className="flex-shrink-0 btn-primary !px-6 !py-3 !text-sm gap-2">
          Continuar <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/* ─── Sugerencia — compacta, con ícono de pulso sutil y continuo ────────── */
function SuggestionCard({ suggestion, onNavigate }: { suggestion: Suggestion; onNavigate: (page: PageKey) => void }) {
  const Icon = suggestion.icon;
  return (
    <div className="card p-5 h-full flex flex-col" style={PANEL_STYLE}>
      <div className="flex items-center gap-2 mb-3">
        <Lightbulb className="w-3.5 h-3.5" style={{ color: '#92400e' }} />
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wide">Sugerencia</span>
      </div>
      <div className="flex items-start gap-3 flex-1">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 animate-pulse" style={{ background: suggestion.bg }}>
          <Icon className="w-4 h-4" style={{ color: suggestion.color }} />
        </div>
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-800">{suggestion.title}</div>
          <div className="text-xs text-slate-500 mt-0.5">{suggestion.desc}</div>
        </div>
      </div>
      {suggestion.cta && suggestion.page && (
        <button
          onClick={() => onNavigate(suggestion.page as PageKey)}
          className="mt-3 text-xs font-semibold self-start"
          style={{ color: '#4d7a17' }}
        >
          {suggestion.cta} →
        </button>
      )}
    </div>
  );
}

/* ─── 4 pilares de SIFA — Módulos, Simulador, Certificaciones, Biblioteca ─── */
function PillarsRow({ certificateCount, onNavigate }: { certificateCount: number; onNavigate: (page: PageKey) => void }) {
  const items: { label: string; desc: string; icon: React.ElementType; page: PageKey; bg: string; accent: string; badge?: number }[] = [
    { label: 'Módulos', desc: 'Aprende con contenidos especializados por área.', icon: Layers, page: 'courses', bg: '#e3f4d3', accent: '#5c9022' },
    { label: 'Simulador', desc: 'Practica procesos aduaneros en un entorno seguro.', icon: Monitor, page: 'simulator', bg: '#d7e6fd', accent: '#2563eb' },
    { label: 'Certificaciones', desc: 'Obtén certificados que validan tu aprendizaje.', icon: Award, page: 'certificates', bg: '#e6dcfb', accent: '#7c3aed', badge: certificateCount || undefined },
    { label: 'Biblioteca', desc: 'Accede a recursos y documentos de consulta permanente.', icon: Library, page: 'library', bg: '#fce8b8', accent: '#d97706' },
  ];
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((item) => (
        <button
          key={item.label}
          onClick={() => onNavigate(item.page)}
          className="group relative card p-4 text-left hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
          style={{
            background: item.bg,
            borderRadius: 16,
            borderTop: `3px solid ${item.accent}`,
            borderLeft: '1px solid rgba(15,23,42,0.06)',
            borderRight: '1px solid rgba(15,23,42,0.06)',
            borderBottom: '1px solid rgba(15,23,42,0.06)',
            boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 6px 16px rgba(15,23,42,0.04)',
          }}
        >
          {item.badge !== undefined && (
            <span className="absolute top-3 right-3 min-w-[18px] h-[18px] px-1 rounded-full text-white text-2xs font-bold flex items-center justify-center" style={{ background: item.accent }}>
              {item.badge}
            </span>
          )}
          <div
            className="w-11 h-11 rounded-lg flex items-center justify-center mb-3 transition-transform duration-200 group-hover:scale-110"
            style={{ background: item.accent, boxShadow: `0 4px 10px -2px ${item.accent}66` }}
          >
            <item.icon className="w-5 h-5 text-white" />
          </div>
          <div className="text-sm font-semibold text-slate-800 mb-1">{item.label}</div>
          <p className="text-xs text-slate-600 leading-snug">{item.desc}</p>
        </button>
      ))}
    </div>
  );
}

/* ─── Mi progreso general — barra prominente + CTA ──────────────────────── */
function OverallProgressCard({ avgProgress, onNavigate }: { avgProgress: number; onNavigate: (page: PageKey) => void }) {
  const pctCount = useCountUp(avgProgress, 900);
  return (
    <div
      className="card p-6 h-full flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5"
      style={{
        background: 'linear-gradient(135deg, #eef8e2 0%, #ffffff 65%)',
        borderRadius: 16,
        borderTop: '3px solid #6aa524',
        border: '1px solid #e6e9ee',
        boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 6px 16px rgba(15,23,42,0.04)',
      }}
    >
      <div className="flex-1 min-w-0">
        <span className="section-title block mb-3">Mi progreso general</span>
        <div className="flex items-center gap-3 max-w-md">
          <div className="flex-1 h-2.5 rounded-full overflow-hidden" style={{ background: '#dfe7d4' }}>
            <div className="h-full rounded-full animate-progress-fill" style={{ width: `${avgProgress}%`, background: '#6aa524' }} />
          </div>
          <span className="text-lg font-bold text-slate-800 w-16 text-right flex-shrink-0 tabular-nums">{pctCount}%</span>
        </div>
        <p className="text-xs text-slate-500 mt-2">completado en promedio entre tus cursos asignados</p>
      </div>
      <button onClick={() => onNavigate('reports')} className="flex-shrink-0 btn-primary !px-6 !py-3 !text-sm gap-2">
        Ver progreso <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ─── Comunicados — sólo los 2 más recientes, con etiqueta de prioridad ─── */
function AnnouncementsCard({ announcements, onNavigate }: { announcements: Announcement[]; onNavigate: (page: PageKey) => void }) {
  const items = announcements.slice(0, 2);
  const tag = (priority: string) => priority === 'urgent'
    ? { label: 'Urgente', bg: '#fee2e2', color: '#991b1b' }
    : priority === 'high'
    ? { label: 'Importante', bg: '#fef3c7', color: '#92400e' }
    : { label: 'Info', bg: '#dbeafe', color: '#1d4ed8' };

  return (
    <div className="card p-5 h-full flex flex-col" style={PANEL_STYLE}>
      <div className="flex items-center justify-between mb-4">
        <span className="section-title">Comunicados</span>
        <button onClick={() => onNavigate('news')} className="text-xs font-semibold" style={{ color: '#4d7a17' }}>
          Ver todos
        </button>
      </div>
      {items.length === 0 ? (
        <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-6">
          Sin comunicados recientes
        </div>
      ) : (
        <div className="space-y-3 flex-1">
          {items.map((a) => {
            const t = tag(a.priority);
            return (
              <div key={a.id} className="pb-3 border-b border-slate-100 last:border-0 last:pb-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-2xs font-bold px-1.5 py-0.5 rounded flex-shrink-0" style={{ background: t.bg, color: t.color }}>
                    {t.label}
                  </span>
                  <div className="text-sm font-medium text-slate-800 line-clamp-1">{a.title}</div>
                </div>
                <div className="text-xs text-slate-500 line-clamp-2">{a.content}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ─── Gráfico de actividad semanal — barras que crecen desde 0 al montar ── */
function WeeklyActivityChart({ isDemo, enrollments }: { isDemo: boolean; enrollments: CourseEnrollment[] }) {
  const DAY_LETTERS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
  const [grown, setGrown] = useState(false);

  const values = useMemo(() => {
    if (isDemo) return DEMO_WEEKLY_ACTIVITY;
    // Producción: cuenta finalizaciones reales de esta semana por día (Lun=0..Dom=6).
    const counts = [0, 0, 0, 0, 0, 0, 0];
    enrollments.forEach((e) => {
      if (!e.completed_at) return;
      const d = new Date(e.completed_at);
      const now = new Date();
      const diffDays = (now.getTime() - d.getTime()) / 86400000;
      if (diffDays >= 0 && diffDays < 7) {
        const idx = (d.getDay() + 6) % 7; // domingo=0 -> 6, lunes=1 -> 0
        counts[idx] += 1;
      }
    });
    return counts;
  }, [isDemo, enrollments]);

  const max = Math.max(1, ...values);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) { setGrown(true); return; }
    const raf = requestAnimationFrame(() => setTimeout(() => setGrown(true), 50));
    return () => cancelAnimationFrame(raf);
  }, []);

  const total = values.reduce((s, v) => s + v, 0);

  return (
    <div className="card p-5 h-full" style={PANEL_STYLE}>
      <div className="flex items-center justify-between mb-5">
        <span className="section-title">Actividad semanal</span>
        <span className="text-xs text-slate-400">{total} esta semana</span>
      </div>
      <div className="flex items-end justify-between gap-2" style={{ height: 96 }}>
        {values.map((v, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1.5">
            <div className="w-full flex items-end justify-center" style={{ height: 72 }}>
              <div
                className="w-full max-w-[22px] rounded-t-md transition-all ease-out"
                style={{
                  height: grown ? `${(v / max) * 72}px` : '0px',
                  background: v > 0 ? '#6aa524' : '#eef1f4',
                  transitionDuration: '700ms',
                  transitionDelay: `${i * 60}ms`,
                }}
              />
            </div>
            <span className="text-2xs text-slate-400 font-medium">{DAY_LETTERS[i]}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
