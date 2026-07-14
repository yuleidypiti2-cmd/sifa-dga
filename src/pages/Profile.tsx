import React, { useState } from 'react';
import { User, Shield, Bell, Save, Camera, Briefcase, MapPin, Calendar, Users, Zap, CheckCircle, Clock, Building2, Star } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { GamificationPanel } from '../components/Gamification';
import { useToast } from '../components/Toast';
import { usePersistedState } from '../lib/usePersistedState';

const AREAS_DGA = [
  'Aforo',
  'Aforo Técnico',
  'Servicio al Contribuyente',
  'Despacho',
  'Exportación',
  'Zonas Francas',
  'Fiscalización',
  'Valoración',
  'Tecnología y Sistemas',
  'Recursos Humanos',
  'Administración',
  'Jurídica',
];

export default function Profile() {
  const { profile, refreshProfile, isDemo, demoAdminMode, setDemoAdminMode } = useAuth();
  const [tab, setTab] = useState<'profile' | 'security' | 'notifications' | 'gamification'>('profile');

  const isContributor = profile?.role === 'contributor';
  const demoName = profile?.full_name ?? (isContributor ? 'Importadora del Caribe S.A.' : 'María González');
  const demoEmployeeCode = profile?.employee_code ?? (isContributor ? '1-32-12345-6' : 'DGA-2026-0042');
  /* In demo, the collaborator has induction completed so they are "Habilitado" */
  const inductionCompleted = isDemo ? true : false;

  const [fullName, setFullName] = useState(demoName);
  const [position, setPosition] = useState(isDemo ? 'Inspector de Aforo' : (profile?.position ?? ''));
  const [phone, setPhone] = useState(isDemo ? '809-555-3217' : (profile?.phone ?? ''));
  const [area, setArea] = useState(isDemo ? 'Aforo' : (profile?.area ?? ''));
  const [supervisor, setSupervisor] = useState(isDemo ? 'Lic. Roberto Castillo Peña' : (profile?.supervisor ?? ''));
  const [joinDate, setJoinDate] = useState(isDemo ? '2025-03-15' : (profile?.join_date ?? ''));
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notifPrefs, setNotifPrefs] = usePersistedState<Record<string, boolean>>('dga-profile-notif-prefs', {
    cursos: true, evaluaciones: true, certificados: true, comunicados: true, simulador: true,
  });

  const handleSave = async () => {
    if (isDemo) {
      setSaving(true);
      await new Promise((r) => setTimeout(r, 600));
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      return;
    }
    if (!profile) return;
    setSaving(true);
    await supabase.from('user_profiles').update({
      full_name: fullName,
      position,
      phone,
      area,
      supervisor,
      join_date: joinDate || null,
      updated_at: new Date().toISOString(),
    }).eq('id', profile.id);
    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const roleLabel: Record<string, string> = {
    admin: 'Administrador',
    instructor: 'Instructor',
    collaborator: 'Colaborador DGA',
    contributor: 'Contribuyente',
  };

  const initials = fullName
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  const { showToast, toast } = useToast();

  return (
    <div className="p-6 max-w-3xl">
      {toast}
      <div className="mb-5">
        <h2 className="page-title">{isContributor ? 'Perfil del Contribuyente' : 'Perfil de Colaborador'}</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {isContributor ? 'Información de la empresa y acceso al Portal del Contribuyente' : 'Información personal, área asignada y estado de habilitación'}
        </p>
      </div>

      {/* Habilitación status card (collaborators only) */}
      {!isContributor && (
        <div className={`rounded-xl border-2 p-4 mb-5 flex items-start gap-3 ${
          inductionCompleted
            ? 'border-emerald-300 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-900/10'
            : 'border-amber-300 dark:border-amber-600/50 bg-amber-50 dark:bg-amber-900/10'
        }`}>
          {inductionCompleted
            ? <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 mt-0.5 flex-shrink-0" />
            : <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          }
          <div>
            <div className={`text-sm font-bold mb-0.5 ${inductionCompleted ? 'text-emerald-800 dark:text-emerald-300' : 'text-amber-800 dark:text-amber-300'}`}>
              Estado de Habilitación: {inductionCompleted ? 'Habilitado' : 'Pendiente de habilitación'}
            </div>
            <div className={`text-xs ${inductionCompleted ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}`}>
              {inductionCompleted
                ? 'Ha completado el Módulo de Inducción General DGA. Su supervisor puede autorizarlo para iniciar funciones oficialmente. El certificado de inducción está disponible en la sección de Certificados.'
                : 'Debe completar y aprobar el Módulo de Inducción General DGA (mínimo 80%) para ser habilitado. Este requisito es obligatorio antes de iniciar funciones.'
              }
            </div>
            {inductionCompleted && (
              <div className="mt-2 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                <CheckCircle className="w-3.5 h-3.5" />
                Certificado: DGA-2026-IND-00147 · Emitido el 10 de junio de 2026
              </div>
            )}
          </div>
        </div>
      )}

      {/* Contributor RNC info */}
      {isContributor && (
        <div className="rounded-xl border border-blue-200 dark:border-blue-700/40 bg-blue-50 dark:bg-blue-900/10 p-4 mb-5 flex items-start gap-3">
          <Building2 className="w-5 h-5 text-dga-blue dark:text-blue-400 mt-0.5 flex-shrink-0" />
          <div>
            <div className="text-sm font-bold text-dga-blue dark:text-blue-300 mb-0.5">Portal del Contribuyente — Acceso Activo</div>
            <div className="text-xs text-blue-700 dark:text-blue-400">
              RNC: {demoEmployeeCode} · Acceso a módulos de orientación sobre procedimientos aduaneros, documentación y normativa DGA.
            </div>
          </div>
        </div>
      )}


      {/* Profile header card */}
      <div className="card p-5 mb-5 flex items-center gap-4">
        <div className="relative flex-shrink-0">
          <div className="w-16 h-16 rounded-full bg-dga-blue flex items-center justify-center text-white text-xl font-bold select-none">
            {initials || <User className="w-7 h-7" />}
          </div>
          <button
            onClick={() => showToast('Cambio de foto no disponible en este demo')}
            className="absolute -bottom-1 -right-1 w-6 h-6 bg-white dark:bg-slate-700 border border-dga-border dark:border-slate-600 rounded-full flex items-center justify-center hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors shadow-sm"
          >
            <Camera className="w-3 h-3 text-slate-500 dark:text-slate-400" />
          </button>
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-slate-800 dark:text-slate-100 truncate">{fullName}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 truncate">{isDemo ? profile?.email : (profile?.email ?? '')}</div>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="badge badge-blue capitalize">{roleLabel[profile?.role ?? 'collaborator']}</span>
            <span className="badge badge-green">Activo</span>
            {isDemo && area && <span className="badge badge-gray">{area}</span>}
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <div className="text-xs text-slate-400 dark:text-slate-500 mb-0.5">{isContributor ? 'RNC de la empresa' : 'Código de empleado'}</div>
          <div className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-200">{demoEmployeeCode}</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-dga-border dark:border-dga-border-dark mb-4">
        <div className="flex">
          {([
            { key: 'profile', label: 'Datos Personales', icon: User },
            { key: 'security', label: 'Seguridad', icon: Shield },
            { key: 'notifications', label: 'Notificaciones', icon: Bell },
            { key: 'gamification', label: 'Logros y Puntos', icon: Star },
          ] as { key: typeof tab; label: string; icon: React.ElementType }[]).map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)} className={tab === t.key ? 'tab-active' : 'tab'}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card p-5">
        {/* ── Datos Personales ── */}
        {tab === 'profile' && (
          <div className="space-y-5 max-w-md">
            {/* Personal info section */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <User className="w-4 h-4 text-dga-blue" />
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Información Personal</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="form-label">Nombre Completo</label>
                  <input
                    className="form-input"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nombre y apellidos"
                  />
                </div>
                <div>
                  <label className="form-label">Correo Electrónico</label>
                  <input
                    className="form-input bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed"
                    value={isDemo ? (profile?.email ?? '') : (profile?.email ?? '')}
                    disabled
                  />
                </div>
                <div>
                  <label className="form-label">Teléfono</label>
                  <input
                    className="form-input"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Ej. 809-555-0000"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-700 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <Briefcase className="w-4 h-4 text-dga-blue" />
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Información Institucional</h3>
              </div>
              <div className="space-y-3">
                <div>
                  <label className="form-label">Código de Empleado</label>
                  <input
                    className="form-input bg-slate-50 dark:bg-slate-800/50 cursor-not-allowed font-mono"
                    value={demoEmployeeCode}
                    disabled
                  />
                </div>
                <div>
                  <label className="form-label">Cargo / Posición</label>
                  <input
                    className="form-input"
                    value={position}
                    onChange={(e) => setPosition(e.target.value)}
                    placeholder="Ej. Inspector de Aforo"
                  />
                </div>
                <div>
                  <label className="form-label">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> Área Asignada</span>
                  </label>
                  <select
                    className="form-select w-full"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                  >
                    <option value="">Seleccionar área...</option>
                    {AREAS_DGA.map((a) => (
                      <option key={a} value={a}>{a}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">
                    <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> Supervisor Inmediato</span>
                  </label>
                  <input
                    className="form-input"
                    value={supervisor}
                    onChange={(e) => setSupervisor(e.target.value)}
                    placeholder="Nombre del supervisor"
                  />
                </div>
                <div>
                  <label className="form-label">
                    <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Fecha de Ingreso</span>
                  </label>
                  <input
                    className="form-input"
                    type="date"
                    value={joinDate}
                    onChange={(e) => setJoinDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Read-only role info */}
            <div className="border-t border-slate-100 dark:border-slate-700 pt-5">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-dga-blue" />
                <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Rol en la Plataforma</h3>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Rol', value: roleLabel[profile?.role ?? 'collaborator'] },
                  { label: 'Estado', value: 'Activo' },
                  { label: 'Miembro desde', value: isDemo ? '15 de marzo de 2025' : (profile?.created_at ? new Date(profile.created_at).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' }) : '—') },
                ].map((f) => (
                  <div key={f.label} className="flex gap-4 text-sm border-b border-slate-100 dark:border-slate-700 pb-2">
                    <span className="text-slate-500 dark:text-slate-400 w-32 flex-shrink-0">{f.label}</span>
                    <span className="font-medium text-slate-700 dark:text-slate-200">{f.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Guardando...' : saved ? '¡Guardado!' : 'Guardar cambios'}
            </button>
          </div>
        )}

        {/* ── Seguridad ── */}
        {tab === 'security' && (
          <div className="space-y-4 max-w-md">
            {isDemo && (
              <div className="rounded-lg bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30 p-3 text-xs text-amber-700 dark:text-amber-400">
                En modo demo, los cambios de contraseña no se procesan.
              </div>
            )}
            <div>
              <label className="form-label">Contraseña actual</label>
              <input className="form-input" type="password" placeholder="••••••••" disabled={isDemo} />
            </div>
            <div>
              <label className="form-label">Nueva contraseña</label>
              <input className="form-input" type="password" placeholder="••••••••" disabled={isDemo} />
            </div>
            <div>
              <label className="form-label">Confirmar nueva contraseña</label>
              <input className="form-input" type="password" placeholder="••••••••" disabled={isDemo} />
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.
            </div>
            <button className="btn-primary flex items-center gap-2" disabled={isDemo}>
              <Shield className="w-4 h-4" /> Actualizar contraseña
            </button>

            {/* Demo admin toggle */}
            {isDemo && (
              <div className="border-t border-slate-100 dark:border-slate-700 pt-5">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">Opciones de Demostración</h3>
                </div>
                <div className="rounded-xl border-2 border-amber-200 dark:border-amber-700/40 bg-amber-50 dark:bg-amber-900/10 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">
                        Activar modo Administrador
                      </div>
                      <div className="text-xs text-amber-700 dark:text-amber-400 leading-relaxed">
                        Muestra las secciones de Panel Admin, Reportes, Usuarios y Auditoría en el menú lateral. Solo disponible en modo demo para presentaciones.
                      </div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer flex-shrink-0 mt-0.5">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={demoAdminMode}
                        onChange={(e) => setDemoAdminMode(e.target.checked)}
                      />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-600 rounded-full peer peer-checked:bg-amber-500 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5" />
                    </label>
                  </div>
                  {demoAdminMode && (
                    <div className="mt-3 flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                      <Shield className="w-3.5 h-3.5" />
                      Modo Administrador activado — revisa el menú lateral
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Notificaciones ── */}
        {tab === 'notifications' && (
          <div className="space-y-4 max-w-md">
            {[
              { key: 'cursos', label: 'Nuevos cursos asignados', desc: 'Notificar cuando se asigne un nuevo curso de capacitación' },
              { key: 'evaluaciones', label: 'Recordatorio de evaluaciones', desc: 'Recordatorio 24h antes de una evaluación programada' },
              { key: 'certificados', label: 'Certificados emitidos', desc: 'Notificar al emitir un nuevo certificado de completación' },
              { key: 'comunicados', label: 'Comunicados institucionales', desc: 'Recibir comunicados oficiales de la Dirección General' },
              { key: 'simulador', label: 'Alertas del simulador', desc: 'Notificaciones de resultados en el módulo de simulación' },
            ].map((n) => (
              <div key={n.key} className="flex items-center justify-between py-3 border-b border-slate-100 dark:border-slate-700 last:border-0">
                <div>
                  <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{n.label}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">{n.desc}</div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer ml-4 flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={notifPrefs[n.key] ?? true}
                    onChange={(e) => setNotifPrefs({ ...notifPrefs, [n.key]: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-9 h-5 bg-slate-200 dark:bg-slate-600 rounded-full peer peer-checked:bg-dga-blue transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-4" />
                </label>
              </div>
            ))}
          </div>
        )}

        {/* ── Logros y Puntos ── */}
        {tab === 'gamification' && <GamificationPanel />}
      </div>
    </div>
  );
}
