import React, { useState, useRef, useEffect, createContext, useContext } from 'react';
import {
  Home, Monitor, FolderOpen, Library, ClipboardList,
  Award, Calendar, User, Settings, Shield, ChevronRight, ChevronLeft, ArrowLeft,
  Bell, Search, Menu, X, LogOut, Users, BarChart2,
  Newspaper, History, FileText, Key, Activity,
  Layers, ChevronDown, CheckCircle, AlertCircle, Info, AlertTriangle,
  Languages, Clapperboard, Scale, Truck, Globe2, ShieldCheck, MessageSquare, Container,
  GraduationCap, Lock, Anchor,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useInductionStatus } from '../lib/induction';
import { useToast } from './Toast';
import type { UserRole } from '../types';

/* ─── Modo oscuro permanente — sin toggle, sin lógica de cambio de tema ──── */
/* La clase "dark" se fija de forma estática en index.html (<html class="dark">). */

/* ─── Language Context (ES / EN bilingual — Objetivo 3.2.5) ─────────────── */
type Lang = 'es' | 'en';
interface LangCtx { lang: Lang; toggle: () => void; t: (key: string) => string; }

const translations: Record<Lang, Record<string, string>> = {
  es: {
    'nav.dashboard': 'Inicio', 'nav.news': 'Noticias', 'nav.notifications': 'Notificaciones',
    'nav.calendar': 'Calendario', 'nav.courses': 'Capacitaciones', 'nav.simulator': 'Simulaciones',
    'nav.simulador_siga': 'Simulador SIGA',
    'nav.expedientes': 'Expedientes', 'nav.evaluations': 'Evaluaciones', 'nav.certificates': 'Certificados',
    'nav.library': 'Biblioteca', 'nav.reports': 'Mi Progreso', 'nav.admin': 'Administración',
    'nav.users': 'Usuarios', 'nav.roles': 'Roles y Permisos', 'nav.logs': 'Logs del Sistema',
    'nav.audit': 'Auditoría', 'nav.history': 'Historial', 'nav.profile': 'Perfil',
    'nav.settings': 'Configuración',
    'nav.induction': 'Inducción General', 'nav.locked_hint': 'Completa la Inducción General para desbloquear',
    'nav.subheader_areas': 'Áreas', 'nav.subheader_simulaciones': 'Simulaciones',
    'nav.area_recepcion': 'Recepción de Transporte Marítimo',
    'nav.area_aforo': 'Aforo', 'nav.area_aforotec': 'Aforo Técnico', 'nav.area_despacho': 'Despacho',
    'nav.area_exportacion': 'Exportación', 'nav.area_zonafranca': 'Zona Franca',
    'nav.area_servicio': 'Servicio al Contribuyente',
    'nav.simulador_aforo_fisico': 'Simulador de Aforo Físico',
    'nav.simulador_oficio': 'Simulador: Aplicar un Oficio',
    'nav.simulador_verificacion_fisica': 'Simulador de Verificación Física',
    'section.principal': 'Principal', 'section.simuladores': 'Simuladores', 'section.capacitacion': 'Capacitación',
    'section.progreso': 'Progreso', 'section.administracion': 'Administración', 'section.sistema': 'Sistema',
    'topbar.search': 'Buscar en el sistema...', 'topbar.org': 'Dirección General de Aduanas · República Dominicana',
    'demo.banner': 'Modo Demo — Sin conexión a base de datos',
    'user.admin': 'Administrador', 'user.instructor': 'Instructor',
    'user.collaborator': 'Colaborador DGA', 'user.contributor': 'Contribuyente',
    'menu.profile': 'Mi Perfil', 'menu.settings': 'Configuración', 'menu.history': 'Historial',
    'menu.logout': 'Cerrar sesión',
    'notif.title': 'Notificaciones', 'notif.seeAll': 'Ver todas las notificaciones',
  },
  en: {
    'nav.dashboard': 'Home', 'nav.news': 'News', 'nav.notifications': 'Notifications',
    'nav.calendar': 'Calendar', 'nav.courses': 'Training', 'nav.simulator': 'Simulations',
    'nav.simulador_siga': 'SIGA Simulator',
    'nav.expedientes': 'Case Files', 'nav.evaluations': 'Evaluations', 'nav.certificates': 'Certificates',
    'nav.library': 'Library', 'nav.reports': 'My Progress', 'nav.admin': 'Administration',
    'nav.users': 'Users', 'nav.roles': 'Roles & Permissions', 'nav.logs': 'System Logs',
    'nav.audit': 'Audit', 'nav.history': 'History', 'nav.profile': 'Profile',
    'nav.settings': 'Settings',
    'nav.induction': 'General Induction', 'nav.locked_hint': 'Complete the General Induction to unlock',
    'nav.subheader_areas': 'Areas', 'nav.subheader_simulaciones': 'Simulations',
    'nav.area_recepcion': 'Maritime Transport Reception',
    'nav.area_aforo': 'Inspection', 'nav.area_aforotec': 'Technical Inspection', 'nav.area_despacho': 'Clearance',
    'nav.area_exportacion': 'Export', 'nav.area_zonafranca': 'Free Zone',
    'nav.area_servicio': 'Taxpayer Service',
    'nav.simulador_aforo_fisico': 'Physical Inspection Simulator',
    'nav.simulador_oficio': 'Simulator: Official Letter',
    'nav.simulador_verificacion_fisica': 'Physical Verification Simulator',
    'section.principal': 'Main', 'section.simuladores': 'Simulators', 'section.capacitacion': 'Training',
    'section.progreso': 'Progress', 'section.administracion': 'Administration', 'section.sistema': 'System',
    'topbar.search': 'Search system...', 'topbar.org': 'General Customs Directorate · Dominican Republic',
    'demo.banner': 'Demo Mode — No database connection',
    'user.admin': 'Administrator', 'user.instructor': 'Instructor',
    'user.collaborator': 'DGA Collaborator', 'user.contributor': 'Taxpayer',
    'menu.profile': 'My Profile', 'menu.settings': 'Settings', 'menu.history': 'History',
    'menu.logout': 'Sign out',
    'notif.title': 'Notifications', 'notif.seeAll': 'See all notifications',
  },
};

