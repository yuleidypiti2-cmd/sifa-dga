import { useEffect, useState } from 'react';
import {
  BarChart2, TrendingUp, Users, Award, Clock, BookOpen, Monitor,
  ArrowUpRight, Download, CheckCircle, TrendingDown, Target,
  Package, Scale, MessageSquare, Layers, Globe2, Shield, Star, Zap
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Breadcrumb } from '../components/Layout';

/* ─── Demo data ──────────────────────────────────────────────────────────────── */
const DEMO_AREA_PROGRESS = [
  { area: 'Aforo', users: 2, avgProgress: 84, completed: 1, certThisMonth: 2, color: 'bg-blue-500' },
  { area: 'Aforo Técnico', users: 2, avgProgress: 75, completed: 1, certThisMonth: 2, color: 'bg-indigo-500' },
  { area: 'Servicio al Contribuyente', users: 2, avgProgress: 76, completed: 1, certThisMonth: 2, color: 'bg-emerald-500' },
  { area: 'Despacho', users: 2, avgProgress: 54, completed: 0, certThisMonth: 1, color: 'bg-amber-500' },
  { area: 'Exportación', users: 2, avgProgress: 55, completed: 0, certThisMonth: 1, color: 'bg-rose-500' },
  { area: 'Zonas Francas', users: 2, avgProgress: 67, completed: 1, certThisMonth: 2, color: 'bg-purple-500' },
];

const DEMO_MONTHLY_CERTS = [
  { month: 'Ene', certs: 0 },
  { month: 'Feb', certs: 0 },
  { month: 'Mar', certs: 2 },
  { month: 'Abr', certs: 4 },
  { month: 'May', certs: 6 },
  { month: 'Jun', certs: 10 },
];

const DEMO_TOP_COURSES = [
  { rank: 1, name: 'Inducción General DGA', enrolled: 12, completed: 11 },
  { rank: 2, name: 'Aforo — Verificación Documental', enrolled: 12, completed: 7 },
  { rank: 3, name: 'Aforo Técnico — Verificación de Valores', enrolled: 12, completed: 4 },
  { rank: 4, name: 'Servicio al Contribuyente', enrolled: 12, completed: 3 },
  { rank: 5, name: 'Exportación y Zonas Francas', enrolled: 12, completed: 2 },
];

/* ─── Static chart data (shared) ─────────────────────────────────────────────── */
const monthlyActivityData = [
  { month: 'Ene', completions: 12, enrollments: 18 },
  { month: 'Feb', completions: 19, enrollments: 25 },
  { month: 'Mar', completions: 14, enrollments: 20 },
  { month: 'Abr', completions: 22, enrollments: 30 },
  { month: 'May', completions: 17, enrollments: 22 },
  { month: 'Jun', completions: 28, enrollments: 35 },
];
const maxActivity = Math.max(...monthlyActivityData.map((d) => d.enrollments));

