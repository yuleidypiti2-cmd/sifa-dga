import React, { useState, useEffect, Suspense, lazy } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LangProvider } from './components/Layout';
import AuthPage from './pages/AuthPage';
import GuideAvatar from './components/GuideAvatar';
import { Sidebar, Topbar } from './components/Layout';
import type { PageKey } from './components/Layout';
import { supabase } from './lib/supabase';
import { asset } from './lib/media';

// Code-splitting: cada página se descarga solo cuando el usuario navega a ella,
// en vez de ir todas en el bundle inicial (bajó ~750KB del chunk principal).
const Dashboard       = lazy(() => import('./pages/Dashboard'));
const Courses         = lazy(() => import('./pages/Courses'));
const Simulator       = lazy(() => import('./pages/Simulator'));
const Expedientes     = lazy(() => import('./pages/Expedientes'));
const Library         = lazy(() => import('./pages/Library'));
const Evaluations     = lazy(() => import('./pages/Evaluations'));
const Certificates    = lazy(() => import('./pages/Certificates'));
const CalendarPage    = lazy(() => import('./pages/Calendar'));
const Profile         = lazy(() => import('./pages/Profile'));
const SettingsPage    = lazy(() => import('./pages/Settings'));
const Admin           = lazy(() => import('./pages/Admin'));
const Reports         = lazy(() => import('./pages/Reports'));
const News            = lazy(() => import('./pages/News'));
const Notifications   = lazy(() => import('./pages/Notifications'));
const UsersPage       = lazy(() => import('./pages/Users'));
const Roles           = lazy(() => import('./pages/Roles'));
const Logs            = lazy(() => import('./pages/Logs'));
const HistoryPage     = lazy(() => import('./pages/History'));
const Audit           = lazy(() => import('./pages/Audit'));
const SimuladorSIGA   = lazy(() => import('./pages/SimuladorSIGA'));
const SimuladorOficio = lazy(() => import('./pages/SimuladorOficio'));
const SimuladorVerificacionFisica = lazy(() => import('./pages/SimuladorVerificacionFisica'));
const Induction       = lazy(() => import('./pages/Induction'));
const SimuladorAnalisisDocumental = lazy(() => import('./pages/SimuladorAnalisisDocumental'));

function PageLoading() {
  return (
    <div className="flex items-center justify-center py-24">
      <div className="w-8 h-8 rounded-full border-3 border-slate-200 dark:border-slate-700 border-t-dga-blue animate-spin-slow" />
    </div>
  );
}

// Lee la página/param inicial desde el hash de la URL (#page/param), para que
// recargar o volver con el historial del navegador no siempre caiga en 'dashboard'.
function parseHash(): { page: PageKey; param?: string } {
  const hash = window.location.hash.slice(1);
  const [p, param] = hash.split('/');
  return { page: (p as PageKey) || 'dashboard', param: param || undefined };
}