const LangContext = createContext<LangCtx>({
  lang: 'es', toggle: () => {},
  t: (k) => translations.es[k] ?? k,
});
export function useLang() { return useContext(LangContext); }

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Lang>(() =>
    (localStorage.getItem('dga-lang') as Lang | null) ?? 'es'
  );
  const toggle = () => setLang((l) => {
    const next = l === 'es' ? 'en' : 'es';
    localStorage.setItem('dga-lang', next);
    return next;
  });
  const t = (key: string) => translations[lang][key] ?? translations.es[key] ?? key;
  return <LangContext.Provider value={{ lang, toggle, t }}>{children}</LangContext.Provider>;
}

/* ─── Page types ────────────────────────────────────────────────────────── */
export type PageKey =
  | 'dashboard' | 'courses' | 'simulator' | 'expedientes'
  | 'library' | 'evaluations' | 'certificates' | 'calendar'
  | 'profile' | 'settings' | 'admin' | 'reports'
  | 'news' | 'notifications' | 'users' | 'roles' | 'logs'
  | 'history' | 'audit' | 'simulador-siga' | 'simulador-oficio' | 'simulador-verificacion-fisica'
  | 'induction' | 'simulador-analisis-documental';

interface NavLinkItem {
  type?: 'link';
  key: PageKey;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[];
  /** Parámetro opcional pasado a onChange — usado por los items de Área para
   *  abrir directamente el departamento correspondiente dentro de "courses". */
  param?: string;
  /** Requiere haber completado la Inducción General (Parte A) antes de acceder. */
  requiresInduction?: boolean;
}
interface NavSubheaderItem {
  type: 'subheader';
  label: string;
}
type NavEntry = NavLinkItem | NavSubheaderItem;

/* Config de las áreas operativas — un solo lugar para extender/reordenar.
   El `param` coincide con el `id` de cada departamento en Courses.tsx (DEPARTMENTS). */
const AREA_ITEMS: NavLinkItem[] = [
  { key: 'courses', param: 'recepcion', label: 'nav.area_recepcion', icon: Anchor, requiresInduction: true },
  { key: 'courses', param: 'aforo', label: 'nav.area_aforo', icon: Scale, requiresInduction: true },
  { key: 'courses', param: 'aforotec', label: 'nav.area_aforotec', icon: BarChart2, requiresInduction: true },
  { key: 'courses', param: 'despacho', label: 'nav.area_despacho', icon: Truck, requiresInduction: true },
  { key: 'courses', param: 'exportacion', label: 'nav.area_exportacion', icon: Globe2, requiresInduction: true },
  { key: 'courses', param: 'zonafranca', label: 'nav.area_zonafranca', icon: ShieldCheck, requiresInduction: true },
  { key: 'courses', param: 'serv', label: 'nav.area_servicio', icon: MessageSquare, requiresInduction: true },
];