export default function Reports() {
  const { isDemo } = useAuth();
  const [stats, setStats] = useState({ users: 0, active: 0, courses: 0, completed: 0, certs: 0, avgScore: 0 });
  const [loading, setLoading] = useState(true);
  const [exportSuccess, setExportSuccess] = useState(false);

  useEffect(() => {
    if (isDemo) { setLoading(false); return; }
    Promise.all([
      supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
      supabase.from('user_profiles').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('courses').select('id', { count: 'exact', head: true }),
      supabase.from('course_enrollments').select('id', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('certificates').select('id', { count: 'exact', head: true }),
      supabase.from('evaluation_attempts').select('score').not('score', 'is', null),
    ]).then(([u, ua, c, e, cert, att]) => {
      const scores = (att.data ?? []).map((a) => a.score as number);
      const avg = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : 0;
      setStats({ users: u.count ?? 0, active: ua.count ?? 0, courses: c.count ?? 0, completed: e.count ?? 0, certs: cert.count ?? 0, avgScore: avg });
      setLoading(false);
    });
  }, [isDemo]);

  const handleExport = () => {
    if (isDemo) {
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3000);
    }
  };

  const demoStats = {
    users: 12, active: 11, courses: 6, completed: 25,
    certs: 22, avgScore: 87,
  };
  const displayStats = isDemo ? demoStats : stats;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Reportes y Estadísticas' }]} />
          <h1 className="page-title mt-1">Reportes y Estadísticas</h1>
          {isDemo && <p className="text-xs text-amber-500 font-medium mt-0.5">Datos de demostración — 12 colaboradores, 6 áreas</p>}
        </div>
        <div className="flex items-center gap-2">
          {exportSuccess && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/30 rounded-lg px-3 py-1.5 animate-fade-in">
              <CheckCircle className="w-3.5 h-3.5" /> Reporte exportado correctamente
            </div>
          )}
          <button onClick={handleExport} className="btn-primary text-sm flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" /> Exportar PDF
          </button>
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* ── DGA KPIs destacados ── */}
        {isDemo && (
          <div>
            <h2 className="section-title mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-dga-blue" />
              Indicadores Clave de la Plataforma DGA
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="card p-5 border-l-4 border-emerald-500">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center">
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">100%</span>
                </div>
                <div className="font-semibold text-sm text-slate-700 dark:text-slate-200 mb-1">Inducción Completada</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  El 100% de los colaboradores en muestra han completado el módulo de Inducción General DGA (11/12 activos, 1 en progreso).
                </div>
                <div className="mt-3 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
                </div>
              </div>

              <div className="card p-5 border-l-4 border-blue-500">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                    <TrendingDown className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <span className="text-2xl font-bold text-blue-700 dark:text-blue-400">−42%</span>
                </div>
                <div className="font-semibold text-sm text-slate-700 dark:text-slate-200 mb-1">Reducción de Errores Estimada</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Proyección basada en tasa de aprobación del 87% en evaluaciones de valoración y procedimientos de aforo (Acuerdo OMC, Ley 3489-53).
                </div>
                <div className="mt-3 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '58%' }} />
                </div>
              </div>

              <div className="card p-5 border-l-4 border-amber-500">
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                    <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <span className="text-2xl font-bold text-amber-700 dark:text-amber-400">5.2 días</span>
                </div>
                <div className="font-semibold text-sm text-slate-700 dark:text-slate-200 mb-1">Tiempo Promedio de Inducción</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Tiempo promedio para completar el módulo de Inducción General DGA. Meta institucional: &lt;7 días hábiles.
                </div>
                <div className="mt-3 h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full" style={{ width: '74%' }} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── KPI grid general ── */}
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {[
            { label: 'Colaboradores', value: displayStats.users, icon: Users, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300', trend: isDemo ? null : '+12' },
            { label: 'Usuarios Activos', value: displayStats.active, icon: TrendingUp, color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300', trend: null },
            { label: 'Cursos Activos', value: displayStats.courses, icon: BookOpen, color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300', trend: null },
            { label: 'Completaciones', value: displayStats.completed, icon: BarChart2, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300', trend: isDemo ? '+10' : '+23' },
            { label: 'Certificados', value: displayStats.certs, icon: Award, color: 'bg-rose-50 dark:bg-rose-900/20 text-rose-700 dark:text-rose-300', trend: isDemo ? '+10' : null },
            { label: 'Promedio Eval.', value: `${displayStats.avgScore}%`, icon: Monitor, color: 'bg-sky-50 dark:bg-sky-900/20 text-sky-700 dark:text-sky-300', trend: null },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <div className={`stat-icon mb-2 ${s.color}`}><s.icon className="w-4 h-4" /></div>
              <div className="text-xl font-bold text-slate-800 dark:text-slate-100">{loading ? '—' : s.value}</div>
              <div className="text-2xs text-slate-500 dark:text-slate-400 mt-0.5 leading-tight">{s.label}</div>
              {s.trend && (
                <div className="flex items-center gap-0.5 text-2xs text-emerald-600 dark:text-emerald-400 mt-1">
                  <ArrowUpRight className="w-3 h-3" /> {s.trend} este mes
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Monthly activity chart */}
          <div className="card p-5">
            <div className="card-header -mx-5 -mt-5 mb-5 px-5">
              <span className="section-title">Actividad Mensual 2026</span>
              <div className="flex items-center gap-3">
                {[{ label: 'Inscripciones', color: 'bg-slate-200 dark:bg-slate-600' }, { label: 'Completados', color: 'bg-dga-blue' }].map((l) => (
                  <div key={l.label} className="flex items-center gap-1 text-2xs text-slate-500 dark:text-slate-400">
                    <div className={`w-2.5 h-2.5 rounded ${l.color}`} /> {l.label}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex items-end gap-2 h-44">
              {monthlyActivityData.map((d) => (
                <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full relative" style={{ height: `${(d.enrollments / maxActivity) * 100}%` }}>
                    <div className="absolute inset-x-0 bottom-0 bg-slate-200 dark:bg-slate-700 rounded-t" style={{ height: '100%' }} />
                    <div className="absolute inset-x-0 bottom-0 bg-dga-blue rounded-t" style={{ height: `${(d.completions / d.enrollments) * 100}%` }} />
                  </div>
                  <div className="text-2xs text-slate-500 dark:text-slate-400">{d.month}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Certifications by month (demo) or dept performance (real) */}
          {isDemo ? (
            <div className="card p-5">
              <div className="card-header -mx-5 -mt-5 mb-5 px-5">
                <span className="section-title">Certificaciones por Mes 2026</span>
              </div>
              <div className="flex items-end gap-2 h-44">
                {DEMO_MONTHLY_CERTS.map((d) => {
                  const maxCerts = Math.max(...DEMO_MONTHLY_CERTS.map((x) => x.certs), 1);
                  return (
                    <div key={d.month} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full flex items-end justify-center" style={{ height: '100%' }}>
                        <div
                          className="w-full rounded-t bg-amber-400 dark:bg-amber-500 transition-all duration-700 flex items-end justify-center pb-1"
                          style={{ height: `${(d.certs / maxCerts) * 100}%`, minHeight: d.certs ? '12px' : 0 }}
                        >
                          {d.certs > 0 && <span className="text-2xs text-white font-semibold">{d.certs}</span>}
                        </div>
                      </div>
                      <div className="text-2xs text-slate-500 dark:text-slate-400">{d.month}</div>
                    </div>
                  );
                })}
              </div>
              <div className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                Total 2026: <span className="font-semibold text-amber-600 dark:text-amber-400">22 certificados</span> emitidos
              </div>
            </div>
          ) : (
            <div className="card p-5">
              <div className="card-header -mx-5 -mt-5 mb-5 px-5">
                <span className="section-title">Rendimiento por Departamento</span>
              </div>
              <div className="space-y-3">
                {[
                  { name: 'Inducción', value: 85 }, { name: 'Aforo', value: 72 },
                  { name: 'Despacho', value: 68 }, { name: 'Exportación', value: 91 },
                  { name: 'Zonas Francas', value: 63 }, { name: 'Serv. Contribuyente', value: 78 },
                ].map((d) => (
                  <div key={d.name}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600 dark:text-slate-300">{d.name}</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-100">{d.value}%</span>
                    </div>
                    <div className="progress-bar-track">
                      <div className="progress-bar-fill" style={{ width: `${d.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Progress by area (demo) ── */}
        {isDemo && (
          <div className="card overflow-hidden">
            <div className="card-header px-5 py-3">
              <span className="section-title">Progreso por Área — Reporte Detallado</span>
            </div>
            <table className="tbl">
              <thead>
                <tr className="tbl-head">
                  <th className="tbl-th">Área</th>
                  <th className="tbl-th text-center">Colaboradores</th>
                  <th className="tbl-th">Progreso Promedio</th>
                  <th className="tbl-th text-center hidden sm:table-cell">Cursos Completos</th>
                  <th className="tbl-th text-center hidden md:table-cell">Certs. este mes</th>
                </tr>
              </thead>
              <tbody>
                {DEMO_AREA_PROGRESS.map((a) => (
                  <tr key={a.area} className="tbl-row">
                    <td className="tbl-td">
                      <div className="flex items-center gap-2">
                        <div className={`w-2.5 h-2.5 rounded-full ${a.color} flex-shrink-0`} />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{a.area}</span>
                      </div>
                    </td>
                    <td className="tbl-td text-center text-sm text-slate-600 dark:text-slate-400">{a.users}</td>
                    <td className="tbl-td" style={{ minWidth: 140 }}>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${a.color}`}
                            style={{ width: `${a.avgProgress}%` }}
                          />
                        </div>
                        <span className={`text-xs font-semibold w-8 text-right flex-shrink-0 ${
                          a.avgProgress >= 80 ? 'text-emerald-600 dark:text-emerald-400'
                          : a.avgProgress >= 60 ? 'text-amber-600 dark:text-amber-400'
                          : 'text-red-500 dark:text-red-400'
                        }`}>{a.avgProgress}%</span>
                      </div>
                    </td>
                    <td className="tbl-td text-center hidden sm:table-cell">
                      <span className={`badge ${a.completed > 0 ? 'badge-green' : 'badge-gray'}`}>
                        {a.completed}/{a.users}
                      </span>
                    </td>
                    <td className="tbl-td text-center hidden md:table-cell">
                      <span className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
                        <Award className="w-3.5 h-3.5" />
                        <span className="text-sm font-semibold">{a.certThisMonth}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Top courses ── */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Simulator donut */}
          <div className="card p-5">
            <h3 className="section-title mb-4">Uso del Simulador</h3>
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-28 h-28">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 120 120">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#e2e8f0" strokeWidth="14" className="dark:opacity-20" />
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#003087" strokeWidth="14" strokeDasharray="314" strokeDashoffset="94" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-xl font-bold text-slate-800 dark:text-slate-100">70%</div>
                  <div className="text-2xs text-slate-500 dark:text-slate-400">completado</div>
                </div>
              </div>
            </div>
            <div className="space-y-2">
              {[{ label: 'Casos completados', v: 24, t: 36 }, { label: 'Tasa aprobación', v: 18, t: 24 }].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-2xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>{s.label}</span><span>{s.v}/{s.t}</span>
                  </div>
                  <div className="progress-bar-track">
                    <div className="progress-bar-fill" style={{ width: `${(s.v / s.t) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top courses table */}
          <div className="card-section lg:col-span-2">
            <div className="card-header">
              <span className="section-title">Cursos más Populares</span>
            </div>
            <table className="tbl">
              <thead>
                <tr className="tbl-head">
                  <th className="tbl-th">#</th>
                  <th className="tbl-th">Curso</th>
                  <th className="tbl-th text-right">Inscritos</th>
                  <th className="tbl-th text-right hidden sm:table-cell">Completos</th>
                  <th className="tbl-th text-right hidden md:table-cell">Tasa</th>
                </tr>
              </thead>
              <tbody>
                {(isDemo ? DEMO_TOP_COURSES : [
                  { rank: 1, name: 'Inducción General DGA', enrolled: 142, completed: 118 },
                  { rank: 2, name: 'Valoración Aduanera', enrolled: 98, completed: 76 },
                  { rank: 3, name: 'Procedimiento de Aforo', enrolled: 87, completed: 61 },
                  { rank: 4, name: 'Despacho Aduanal', enrolled: 65, completed: 42 },
                  { rank: 5, name: 'Régimen Zonas Francas', enrolled: 54, completed: 31 },
                ]).map((c) => (
                  <tr key={c.rank} className="tbl-row">
                    <td className="tbl-td">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                        c.rank === 1
                          ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}>{c.rank}</span>
                    </td>
                    <td className="tbl-td font-medium text-slate-700 dark:text-slate-200">{c.name}</td>
                    <td className="tbl-td text-right text-slate-600 dark:text-slate-300">{c.enrolled}</td>
                    <td className="tbl-td text-right hidden sm:table-cell">
                      <span className="badge badge-green">{c.completed}</span>
                    </td>
                    <td className="tbl-td text-right hidden md:table-cell text-sm font-semibold text-dga-blue dark:text-blue-400">
                      {Math.round((c.completed / c.enrolled) * 100)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* ── Diagnóstico por Área (Tabla 1 del informe) ── */}
        {isDemo && (
          <div className="card overflow-hidden">
            <div className="card-header px-5 py-3">
              <span className="section-title">Diagnóstico por Área Operativa — Puerto Multimodal Caucedo</span>
              <span className="badge badge-blue text-2xs">Informe de Pasantías 2025</span>
            </div>
            <table className="tbl">
              <thead>
                <tr className="tbl-head">
                  <th className="tbl-th">Área</th>
                  <th className="tbl-th text-center">Personal</th>
                  <th className="tbl-th hidden md:table-cell">Problema Principal Identificado</th>
                  <th className="tbl-th hidden sm:table-cell">Tipo de Brecha</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { area: 'Aforo', personal: '~35 aforadores', problema: 'Confusiones en procedimientos de verificación física/documental y manejo de sistemas informáticos de registro', brecha: 'Técnica y tecnológica', color: 'badge-blue' },
                  { area: 'Aforo Técnico', personal: '7–8 especialistas', problema: 'Dificultades en verificación de valores, peso y detección de inconsistencias entre información declarada y documentos físicos', brecha: 'Técnica', color: 'badge-blue' },
                  { area: 'Servicio al Contribuyente', personal: '4 colaboradores', problema: 'Deficiencias en protocolos de atención, comunicación con agentes aduanales y desconocimiento de terminología aduanera', brecha: 'Actitudinal y técnica', color: 'badge-yellow' },
                  { area: 'Despacho', personal: 'N/D', problema: 'Falta de profesionalismo en la conducta institucional', brecha: 'Actitudinal', color: 'badge-yellow' },
                  { area: 'Exportación', personal: 'N/D', problema: 'Mismo perfil que Aforo, aplicado a mercancía de salida', brecha: 'Técnica', color: 'badge-blue' },
                  { area: 'Zonas Francas', personal: 'N/D', problema: 'Deficiencias en organización, gestión del tiempo y distribución de tareas', brecha: 'Organizacional', color: 'badge-gray' },
                ].map((r) => (
                  <tr key={r.area} className="tbl-row">
                    <td className="tbl-td font-medium text-slate-700 dark:text-slate-200">{r.area}</td>
                    <td className="tbl-td text-center text-xs text-slate-500 dark:text-slate-400">{r.personal}</td>
                    <td className="tbl-td hidden md:table-cell text-xs text-slate-600 dark:text-slate-300">{r.problema}</td>
                    <td className="tbl-td hidden sm:table-cell"><span className={`badge ${r.color}`}>{r.brecha}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ── Mapa de Competencias (mi propuesta) ── */}
        {isDemo && (
          <div>
            <h2 className="section-title mb-3 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Mapa de Competencias por Área Operativa
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { area: 'Aforo', icon: Package, color: 'blue', pct: 84, skills: ['Verificación Documental', 'Reconocimiento de Mercancias', 'Sistemas de Registro (SIGA)'], progress: [90, 85, 75] },
                { area: 'Aforo Técnico', icon: Scale, color: 'indigo', pct: 75, skills: ['Valoración OMC', 'Análisis de Inconsistencias', 'Aranceles y Partidas SA'], progress: [80, 72, 72] },
                { area: 'Servicio al Contribuyente', icon: MessageSquare, color: 'emerald', pct: 76, skills: ['Comunicación Profesional', 'Terminología Aduanera', 'Resolución de Conflictos'], progress: [85, 78, 65] },
                { area: 'Despacho', icon: Layers, color: 'amber', pct: 54, skills: ['Checklist de Despacho', 'Conducta Institucional', 'Procedimiento DUA'], progress: [65, 48, 50] },
                { area: 'Exportación', icon: Globe2, color: 'rose', pct: 55, skills: ['DAE y Documentación', 'Valor de Exportación', 'Certificados de Origen'], progress: [70, 45, 50] },
                { area: 'Zonas Francas', icon: Shield, color: 'purple', pct: 67, skills: ['Ley 8-90', 'Control de Sellos ZF', 'Gestión Documental ZF'], progress: [75, 65, 62] },
              ].map((a) => {
                const Icon = a.icon;
                const colorMap: Record<string, string> = { blue: 'bg-blue-500', indigo: 'bg-indigo-500', emerald: 'bg-emerald-500', amber: 'bg-amber-500', rose: 'bg-rose-500', purple: 'bg-purple-500' };
                const textMap: Record<string, string> = { blue: 'text-blue-600 dark:text-blue-400', indigo: 'text-indigo-600 dark:text-indigo-400', emerald: 'text-emerald-600 dark:text-emerald-400', amber: 'text-amber-600 dark:text-amber-400', rose: 'text-rose-600 dark:text-rose-400', purple: 'text-purple-600 dark:text-purple-400' };
                const bgMap: Record<string, string> = { blue: 'bg-blue-50 dark:bg-blue-900/20', indigo: 'bg-indigo-50 dark:bg-indigo-900/20', emerald: 'bg-emerald-50 dark:bg-emerald-900/20', amber: 'bg-amber-50 dark:bg-amber-900/20', rose: 'bg-rose-50 dark:bg-rose-900/20', purple: 'bg-purple-50 dark:bg-purple-900/20' };
                return (
                  <div key={a.area} className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${bgMap[a.color]}`}>
                        <Icon className={`w-4 h-4 ${textMap[a.color]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{a.area}</div>
                        <div className={`text-xs font-bold ${textMap[a.color]}`}>{a.pct}% dominio</div>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden mb-3">
                      <div className={`h-full rounded-full ${colorMap[a.color]}`} style={{ width: `${a.pct}%` }} />
                    </div>
                    <div className="space-y-1.5">
                      {a.skills.map((skill, i) => (
                        <div key={skill}>
                          <div className="flex justify-between text-2xs text-slate-500 dark:text-slate-400 mb-0.5">
                            <span className="truncate pr-1">{skill}</span>
                            <span className="flex-shrink-0">{a.progress[i]}%</span>
                          </div>
                          <div className="h-1 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${colorMap[a.color]} opacity-70`} style={{ width: `${a.progress[i]}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ── Ranking personal (gamificación) ── */}
        {isDemo && (
          <div className="card p-5 border-l-4 border-amber-400">
            <div className="flex items-center gap-3 mb-4">
              <Zap className="w-5 h-5 text-amber-500" />
              <div>
                <div className="text-sm font-bold text-slate-700 dark:text-slate-200">Mi posición en el programa</div>
                <div className="text-xs text-slate-500 dark:text-slate-400">Progreso de gamificación — Consulta la pestaña "Logros y Puntos" en tu Perfil para el detalle completo</div>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Ranking', value: '#4 de 47', color: 'text-amber-600 dark:text-amber-400' },
                { label: 'Puntos acumulados', value: '1,420 pts', color: 'text-blue-600 dark:text-blue-400' },
                { label: 'Nivel', value: 'Nivel 3 — Practicante', color: 'text-emerald-600 dark:text-emerald-400' },
              ].map((s) => (
                <div key={s.label} className="text-center">
                  <div className={`text-lg font-bold ${s.color}`}>{s.value}</div>
                  <div className="text-2xs text-slate-400 dark:text-slate-500">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Indicadores de Éxito (KPIs Tabla 4 y 6 del informe) ── */}
        {isDemo && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="card overflow-hidden">
              <div className="card-header px-5 py-3">
                <span className="section-title">Resultados Esperados vs. Situación Actual</span>
              </div>
              <table className="tbl">
                <thead>
                  <tr className="tbl-head">
                    <th className="tbl-th">Indicador</th>
                    <th className="tbl-th text-center hidden sm:table-cell">Antes</th>
                    <th className="tbl-th text-center">Meta</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    { ind: 'Programa de inducción formal', antes: 'No existe', meta: '100% inducidos', ok: true },
                    { ind: 'Errores en aforo documental', antes: 'Confusiones frecuentes', meta: '≥ 30% reducción', ok: true },
                    { ind: 'Satisfacción del contribuyente', antes: 'Quejas frecuentes', meta: '≥ 85% positiva', ok: false },
                    { ind: 'Certificación del personal', antes: 'Sin mecanismo formal', meta: 'Sistema digital activo', ok: true },
                    { ind: 'Acceso a capacitación', antes: 'Inexistente / informal', meta: 'Plataforma 24/7', ok: true },
                    { ind: 'Tiempo promedio inducción', antes: 'Sin estándar', meta: '< 3 días hábiles', ok: false },
                  ].map((r) => (
                    <tr key={r.ind} className="tbl-row">
                      <td className="tbl-td text-xs text-slate-600 dark:text-slate-300">{r.ind}</td>
                      <td className="tbl-td text-center hidden sm:table-cell">
                        <span className="badge badge-red text-2xs">{r.antes}</span>
                      </td>
                      <td className="tbl-td text-center">
                        <span className={`badge ${r.ok ? 'badge-green' : 'badge-yellow'} text-2xs`}>{r.meta}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="card overflow-hidden">
              <div className="card-header px-5 py-3">
                <span className="section-title">Cronograma de Implementación por Fases</span>
              </div>
              <div className="p-4 space-y-3">
                {[
                  { fase: 'Fase 1', periodo: 'Mes 1–2', color: 'bg-blue-500', desc: 'Despliegue de infraestructura, módulo de inducción general (Parte A), acceso de colaboradores.', done: true },
                  { fase: 'Fase 2', periodo: 'Mes 3–4', color: 'bg-indigo-500', desc: 'Módulos por área (Aforo y Servicio al Contribuyente), sistema de certificación digital.', done: true },
                  { fase: 'Fase 3', periodo: 'Mes 5–6', color: 'bg-emerald-500', desc: 'Módulos restantes (Despacho, Exportación, Zonas Francas), portal del contribuyente.', done: false },
                  { fase: 'Fase 4', periodo: 'Mes 7+', color: 'bg-amber-500', desc: 'Capacitación continua, reportes, auditoría, expansión bilingüe.', done: false },
                ].map((f) => (
                  <div key={f.fase} className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${f.color}`} />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{f.fase}</span>
                        <span className="badge badge-gray text-2xs">{f.periodo}</span>
                        {f.done && <span className="badge badge-green text-2xs">Implementado</span>}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
