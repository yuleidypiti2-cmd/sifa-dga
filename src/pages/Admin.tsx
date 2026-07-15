import { useEffect, useRef, useState } from 'react';
import {
  Users, BookOpen, Monitor, Library, Bell, BarChart2,
  Plus, Edit2, Trash2, Search, CheckCircle,
  Award, FileText, UserCheck, TrendingUp, X, Bot, Upload
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { listKnowledge, addKnowledge, deleteKnowledge, type KnowledgeEntry } from '../lib/knowledge';
import type { UserProfile, Course } from '../types';

type Section = 'overview' | 'collaborators' | 'courses' | 'library' | 'notifications' | 'knowledge';

/* ─── 12 demo collaborators across 6 areas ──────────────────────────────────── */
interface DemoUser {
  id: string;
  full_name: string;
  email: string;
  area: string;
  cargo: string;
  coursesCompleted: number;
  coursesTotal: number;
  certificates: number;
  progress: number;
  lastAccess: string;
  status: 'active' | 'inactive';
}

const DEMO_USERS: DemoUser[] = [
  { id: 'u1', full_name: 'María González Reyes', email: 'mgonzalez@aduanas.gob.do', area: 'Aforo', cargo: 'Inspectora de Aforo', coursesCompleted: 2, coursesTotal: 6, certificates: 2, progress: 78, lastAccess: '29 Jun 2026', status: 'active' },
  { id: 'u2', full_name: 'Carlos Méndez Ureña', email: 'cmendez@aduanas.gob.do', area: 'Aforo', cargo: 'Inspector Senior', coursesCompleted: 3, coursesTotal: 6, certificates: 3, progress: 91, lastAccess: '29 Jun 2026', status: 'active' },
  { id: 'u3', full_name: 'Ana Rodríguez Pena', email: 'arodriguez@aduanas.gob.do', area: 'Aforo Técnico', cargo: 'Analista de Valoración', coursesCompleted: 1, coursesTotal: 6, certificates: 1, progress: 55, lastAccess: '27 Jun 2026', status: 'active' },
  { id: 'u4', full_name: 'Roberto Castillo Peña', email: 'rcastillo@aduanas.gob.do', area: 'Aforo Técnico', cargo: 'Jefe de Valoración', coursesCompleted: 4, coursesTotal: 6, certificates: 4, progress: 95, lastAccess: '28 Jun 2026', status: 'active' },
  { id: 'u5', full_name: 'Laura Jiménez Santos', email: 'ljimenez@aduanas.gob.do', area: 'Servicio al Contribuyente', cargo: 'Agente de Atención', coursesCompleted: 2, coursesTotal: 6, certificates: 2, progress: 70, lastAccess: '26 Jun 2026', status: 'active' },
  { id: 'u6', full_name: 'Pedro Herrera Marte', email: 'pherrera@aduanas.gob.do', area: 'Servicio al Contribuyente', cargo: 'Supervisor de Atención', coursesCompleted: 3, coursesTotal: 6, certificates: 3, progress: 83, lastAccess: '29 Jun 2026', status: 'active' },
  { id: 'u7', full_name: 'Sofía Almonte Cruz', email: 'salmonte@aduanas.gob.do', area: 'Despacho', cargo: 'Despachadora Aduanal', coursesCompleted: 1, coursesTotal: 6, certificates: 1, progress: 42, lastAccess: '24 Jun 2026', status: 'active' },
  { id: 'u8', full_name: 'Juan Polanco Díaz', email: 'jpolanco@aduanas.gob.do', area: 'Despacho', cargo: 'Inspector de Despacho', coursesCompleted: 2, coursesTotal: 6, certificates: 2, progress: 66, lastAccess: '28 Jun 2026', status: 'active' },
  { id: 'u9', full_name: 'Carmen Feliz Ogando', email: 'cfeliz@aduanas.gob.do', area: 'Exportación', cargo: 'Inspectora de Exportación', coursesCompleted: 1, coursesTotal: 6, certificates: 1, progress: 38, lastAccess: '22 Jun 2026', status: 'inactive' },
  { id: 'u10', full_name: 'Miguel Batista Soto', email: 'mbatista@aduanas.gob.do', area: 'Exportación', cargo: 'Analista de Exportación', coursesCompleted: 2, coursesTotal: 6, certificates: 2, progress: 72, lastAccess: '29 Jun 2026', status: 'active' },
  { id: 'u11', full_name: 'Paola Núñez Vidal', email: 'pnunez@aduanas.gob.do', area: 'Zonas Francas', cargo: 'Inspectora ZF', coursesCompleted: 1, coursesTotal: 6, certificates: 1, progress: 47, lastAccess: '25 Jun 2026', status: 'active' },
  { id: 'u12', full_name: 'Tomás Guerrero López', email: 'tguerrero@aduanas.gob.do', area: 'Zonas Francas', cargo: 'Supervisor ZF', coursesCompleted: 3, coursesTotal: 6, certificates: 3, progress: 88, lastAccess: '29 Jun 2026', status: 'active' },
];

const AREA_STATS = [
  { area: 'Aforo', users: 2, avgProgress: 84, certs: 5, color: 'bg-blue-500' },
  { area: 'Aforo Técnico', users: 2, avgProgress: 75, certs: 5, color: 'bg-indigo-500' },
  { area: 'Servicio al Contribuyente', users: 2, avgProgress: 76, certs: 5, color: 'bg-emerald-500' },
  { area: 'Despacho', users: 2, avgProgress: 54, certs: 3, color: 'bg-amber-500' },
  { area: 'Exportación', users: 2, avgProgress: 55, certs: 3, color: 'bg-rose-500' },
  { area: 'Zonas Francas', users: 2, avgProgress: 67, certs: 4, color: 'bg-purple-500' },
];

export default function Admin() {
  const { isDemo } = useAuth();
  const [section, setSection] = useState<Section>('overview');

  const menuItems = [
    { key: 'overview' as Section, label: 'Resumen', icon: BarChart2 },
    { key: 'collaborators' as Section, label: 'Colaboradores', icon: Users },
    { key: 'courses' as Section, label: 'Cursos', icon: BookOpen },
    { key: 'library' as Section, label: 'Biblioteca', icon: Library },
    { key: 'notifications' as Section, label: 'Notificaciones', icon: Bell },
    { key: 'knowledge' as Section, label: 'Inspectora DGA', icon: Bot },
  ];

  return (
    <div className="p-6">
      <div className="mb-5">
        <h2 className="page-title">Panel de Administración</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Gestión del sistema DGA Learning Platform
          {isDemo && <span className="ml-2 text-amber-500 font-medium">· Datos de demostración</span>}
        </p>
      </div>

      <div className="flex gap-5">
        {/* Admin nav */}
        <div className="hidden lg:block w-48 flex-shrink-0">
          <div className="card p-2">
            {menuItems.map((item) => (
              <button
                key={item.key}
                onClick={() => setSection(item.key)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm transition-colors ${
                  section === item.key
                    ? 'bg-dga-blue-muted text-dga-blue dark:bg-dga-blue/20 dark:text-blue-400 font-medium'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                }`}
              >
                <item.icon className="w-4 h-4" />
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile tabs */}
        <div className="lg:hidden flex gap-2 overflow-x-auto pb-2 mb-0 w-full">
          {menuItems.map((item) => (
            <button
              key={item.key}
              onClick={() => setSection(item.key)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                section === item.key ? 'bg-dga-blue text-white' : 'bg-white dark:bg-slate-800 border border-dga-border dark:border-slate-700 text-slate-600 dark:text-slate-400'
              }`}
            >
              <item.icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 min-w-0">
          {section === 'overview' && (isDemo ? <DemoOverview /> : <AdminOverview />)}
          {section === 'collaborators' && (isDemo ? <DemoCollaborators /> : <AdminUsers />)}
          {section === 'courses' && <AdminCourses />}
          {section === 'library' && <AdminLibrary />}
          {section === 'notifications' && <AdminNotifications />}
          {section === 'knowledge' && <AdminKnowledge />}
        </div>
      </div>
    </div>
  );
}

/* ─── Demo Overview ──────────────────────────────────────────────────────────── */
function DemoOverview() {
  const [assignModal, setAssignModal] = useState(false);
  const [assignArea, setAssignArea] = useState('');
  const [assignCourse, setAssignCourse] = useState('');
  const [assignDone, setAssignDone] = useState(false);
  const { showToast, toast } = useToast();

  const totalUsers = DEMO_USERS.length;
  const activeUsers = DEMO_USERS.filter((u) => u.status === 'active').length;
  const totalCerts = DEMO_USERS.reduce((s, u) => s + u.certificates, 0);
  const avgProgress = Math.round(DEMO_USERS.reduce((s, u) => s + u.progress, 0) / DEMO_USERS.length);

  const handleAssign = () => {
    if (!assignArea || !assignCourse) return;
    setAssignDone(true);
    setTimeout(() => { setAssignDone(false); setAssignModal(false); setAssignArea(''); setAssignCourse(''); }, 2000);
  };

  return (
    <div className="space-y-5">
      {toast}
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Colaboradores', value: totalUsers, icon: Users, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
          { label: 'Usuarios Activos', value: activeUsers, icon: UserCheck, color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
          { label: 'Progreso Promedio', value: `${avgProgress}%`, icon: TrendingUp, color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300' },
          { label: 'Certificados Emitidos', value: totalCerts, icon: Award, color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`stat-icon ${s.color}`}><s.icon className="w-5 h-5" /></div>
            <div>
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{s.value}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress by area */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="section-title">Progreso por Área</h3>
          <button
            onClick={() => setAssignModal(true)}
            className="btn-primary text-xs flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Asignar curso a área
          </button>
        </div>
        <div className="space-y-3">
          {AREA_STATS.map((a) => (
            <div key={a.area}>
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-3">
                  <div className={`w-2.5 h-2.5 rounded-full ${a.color} flex-shrink-0`} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">{a.area}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">{a.users} colaboradores</span>
                </div>
                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1"><Award className="w-3 h-3 text-amber-500" />{a.certs} certs</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200 w-8 text-right">{a.avgProgress}%</span>
                </div>
              </div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className={`h-full rounded-full ${a.color} transition-all duration-500`} style={{ width: `${a.avgProgress}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick actions */}
      <div className="card p-5">
        <h3 className="section-title mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Nuevo Curso', icon: BookOpen },
            { label: 'Nueva Simulación', icon: Monitor },
            { label: 'Subir Documento', icon: FileText },
            { label: 'Emitir Certificado', icon: Award },
          ].map((a) => (
            <button
              key={a.label}
              onClick={() => showToast(`"${a.label}" disponible en el panel completo (demo)`)}
              className="flex flex-col items-center gap-2 p-4 border border-dga-border dark:border-slate-700 rounded-lg hover:bg-dga-blue-muted dark:hover:bg-dga-blue/10 hover:border-dga-blue transition-colors text-sm text-slate-600 dark:text-slate-400"
            >
              <a.icon className="w-5 h-5 text-dga-blue" />
              {a.label}
            </button>
          ))}
        </div>
      </div>

      {/* Assign modal */}
      {assignModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="card w-full max-w-md p-6 animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-slate-800 dark:text-slate-100">Asignar Curso a Área</h3>
              <button onClick={() => setAssignModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                <X className="w-4 h-4" />
              </button>
            </div>
            {assignDone ? (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg text-emerald-700 dark:text-emerald-400">
                <CheckCircle className="w-5 h-5" />
                <span className="text-sm font-medium">Curso asignado exitosamente al área</span>
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="form-label">Área destinataria</label>
                  <select className="form-select w-full" value={assignArea} onChange={(e) => setAssignArea(e.target.value)}>
                    <option value="">Seleccionar área...</option>
                    {AREA_STATS.map((a) => <option key={a.area} value={a.area}>{a.area}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Curso a asignar</label>
                  <select className="form-select w-full" value={assignCourse} onChange={(e) => setAssignCourse(e.target.value)}>
                    <option value="">Seleccionar curso...</option>
                    <option value="c1">Inducción General DGA</option>
                    <option value="c2">Aforo — Verificación Documental</option>
                    <option value="c3">Aforo Técnico — Verificación de Valores</option>
                    <option value="c4">Servicio al Contribuyente</option>
                    <option value="c5">Despacho — Permisos y Documentación</option>
                    <option value="c6">Exportación y Zonas Francas</option>
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button onClick={() => setAssignModal(false)} className="btn-secondary flex-1">Cancelar</button>
                  <button onClick={handleAssign} disabled={!assignArea || !assignCourse} className="btn-primary flex-1 disabled:opacity-50">
                    Asignar curso
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Demo Collaborators Table ───────────────────────────────────────────────── */
function DemoCollaborators() {
  const [search, setSearch] = useState('');
  const [filterArea, setFilterArea] = useState('');

  const filtered = DEMO_USERS.filter((u) => {
    const matchSearch = !search || u.full_name.toLowerCase().includes(search.toLowerCase()) || u.cargo.toLowerCase().includes(search.toLowerCase());
    const matchArea = !filterArea || u.area === filterArea;
    return matchSearch && matchArea;
  });

  const areas = [...new Set(DEMO_USERS.map((u) => u.area))];

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex-1 min-w-48 card flex items-center gap-2 px-3 py-2">
          <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <input
            className="flex-1 text-sm outline-none placeholder-slate-400 dark:text-slate-200 bg-transparent"
            placeholder="Buscar colaboradores..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select className="form-select text-sm" value={filterArea} onChange={(e) => setFilterArea(e.target.value)}>
          <option value="">Todas las áreas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <span className="text-xs text-slate-500 dark:text-slate-400">{filtered.length} colaboradores</span>
      </div>

      <div className="card overflow-hidden">
        <table className="tbl">
          <thead>
            <tr className="tbl-head">
              <th className="tbl-th">Colaborador</th>
              <th className="tbl-th hidden lg:table-cell">Área</th>
              <th className="tbl-th hidden md:table-cell">Progreso</th>
              <th className="tbl-th text-center">Cursos</th>
              <th className="tbl-th text-center hidden sm:table-cell">Certs</th>
              <th className="tbl-th hidden xl:table-cell">Último acceso</th>
              <th className="tbl-th">Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => (
              <tr key={u.id} className="tbl-row">
                <td className="tbl-td">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-dga-blue flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {u.full_name.split(' ').slice(0, 2).map((w) => w[0]).join('')}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate max-w-36">{u.full_name}</div>
                      <div className="text-2xs text-slate-400 dark:text-slate-500 truncate max-w-36">{u.cargo}</div>
                    </div>
                  </div>
                </td>
                <td className="tbl-td hidden lg:table-cell">
                  <span className="text-xs text-slate-600 dark:text-slate-400">{u.area}</span>
                </td>
                <td className="tbl-td hidden md:table-cell" style={{ minWidth: 100 }}>
                  <div className="flex items-center gap-2">
                    <div className="progress-bar-track flex-1">
                      <div
                        className={`h-full rounded-full ${u.progress >= 80 ? 'bg-emerald-500' : u.progress >= 50 ? 'bg-amber-500' : 'bg-red-400'}`}
                        style={{ width: `${u.progress}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 w-7 text-right flex-shrink-0">{u.progress}%</span>
                  </div>
                </td>
                <td className="tbl-td text-center">
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{u.coursesCompleted}</span>
                  <span className="text-xs text-slate-400 dark:text-slate-500">/{u.coursesTotal}</span>
                </td>
                <td className="tbl-td text-center hidden sm:table-cell">
                  <span className="flex items-center justify-center gap-1 text-amber-600 dark:text-amber-400">
                    <Award className="w-3.5 h-3.5" />
                    <span className="text-sm font-semibold">{u.certificates}</span>
                  </span>
                </td>
                <td className="tbl-td hidden xl:table-cell">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{u.lastAccess}</span>
                </td>
                <td className="tbl-td">
                  <span className={`badge ${u.status === 'active' ? 'badge-green' : 'badge-gray'}`}>
                    {u.status === 'active' ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Real Supabase Overview (legacy) ───────────────────────────────────────── */
function AdminOverview() {
  const [stats, setStats] = useState({ users: 0, courses: 0, enrollments: 0, certificates: 0 });
  const { showToast, toast } = useToast();

  useEffect(() => {
    Promise.all([
      supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
      supabase.from('courses').select('id', { count: 'exact', head: true }),
      supabase.from('course_enrollments').select('id', { count: 'exact', head: true }),
      supabase.from('certificates').select('id', { count: 'exact', head: true }),
    ]).then(([u, c, e, cert]) => {
      setStats({ users: u.count ?? 0, courses: c.count ?? 0, enrollments: e.count ?? 0, certificates: cert.count ?? 0 });
    });
  }, []);

  return (
    <div className="space-y-5">
      {toast}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Usuarios Registrados', value: stats.users, icon: Users, color: 'bg-blue-50 text-blue-700' },
          { label: 'Cursos Activos', value: stats.courses, icon: BookOpen, color: 'bg-emerald-50 text-emerald-700' },
          { label: 'Inscripciones', value: stats.enrollments, icon: FileText, color: 'bg-amber-50 text-amber-700' },
          { label: 'Certificados', value: stats.certificates, icon: Award, color: 'bg-purple-50 text-purple-700' },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${s.color}`}>
              <s.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">{s.value}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
      <div className="card p-5">
        <h3 className="section-title mb-4">Acciones Rápidas</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Nuevo Curso', icon: BookOpen },
            { label: 'Nueva Simulación', icon: Monitor },
            { label: 'Subir Documento', icon: FileText },
            { label: 'Emitir Certificado', icon: Award },
          ].map((a) => (
            <button
              key={a.label}
              onClick={() => showToast(`"${a.label}" disponible en el panel completo (demo)`)}
              className="flex flex-col items-center gap-2 p-4 border border-dga-border dark:border-slate-700 rounded-lg hover:bg-dga-blue-muted hover:border-dga-blue transition-colors text-sm text-slate-600 dark:text-slate-400"
            >
              <a.icon className="w-5 h-5 text-dga-blue" />
              {a.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Real Supabase Users (legacy) ──────────────────────────────────────────── */
function AdminUsers() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const { showToast, toast } = useToast();

  useEffect(() => {
    supabase.from('user_profiles').select('*, department:departments(name)').order('created_at', { ascending: false }).then(({ data }) => {
      setUsers((data ?? []) as UserProfile[]);
      setLoading(false);
    });
  }, []);

  const filtered = users.filter((u) =>
    !search || u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const roleLabel: Record<string, string> = { admin: 'Admin', instructor: 'Instructor', collaborator: 'Colaborador', contributor: 'Contribuyente' };
  const roleBadge: Record<string, string> = { admin: 'badge-red', instructor: 'badge-blue', collaborator: 'badge-green', contributor: 'badge-gray' };

  const toggleStatus = async (u: UserProfile) => {
    await supabase.from('user_profiles').update({ is_active: !u.is_active }).eq('id', u.id);
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, is_active: !x.is_active } : x));
  };

  if (loading) return <div className="text-slate-400 text-sm p-4">Cargando usuarios...</div>;

  return (
    <div className="space-y-4">
      {toast}
      <div className="flex items-center gap-3">
        <div className="flex-1 card flex items-center gap-2 px-3 py-2">
          <Search className="w-4 h-4 text-slate-400" />
          <input className="flex-1 text-sm outline-none placeholder-slate-400 bg-transparent dark:text-slate-200" placeholder="Buscar usuarios..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button onClick={() => showToast('Alta de usuario disponible en el panel completo (demo)')} className="btn-primary flex items-center gap-2 text-sm">
          <Plus className="w-4 h-4" /> Nuevo usuario
        </button>
      </div>
      <div className="card overflow-hidden">
        <table className="tbl">
          <thead>
            <tr className="tbl-head">
              <th className="tbl-th">Usuario</th>
              <th className="tbl-th hidden md:table-cell">Rol</th>
              <th className="tbl-th hidden lg:table-cell">Departamento</th>
              <th className="tbl-th">Estado</th>
              <th className="tbl-th text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const dept = u.department as { name?: string } | undefined;
              return (
                <tr key={u.id} className="tbl-row">
                  <td className="tbl-td">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-dga-blue flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.full_name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate">{u.full_name}</div>
                        <div className="text-2xs text-slate-400 dark:text-slate-500 truncate">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="tbl-td hidden md:table-cell">
                    <span className={`badge ${roleBadge[u.role] ?? 'badge-gray'}`}>{roleLabel[u.role] ?? u.role}</span>
                  </td>
                  <td className="tbl-td hidden lg:table-cell text-xs text-slate-500 dark:text-slate-400">
                    {dept?.name ?? '—'}
                  </td>
                  <td className="tbl-td">
                    <span className={`badge ${u.is_active ? 'badge-green' : 'badge-gray'}`}>
                      {u.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="tbl-td text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button onClick={() => showToast(`Edición de "${u.full_name}" disponible en el panel completo (demo)`)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-dga-blue transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => toggleStatus(u)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-amber-500 transition-colors">
                        {u.is_active ? <Trash2 className="w-3.5 h-3.5" /> : <CheckCircle className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Courses, Library, Notifications (shared) ───────────────────────────────── */
function AdminCourses() {
  const [courses, setCourses] = useState<Course[]>([]);
  const { showToast, toast } = useToast();
  useEffect(() => {
    supabase.from('courses').select('*, department:departments(name)').order('order_index').then(({ data }) => setCourses((data ?? []) as Course[]));
  }, []);
  return (
    <div className="space-y-4">
      {toast}
      <div className="flex items-center justify-between">
        <h3 className="section-title">Gestión de Cursos</h3>
        <button onClick={() => showToast('Creación de curso disponible en el panel completo (demo)')} className="btn-primary text-sm flex items-center gap-1.5"><Plus className="w-4 h-4" /> Nuevo curso</button>
      </div>
      <div className="card overflow-hidden">
        <table className="tbl">
          <thead><tr className="tbl-head"><th className="tbl-th">Título</th><th className="tbl-th hidden md:table-cell">Departamento</th><th className="tbl-th">Estado</th><th className="tbl-th text-right">Acciones</th></tr></thead>
          <tbody>
            {courses.map((c) => {
              const dept = c.department as { name?: string } | undefined;
              return (
                <tr key={c.id} className="tbl-row">
                  <td className="tbl-td"><div className="text-sm font-medium text-slate-700 dark:text-slate-200">{c.title}</div><div className="text-2xs text-slate-400 dark:text-slate-500">{c.duration_hours}h</div></td>
                  <td className="tbl-td hidden md:table-cell text-xs text-slate-500 dark:text-slate-400">{dept?.name ?? '—'}</td>
                  <td className="tbl-td"><span className={`badge ${c.status === 'published' ? 'badge-green' : c.status === 'draft' ? 'badge-yellow' : 'badge-gray'}`}>{c.status === 'published' ? 'Publicado' : c.status === 'draft' ? 'Borrador' : 'Archivado'}</span></td>
                  <td className="tbl-td text-right"><div className="flex justify-end gap-1"><button onClick={() => showToast(`Edición de "${c.title}" disponible en el panel completo (demo)`)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-dga-blue"><Edit2 className="w-3.5 h-3.5" /></button><button onClick={() => showToast(`Eliminación de "${c.title}" disponible en el panel completo (demo)`)} className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button></div></td>
                </tr>
              );
            })}
            {courses.length === 0 && <tr><td colSpan={4} className="tbl-td text-center text-slate-400 py-8">No hay cursos. En modo demo los cursos son locales.</td></tr>}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminLibrary() {
  const { showToast, toast } = useToast();
  return (
    <div className="card p-8 text-center">
      {toast}
      <Library className="w-10 h-10 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Gestión de Biblioteca</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">Gestión de documentos y recursos disponibles.</p>
      <button onClick={() => showToast('Subida de documentos disponible en el panel completo (demo)')} className="btn-primary mt-4 flex items-center gap-2 mx-auto"><Plus className="w-4 h-4" /> Subir documento</button>
    </div>
  );
}

/* ─── Base de conocimiento de la Inspectora DGA ─────────────────────────────── */
function AdminKnowledge() {
  const { isDemo } = useAuth();
  const { showToast, toast } = useToast();
  const [entries, setEntries] = useState<KnowledgeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const load = () => {
    listKnowledge().then((data) => {
      setEntries(data);
      setLoading(false);
    });
  };
  useEffect(() => { load(); }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setContent(String(reader.result ?? ''));
      setTitle((prev) => prev || file.name.replace(/\.(txt|md)$/i, ''));
    };
    reader.readAsText(file);
  };

  const handleAdd = async () => {
    if (!title.trim() || !content.trim()) return;
    if (isDemo) {
      showToast('Agregar documentos requiere iniciar sesión con una cuenta admin real (no demo)', 'error');
      return;
    }
    setSaving(true);
    const { error } = await addKnowledge(title.trim(), content.trim());
    setSaving(false);
    if (error) {
      showToast('No se pudo guardar el documento: ' + error.message, 'error');
      return;
    }
    setTitle('');
    setContent('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Documento agregado a la base de conocimiento de la Inspectora DGA');
    load();
  };

  const handleDelete = async (id: string) => {
    if (isDemo) {
      showToast('Eliminar documentos requiere iniciar sesión con una cuenta admin real (no demo)', 'error');
      return;
    }
    await deleteKnowledge(id);
    showToast('Documento eliminado');
    load();
  };

  return (
    <div className="space-y-4">
      {toast}
      <div className="card p-5">
        <h3 className="section-title mb-1">Alimentar a la Inspectora DGA</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">
          Agrega documentos de referencia (pega el texto o sube un archivo .txt / .md). La Inspectora DGA
          (el asistente flotante de la plataforma) los usa para responder con mayor precisión a preguntas
          de colaboradores y contribuyentes.
        </p>
        <div className="space-y-3">
          <input
            className="form-input w-full"
            placeholder="Título del documento (ej. Reglamento de Zonas Francas)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            className="form-input w-full"
            rows={6}
            placeholder="Contenido del documento..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
          <div className="flex items-center gap-3 flex-wrap">
            <label className="btn-secondary text-sm flex items-center gap-1.5 cursor-pointer">
              <Upload className="w-4 h-4" /> Subir archivo (.txt, .md)
              <input ref={fileInputRef} type="file" accept=".txt,.md" className="hidden" onChange={handleFile} />
            </label>
            <button
              onClick={handleAdd}
              disabled={saving || !title.trim() || !content.trim()}
              className="btn-primary text-sm flex items-center gap-1.5 disabled:opacity-50"
            >
              <Plus className="w-4 h-4" /> {saving ? 'Guardando...' : 'Agregar a la base de conocimiento'}
            </button>
          </div>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="p-4 border-b border-dga-border dark:border-slate-700 flex items-center justify-between">
          <h3 className="section-title">Documentos cargados</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400">{entries.length} documentos</span>
        </div>
        {loading ? (
          <div className="text-slate-400 text-sm p-4">Cargando...</div>
        ) : entries.length === 0 ? (
          <div className="text-slate-400 text-sm p-6 text-center">Aún no hay documentos cargados.</div>
        ) : (
          <div className="divide-y divide-dga-border dark:divide-slate-700">
            {entries.map((e) => (
              <div key={e.id} className="p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{e.title}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{e.content}</div>
                </div>
                <button
                  onClick={() => handleDelete(e.id)}
                  className="p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-400 hover:text-red-500 flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AdminNotifications() {
  const { showToast, toast } = useToast();
  return (
    <div className="card p-8 text-center">
      {toast}
      <Bell className="w-10 h-10 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Enviar Notificaciones</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">Envíe comunicados a usuarios o grupos específicos.</p>
      <button onClick={() => showToast('Envío de notificaciones disponible en el panel completo (demo)')} className="btn-primary mt-4 flex items-center gap-2 mx-auto"><Bell className="w-4 h-4" /> Nueva notificación</button>
    </div>
  );
}