/* Config de simuladores independientes por tarea — agregar uno nuevo es sumar
   un objeto aquí (más su PageKey, componente y línea de ruteo en App.tsx). */
const SIMULATOR_ITEMS: NavLinkItem[] = [
  { key: 'simulator', label: 'nav.simulador_aforo_fisico', icon: Monitor, requiresInduction: true },
  { key: 'simulador-siga', label: 'nav.simulador_siga', icon: Clapperboard, requiresInduction: true },
  { key: 'simulador-oficio', label: 'nav.simulador_oficio', icon: FileText, requiresInduction: true },
  { key: 'simulador-verificacion-fisica', label: 'nav.simulador_verificacion_fisica', icon: Container, requiresInduction: true },
];

const navGroups: { sectionKey: string; items: NavEntry[] }[] = [
  {
    sectionKey: 'section.principal',
    items: [
      { key: 'dashboard', label: 'nav.dashboard', icon: Home },
      { key: 'induction', label: 'nav.induction', icon: GraduationCap },
      { key: 'news', label: 'nav.news', icon: Newspaper },
      { key: 'notifications', label: 'nav.notifications', icon: Bell },
      { key: 'calendar', label: 'nav.calendar', icon: Calendar },
    ],
  },
  {
    sectionKey: 'section.simuladores',
    items: [
      { type: 'subheader', label: 'nav.subheader_areas' },
      ...AREA_ITEMS,
      { type: 'subheader', label: 'nav.subheader_simulaciones' },
      ...SIMULATOR_ITEMS,
    ],
  },
  {
    sectionKey: 'section.progreso',
    items: [
      { key: 'reports', label: 'nav.reports', icon: BarChart2 },
      { key: 'history', label: 'nav.history', icon: History },
    ],
  },
  {
    sectionKey: 'section.capacitacion',
    items: [
      { key: 'expedientes', label: 'nav.expedientes', icon: FolderOpen },
      { key: 'evaluations', label: 'nav.evaluations', icon: ClipboardList },
      { key: 'certificates', label: 'nav.certificates', icon: Award },
      { key: 'library', label: 'nav.library', icon: Library },
    ],
  },
  {
    sectionKey: 'section.administracion',
    items: [
      { key: 'admin', label: 'nav.admin', icon: Layers, roles: ['admin', 'instructor'] },
      { key: 'users', label: 'nav.users', icon: Users, roles: ['admin'] },
      { key: 'roles', label: 'nav.roles', icon: Key, roles: ['admin'] },
    ],
  },
  {
    sectionKey: 'section.sistema',
    items: [
      { key: 'logs', label: 'nav.logs', icon: Activity, roles: ['admin'] },
      { key: 'audit', label: 'nav.audit', icon: FileText, roles: ['admin'] },
      { key: 'profile', label: 'nav.profile', icon: User },
      { key: 'settings', label: 'nav.settings', icon: Settings },
    ],
  },
];