function AppContent() {
  const { user, profile, loading } = useAuth();
  const [page, setPage] = useState<PageKey>(() => parseHash().page);
  const [pageParam, setPageParam] = useState<string | undefined>(() => parseHash().param);
  // Se incrementa en cada navigate(), incluso si page/param repiten el valor anterior —
  // así Courses/Calendar (que no se desmontan al navegar dentro de la misma página)
  // pueden sincronizar su estado interno también cuando el usuario repite la misma
  // acción del sidebar (ej. la misma área dos veces, con un "volver" en medio).
  const [navSeq, setNavSeq] = useState(0);
  const [notifCount, setNotifCount] = useState(3);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const prevUser = React.useRef<typeof user>(null);

  // Show welcome toast when user logs in
  useEffect(() => {
    if (user && !prevUser.current) {
      setWelcomeVisible(true);
      const t = setTimeout(() => setWelcomeVisible(false), 4500);
      return () => clearTimeout(t);
    }
    prevUser.current = user;
  }, [user]);

  useEffect(() => {
    if (!user) return;
    supabase.from('notifications').select('id', { count: 'exact', head: true }).eq('is_read', false)
      .then(({ count }) => { if (count !== null) setNotifCount(count); });
  }, [user]);

  // Integra la navegación interna con el historial del navegador: cada navigate()
  // hace pushState, y aquí escuchamos 'popstate' para que la flecha atrás/adelante
  // del navegador muevan la app entre pantallas en vez de no hacer nada.
  useEffect(() => {
    const onPopState = (e: PopStateEvent) => {
      if (e.state?.page) {
        setPage(e.state.page);
        setPageParam(e.state.param);
        setNavSeq((s) => s + 1);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Deja el estado inicial (derivado del hash, o 'dashboard' por defecto) como
  // primera entrada del historial, para que el primer "atrás" tenga a dónde ir.
  useEffect(() => {
    window.history.replaceState({ page, param: pageParam }, '', `#${page}${pageParam ? '/' + pageParam : ''}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al montar, refleja el estado inicial
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #001740 0%, #003087 100%)' }}>
        <div className="text-center">
          <img src={asset('/sifa-logo-full.png')} alt="SIFA" style={{ width: 220, maxWidth: '70vw', height: 'auto', margin: '0 auto 20px' }} />
          <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-white animate-spin-slow mx-auto mb-4" />
          <p className="text-white/60 text-sm">Cargando sistema DGA...</p>
        </div>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const navigate = (p: PageKey, param?: string) => {
    setPage(p);
    setPageParam(param);
    setNavSeq((s) => s + 1);
    setMobileSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    window.history.pushState({ page: p, param }, '', `#${p}${param ? '/' + param : ''}`);
  };

  const firstName = profile?.full_name?.split(' ')[0] ?? 'Bienvenida';

  return (
    <div className="flex min-h-screen" style={{ position: 'relative', zIndex: 1 }}>
      {/* Welcome toast — estilo SIFA */}
      {welcomeVisible && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-[100] animate-slide-down">
          <div
            className="flex items-center gap-3 px-5 py-3 rounded-xl text-white text-sm font-medium"
            style={{
              background: 'linear-gradient(135deg,#081a33,#0d2a53)',
              border: '1px solid rgba(106,165,36,0.4)',
              boxShadow: '0 18px 40px -10px rgba(0,0,0,0.55), 0 0 0 1px rgba(106,165,36,0.2)'
            }}
          >
            <span className="text-xl">👩‍💼</span>
            <div>
              <div className="font-bold text-white">¡Bienvenida, {firstName}!</div>
              <div className="text-xs font-normal" style={{ color: '#bfe08a' }}>
                {profile?.employee_code ?? ''} · Plataforma SIFA · DGA
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <div className={`no-print fixed lg:relative z-30 lg:z-auto transition-transform duration-200 lg:translate-x-0 ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <Sidebar
          current={page}
          currentParam={pageParam}
          onChange={navigate}
          notifCount={notifCount}
          collapsed={sidebarCollapsed}
          onCollapse={setSidebarCollapsed}
        />
      </div>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Topbar
          onChange={navigate}
          onMenuClick={() => setMobileSidebarOpen(true)}
          notifCount={notifCount}
        />
        <main className="flex-1 overflow-y-auto">
          <Suspense fallback={<PageLoading />}>
          {page === 'dashboard'     && <Dashboard onNavigate={navigate} />}
          {page === 'courses'       && <Courses onNavigate={navigate} initialDeptId={pageParam} navSeq={navSeq} />}
          {page === 'simulator'     && <Simulator />}
          {page === 'expedientes'   && <Expedientes />}
          {page === 'library'       && <Library />}
          {page === 'evaluations'   && <Evaluations initialEvalId={pageParam} navSeq={navSeq} />}
          {page === 'certificates'  && <Certificates />}
          {page === 'calendar'      && <CalendarPage initialDay={pageParam ? Number(pageParam) : undefined} navSeq={navSeq} />}
          {page === 'profile'       && <Profile />}
          {page === 'settings'      && <SettingsPage />}
          {page === 'admin'         && <Admin />}
          {page === 'reports'       && <Reports />}
          {page === 'news'          && <News />}
          {page === 'notifications' && <Notifications />}
          {page === 'users'         && <UsersPage />}
          {page === 'roles'         && <Roles />}
          {page === 'logs'          && <Logs />}
          {page === 'history'       && <HistoryPage />}
          {page === 'audit'         && <Audit />}
          {page === 'simulador-siga' && <SimuladorSIGA onBack={() => navigate('simulator')} />}
          {page === 'simulador-oficio' && <SimuladorOficio onBack={() => navigate('simulator')} />}
          {page === 'simulador-verificacion-fisica' && <SimuladorVerificacionFisica onBack={() => navigate('simulator')} />}
          {page === 'induction' && <Induction onBack={() => navigate('dashboard')} />}
          {page === 'simulador-analisis-documental' && <SimuladorAnalisisDocumental onBack={() => navigate('courses', 'aforo')} />}
          </Suspense>
        </main>
      </div>

      {/* Floating guide avatar */}
      <div className="no-print">
        <GuideAvatar page={page} userName={profile?.full_name} />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LangProvider>
  );
}