/* ─── Breadcrumbs ───────────────────────────────────────────────────────── */
export function Breadcrumb({ items }: { items: { label: string; onClick?: () => void }[] }) {
  return (
    <nav className="breadcrumb">
      {items.map((item, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="breadcrumb-sep w-3 h-3" />}
          {item.onClick ? (
            <button onClick={item.onClick} className="breadcrumb-link">{item.label}</button>
          ) : (
            <span className="text-slate-700 dark:text-slate-200 font-medium">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
}

/* ─── Sidebar ───────────────────────────────────────────────────────────── */
interface SidebarProps {
  current: PageKey;
  currentParam?: string;
  onChange: (page: PageKey, param?: string) => void;
  notifCount: number;
  collapsed: boolean;
  onCollapse: (v: boolean) => void;
}

export function Sidebar({ current, currentParam, onChange, notifCount, collapsed, onCollapse }: SidebarProps) {
  const { profile, signOut, isDemo, demoAdminMode } = useAuth();
  const { t } = useLang();
  const { completed: inductionCompleted } = useInductionStatus();
  const { showToast, toast: lockedToast } = useToast();

  const canSeeItem = (item: NavEntry) => {
    if (item.type === 'subheader') return true;
    if (!item.roles) return true;
    if (profile?.role && item.roles.includes(profile.role)) return true;
    if (isDemo && demoAdminMode) return true;
    return false;
  };

  const visibleGroups = navGroups.map((g) => ({
    ...g,
    items: g.items.filter(canSeeItem),
  })).filter((g) => g.items.length > 0);

  return (
    <aside
      className="flex flex-col flex-shrink-0 transition-all duration-200"
      style={{
        width: collapsed ? '56px' : '224px',
        minHeight: '100vh',
        background: 'linear-gradient(180deg, #001740 0%, #002060 100%)',
      }}
    >
      {/* Logo */}
      <div className={`flex items-center border-b border-white/10 px-3 py-4 ${collapsed ? 'justify-center' : 'gap-3'}`}>
        <div className="w-8 h-8 bg-blue-400/20 border border-blue-400/30 rounded flex items-center justify-center flex-shrink-0">
          <Shield className="w-4 h-4 text-blue-200" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <div className="text-white font-bold text-sm leading-tight">DGA</div>
            <div className="text-blue-300/70 text-2xs truncate">Sistema de Capacitación</div>
          </div>
        )}
        {!collapsed && (
          <button
            onClick={() => onCollapse(true)}
            title="Colapsar menú"
            className="text-blue-400/60 hover:text-blue-200 hover:bg-white/10 transition-colors flex-shrink-0 p-1 rounded"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Botón de expandir — siempre justo debajo del logo, visible sin necesidad
          de hacer scroll por toda la navegación */}
      {collapsed && (
        <div className="flex justify-center border-b border-white/10 py-2">
          <button
            onClick={() => onCollapse(false)}
            title="Expandir menú"
            className="p-1.5 rounded text-blue-300/60 hover:bg-white/10 hover:text-white transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {visibleGroups.map((group) => (
          <div key={group.sectionKey} className="mb-1">
            {!collapsed && (
              <div className="nav-section">{t(group.sectionKey)}</div>
            )}
            {group.items.map((item, i) => {
              if (item.type === 'subheader') {
                if (collapsed) return null;
                return (
                  <div key={`sub-${i}`} className="nav-subheader">{t(item.label)}</div>
                );
              }
              const Icon = item.icon;
              const isActive = current === item.key && (item.param === undefined || item.param === currentParam);
              const isLocked = item.requiresInduction && !inductionCompleted;
              return (
                <button
                  key={`${item.key}-${item.param ?? ''}`}
                  onClick={() => {
                    if (isLocked) {
                      showToast('Completa y aprueba la Inducción General DGA antes de acceder a esta área', 'error');
                      onChange('induction');
                    } else {
                      onChange(item.key, item.param);
                    }
                  }}
                  title={collapsed ? t(item.label) : (isLocked ? t('nav.locked_hint') : undefined)}
                  className={`w-full flex items-center rounded text-sm font-medium transition-colors duration-150 ${
                    collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-3 py-2'
                  } ${isLocked ? 'text-blue-200/40 hover:bg-dga-sidebar-hover hover:text-blue-100/70' :
                      isActive ? 'bg-dga-sidebar-active text-white' : 'text-blue-200/80 hover:bg-dga-sidebar-hover hover:text-white'}`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {!collapsed && <span className="truncate">{t(item.label)}</span>}
                  {!collapsed && isLocked && <Lock className="w-3 h-3 flex-shrink-0 ml-auto" />}
                  {!collapsed && !isLocked && item.key === 'notifications' && notifCount > 0 && (
                    <span className="ml-auto bg-red-500 text-white text-2xs rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 flex-shrink-0">
                      {notifCount > 99 ? '99+' : notifCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>


      {/* User profile */}
      <div className={`border-t border-white/10 p-2`}>
        {collapsed ? (
          <button onClick={signOut} className="w-full p-2 flex items-center justify-center text-blue-300/60 hover:text-white transition-colors" title={t('menu.logout')}>
            <LogOut className="w-4 h-4" />
          </button>
        ) : (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded hover:bg-white/5 transition-colors">
            <div className="w-7 h-7 rounded-full bg-blue-400/20 border border-blue-400/30 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {profile?.full_name?.charAt(0) ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-medium truncate leading-tight">{profile?.full_name ?? 'Usuario'}</div>
              <div className="text-blue-300/60 text-2xs truncate">{t(`user.${profile?.role ?? 'collaborator'}`)}</div>
            </div>
            <button onClick={signOut} className="text-blue-300/40 hover:text-blue-200 transition-colors flex-shrink-0" title={t('menu.logout')}>
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
      {lockedToast}
    </aside>
  );
}

/* ─── Global Search ─────────────────────────────────────────────────────── */
function GlobalSearch({ onChange }: { onChange: (page: PageKey) => void }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = [
    { label: 'Inducción General DGA', page: 'induction' as PageKey, hint: 'Obligatoria' },
    { label: 'Simulador de Aforo Físico', page: 'simulator' as PageKey, hint: 'Simuladores' },
    { label: 'Simulador SIGA', page: 'simulador-siga' as PageKey, hint: 'Simuladores' },
    { label: 'Simulador: Aplicar un Oficio', page: 'simulador-oficio' as PageKey, hint: 'Simuladores' },
    { label: 'Simulador de Verificación Física', page: 'simulador-verificacion-fisica' as PageKey, hint: 'Simuladores' },
    { label: 'Capacitaciones', page: 'courses' as PageKey, hint: 'Áreas' },
    { label: 'Expedientes', page: 'expedientes' as PageKey, hint: 'Práctica' },
    { label: 'Biblioteca', page: 'library' as PageKey, hint: 'Recursos' },
    { label: 'Evaluaciones', page: 'evaluations' as PageKey, hint: 'Exámenes' },
    { label: 'Certificados', page: 'certificates' as PageKey, hint: 'Diplomas' },
    { label: 'Usuarios', page: 'users' as PageKey, hint: 'Admin' },
    { label: 'Reportes', page: 'reports' as PageKey, hint: 'Estadísticas' },
  ].filter((r) => !query || r.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); setOpen(true); }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => { if (open) setTimeout(() => inputRef.current?.focus(), 50); }, [open]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="hidden sm:flex items-center gap-2 bg-slate-50 dark:bg-slate-800 border border-dga-border dark:border-dga-border-dark rounded px-3 py-1.5 text-sm text-slate-400 hover:border-slate-300 dark:hover:border-slate-600 transition-colors min-w-48"
      >
        <Search className="w-3.5 h-3.5" />
        <span className="flex-1 text-left text-xs">Buscar en el sistema...</span>
        <kbd className="hidden lg:inline text-2xs bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 px-1 py-0.5 rounded font-mono">⌘K</kbd>
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4" onClick={() => setOpen(false)}>
      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-modal w-full max-w-lg border border-dga-border dark:border-dga-border-dark animate-slide-down" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 px-4 py-3 border-b border-dga-border dark:border-dga-border-dark">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            ref={inputRef}
            className="flex-1 text-sm text-slate-800 dark:text-slate-100 bg-transparent outline-none placeholder-slate-400"
            placeholder="Buscar módulos, páginas..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="py-2 max-h-72 overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-4 py-6 text-center text-sm text-slate-400">Sin resultados</div>
          ) : results.map((r) => (
            <button
              key={r.page}
              onClick={() => { onChange(r.page); setOpen(false); setQuery(''); }}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              <span className="flex-1 text-left">{r.label}</span>
              <span className="text-xs text-slate-400 dark:text-slate-500">{r.hint}</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Notification Dropdown ─────────────────────────────────────────────── */
function NotifDropdown({ count, onNavigate }: { count: number; onNavigate: (page: PageKey) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const items = [
    { type: 'info', title: 'Nuevo curso disponible', msg: 'Se publicó "Aforo Técnico Especializado"', time: 'Hace 10 min' },
    { type: 'warning', title: 'Evaluación pendiente', msg: 'Tiene una evaluación por completar en Valoración', time: 'Hace 1 hora' },
    { type: 'success', title: 'Certificado emitido', msg: 'Recibió su certificado de Inducción General', time: 'Ayer' },
  ];

  const icons: Record<string, React.ElementType> = { info: Info, warning: AlertTriangle, success: CheckCircle, error: AlertCircle };
  const cls: Record<string, string> = { info: 'text-blue-500', warning: 'text-amber-500', success: 'text-emerald-500', error: 'text-red-500' };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
      >
        <Bell className="w-[18px] h-[18px]" />
        {count > 0 && (
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full">
            <span className="absolute inset-0 rounded-full bg-red-400 animate-ping-once" />
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-80 card shadow-card-lg z-50 animate-slide-down">
          <div className="card-header">
            <span className="section-title">Notificaciones</span>
            {count > 0 && <span className="badge badge-red">{count} nuevas</span>}
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-64 overflow-y-auto">
            {items.map((n, i) => {
              const Icon = icons[n.type];
              return (
                <div key={i} className="px-4 py-3 flex items-start gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <Icon className={`w-4 h-4 mt-0.5 flex-shrink-0 ${cls[n.type]}`} />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{n.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">{n.msg}</div>
                    <div className="text-2xs text-slate-400 dark:text-slate-500 mt-0.5">{n.time}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="px-4 py-2.5 border-t border-dga-border dark:border-dga-border-dark text-center">
            <button
              onClick={() => { onNavigate('notifications'); setOpen(false); }}
              className="text-xs text-dga-blue dark:text-blue-400 hover:underline font-medium"
            >
              Ver todas las notificaciones
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Topbar ────────────────────────────────────────────────────────────── */
interface TopbarProps {
  onChange: (page: PageKey) => void;
  onMenuClick: () => void;
  notifCount: number;
}

export function Topbar({ onChange, onMenuClick, notifCount }: TopbarProps) {
  const { profile, isDemo } = useAuth();
  const { lang, toggle: toggleLang, t } = useLang();
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef<HTMLDivElement>(null);
  const { signOut } = useAuth();

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="no-print flex-shrink-0 z-10" style={{ background: 'rgba(10,33,66,0.85)', backdropFilter: 'blur(8px)', borderBottom: '1px solid #1b3c6b' }}>
      {isDemo && (
        <div className="flex items-center justify-center gap-2 px-4 py-1" style={{ background: 'rgba(106,165,36,0.15)', borderBottom: '1px solid rgba(106,165,36,0.3)' }}>
          <AlertTriangle className="w-3 h-3 flex-shrink-0" style={{ color: '#7cb518' }} />
          <span className="text-xs font-medium" style={{ color: '#bfe08a' }}>
            {t('demo.banner')}
          </span>
        </div>
      )}
      <div className="px-4 py-2.5 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button onClick={onMenuClick} className="lg:hidden p-1.5 rounded hover:bg-white/10 transition-colors" style={{ color: '#9fb0c2' }}>
            <Menu className="w-5 h-5" />
          </button>
          <button
            onClick={() => window.history.back()}
            title="Volver al paso anterior"
            className="flex items-center gap-1.5 p-1.5 rounded hover:bg-white/10 transition-colors"
            style={{ color: '#9fb0c2' }}
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden md:inline text-xs font-semibold">Atrás</span>
          </button>
          <button
            onClick={() => onChange('dashboard')}
            title="Ir al inicio"
            className="flex items-center gap-1.5 p-1.5 rounded hover:bg-white/10 transition-colors"
            style={{ color: '#9fb0c2' }}
          >
            <Home className="w-4 h-4" />
            <span className="hidden md:inline text-xs font-semibold">Inicio</span>
          </button>
          <div className="hidden sm:flex items-center gap-2">
            <Shield className="w-4 h-4" style={{ color: '#7cb518' }} />
            <span className="text-xs font-semibold hidden md:block" style={{ color: '#8a9fb5' }}>
              {t('topbar.org')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <GlobalSearch onChange={onChange} />

          <button
            onClick={toggleLang}
            className="hidden sm:flex items-center gap-1.5 p-1.5 rounded hover:bg-white/10 transition-colors text-xs font-semibold"
            style={{ color: '#9fb0c2' }}
            title={lang === 'es' ? 'Switch to English' : 'Cambiar a Español'}
          >
            <Languages className="w-4 h-4" />
            <span className="hidden lg:inline">{lang === 'es' ? 'EN' : 'ES'}</span>
          </button>

          <NotifDropdown count={notifCount} onNavigate={onChange} />

          {/* User menu */}
          <div className="relative" ref={userRef}>
            <button
              onClick={() => setUserOpen(!userOpen)}
              className="flex items-center gap-2 pl-2 pr-2 py-1.5 rounded hover:bg-white/10 transition-colors"
            >
              <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                style={{ background: 'linear-gradient(135deg,#6aa524,#456e18)' }}>
                {profile?.full_name?.charAt(0) ?? 'U'}
              </div>
              <div className="hidden md:block text-left">
                <div className="text-xs font-semibold leading-tight text-white">{profile?.full_name?.split(' ')[0] ?? 'Usuario'}</div>
                <div className="text-2xs" style={{ color: '#8a9fb5' }}>{t(`user.${profile?.role ?? 'collaborator'}`)}</div>
              </div>
              <ChevronDown className="w-3 h-3 hidden md:block" style={{ color: '#8a9fb5' }} />
            </button>

            {userOpen && (
              <div className="absolute right-0 top-full mt-1 w-56 card shadow-card-lg z-50 animate-slide-down">
                <div className="px-4 py-3 border-b border-[#dfe7ee]">
                  <div className="text-sm font-semibold text-[#14233f]">{profile?.full_name}</div>
                  <div className="text-xs text-[#5b6b7e]">{profile?.email}</div>
                </div>
                <div className="py-1">
                  {[
                    { labelKey: 'menu.profile', page: 'profile' as PageKey, icon: User },
                    { labelKey: 'menu.settings', page: 'settings' as PageKey, icon: Settings },
                    { labelKey: 'menu.history', page: 'history' as PageKey, icon: History },
                  ].map((item) => (
                    <button
                      key={item.page}
                      onClick={() => { onChange(item.page); setUserOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-2 text-sm text-[#14233f] hover:bg-[#f5f7f9] transition-colors"
                    >
                      <item.icon className="w-4 h-4 text-[#8a98a8]" />
                      {t(item.labelKey)}
                    </button>
                  ))}
                </div>
                <div className="border-t border-[#dfe7ee] py-1">
                  <button
                    onClick={signOut}
                    className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    {t('menu.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

/* ─── Skeleton components ───────────────────────────────────────────────── */
export function SkeletonRow({ cols = 4 }: { cols?: number }) {
  return (
    <tr className="border-b border-slate-100 dark:border-slate-800">
      {Array.from({ length: cols }).map((_, i) => (
        <td key={i} className="px-4 py-3">
          <div className="skeleton h-3.5 rounded" style={{ width: `${60 + Math.random() * 40}%` }} />
        </td>
      ))}
    </tr>
  );
}

export function SkeletonCard() {
  return (
    <div className="card p-5 space-y-3">
      <div className="skeleton h-4 w-3/4 rounded" />
      <div className="skeleton h-3 w-full rounded" />
      <div className="skeleton h-3 w-2/3 rounded" />
      <div className="flex gap-2 pt-1">
        <div className="skeleton h-6 w-16 rounded" />
        <div className="skeleton h-6 w-20 rounded" />
      </div>
    </div>
  );
}

/* ─── Pagination ────────────────────────────────────────────────────────── */
export function Pagination({
  page, total, perPage, onChange,
}: { page: number; total: number; perPage: number; onChange: (p: number) => void }) {
  const pages = Math.ceil(total / perPage);
  if (pages <= 1) return null;
  const start = (page - 1) * perPage + 1;
  const end = Math.min(page * perPage, total);

  const visible: (number | '...')[] = [];
  if (pages <= 7) {
    for (let i = 1; i <= pages; i++) visible.push(i);
  } else {
    visible.push(1);
    if (page > 3) visible.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(pages - 1, page + 1); i++) visible.push(i);
    if (page < pages - 2) visible.push('...');
    visible.push(pages);
  }

  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-dga-border dark:border-dga-border-dark">
      <span className="text-xs text-slate-500 dark:text-slate-400">
        Mostrando {start}–{end} de {total} registros
      </span>
      <div className="flex items-center gap-1">
        <button disabled={page === 1} onClick={() => onChange(page - 1)}
          className="page-btn disabled:opacity-40 disabled:cursor-not-allowed">
          ‹
        </button>
        {visible.map((v, i) =>
          v === '...' ? (
            <span key={`dots-${i}`} className="page-btn text-slate-400 cursor-default">…</span>
          ) : (
            <button key={v} onClick={() => onChange(v as number)}
              className={v === page ? 'page-btn-active' : 'page-btn'}>
              {v}
            </button>
          )
        )}
        <button disabled={page === pages} onClick={() => onChange(page + 1)}
          className="page-btn disabled:opacity-40 disabled:cursor-not-allowed">
          ›
        </button>
      </div>
    </div>
  );
}
