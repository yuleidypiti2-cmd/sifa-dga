import { useState } from 'react';
import { Settings, Shield, Globe, Bell, Database, CheckCircle, Languages } from 'lucide-react';
import { useLang } from '../components/Layout';
import { Breadcrumb } from '../components/Layout';
import { usePersistedState } from '../lib/usePersistedState';

/* Vista previa en vivo — le da un efecto visible real a los selects de
   formato de fecha / zona horaria (antes eran decorativos, sin impacto). */
function formatPreview(dateFormat: string, timeZone: string): string {
  const offsetHours = timeZone.includes('UTC-5') ? -5 : -4;
  const now = new Date();
  const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
  const adjusted = new Date(utcMs + offsetHours * 3600000);
  const dd = String(adjusted.getDate()).padStart(2, '0');
  const mm = String(adjusted.getMonth() + 1).padStart(2, '0');
  const yyyy = adjusted.getFullYear();
  const hh = String(adjusted.getHours()).padStart(2, '0');
  const min = String(adjusted.getMinutes()).padStart(2, '0');
  const datePart =
    dateFormat === 'MM/DD/YYYY' ? `${mm}/${dd}/${yyyy}` :
    dateFormat === 'YYYY-MM-DD' ? `${yyyy}-${mm}-${dd}` :
    `${dd}/${mm}/${yyyy}`;
  return `${datePart} — ${hh}:${min} (${timeZone})`;
}

export default function SettingsPage() {
  const { lang, toggle: toggleLang } = useLang();
  const [emailNotif, setEmailNotif] = usePersistedState('dga-notif-email', true);
  const [evalReminder, setEvalReminder] = usePersistedState('dga-notif-eval', true);
  const [sysUpdates, setSysUpdates] = usePersistedState('dga-notif-sys', false);
  const [twoFactor, setTwoFactor] = usePersistedState('dga-2fa', false);
  const [saved, setSaved] = useState(false);
  const [dateFormat, setDateFormat] = usePersistedState('dga-date-format', 'DD/MM/AAAA');
  const [timeZone, setTimeZone] = usePersistedState('dga-timezone', 'AST (UTC-4)');
  const [sessionDays, setSessionDays] = usePersistedState('dga-session-days', '7');

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: lang === 'es' ? 'Configuración' : 'Settings' }]} />
          <h1 className="page-title mt-1">{lang === 'es' ? 'Configuración del Sistema' : 'System Settings'}</h1>
        </div>
      </div>

      <div className="p-5 max-w-2xl space-y-4">

        {/* Language & Region */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-dga-border dark:border-dga-border-dark bg-slate-50 dark:bg-slate-800/50">
            <Globe className="w-4 h-4 text-dga-blue dark:text-blue-400" />
            <div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'es' ? 'Idioma y Región' : 'Language & Region'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es' ? 'Plataforma bilingüe — Español / Inglés' : 'Bilingual platform — Spanish / English'}
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="px-5 py-4 flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                  {lang === 'es' ? 'Idioma de la interfaz' : 'Interface language'}
                </label>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  {lang === 'es' ? 'Activo: Español (RD)' : 'Active: English (US)'}
                </div>
              </div>
              <button
                onClick={toggleLang}
                className="flex items-center gap-2 px-4 py-2 rounded-lg border-2 border-dga-blue text-dga-blue dark:text-blue-400 dark:border-blue-500 text-sm font-semibold hover:bg-dga-blue hover:text-white dark:hover:bg-blue-600 dark:hover:text-white transition-colors"
              >
                <Languages className="w-4 h-4" />
                {lang === 'es' ? 'Cambiar a English' : 'Switch to Español'}
              </button>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <label className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'es' ? 'Formato de fecha' : 'Date format'}
              </label>
              <select
                value={dateFormat}
                onChange={(e) => setDateFormat(e.target.value)}
                className="text-sm border border-dga-border dark:border-dga-border-dark rounded px-2 py-1 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700"
              >
                <option>DD/MM/AAAA</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <label className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'es' ? 'Zona horaria' : 'Time zone'}
              </label>
              <select
                value={timeZone}
                onChange={(e) => setTimeZone(e.target.value)}
                className="text-sm border border-dga-border dark:border-dga-border-dark rounded px-2 py-1 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700"
              >
                <option>AST (UTC-4)</option>
                <option>EST (UTC-5)</option>
              </select>
            </div>
            <div className="px-5 py-3 flex items-center justify-between bg-slate-50 dark:bg-slate-800/30">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es' ? 'Vista previa' : 'Preview'}
              </span>
              <span className="text-xs font-mono font-semibold text-dga-blue dark:text-blue-400">
                {formatPreview(dateFormat, timeZone)}
              </span>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-dga-border dark:border-dga-border-dark bg-slate-50 dark:bg-slate-800/50">
            <Settings className="w-4 h-4 text-dga-blue dark:text-blue-400" />
            <div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'es' ? 'Apariencia' : 'Appearance'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es' ? 'Tema de la plataforma' : 'Platform theme'}
              </div>
            </div>
          </div>
          <div className="px-5 py-4 flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {lang === 'es' ? 'Modo oscuro' : 'Dark mode'}
              </label>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {lang === 'es' ? 'Siempre activo — tema único de la plataforma' : 'Always on — the platform\'s single theme'}
              </div>
            </div>
            <span className="badge badge-green">{lang === 'es' ? 'Activo' : 'Active'}</span>
          </div>
        </div>

        {/* Notifications */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-dga-border dark:border-dga-border-dark bg-slate-50 dark:bg-slate-800/50">
            <Bell className="w-4 h-4 text-dga-blue dark:text-blue-400" />
            <div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'es' ? 'Notificaciones del Sistema' : 'System Notifications'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es' ? 'Configurar alertas y recordatorios' : 'Configure alerts and reminders'}
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {[
              { label: lang === 'es' ? 'Notificaciones por correo' : 'Email notifications', value: emailNotif, onChange: setEmailNotif },
              { label: lang === 'es' ? 'Recordatorios de evaluación' : 'Evaluation reminders', value: evalReminder, onChange: setEvalReminder },
              { label: lang === 'es' ? 'Actualizaciones del sistema' : 'System updates', value: sysUpdates, onChange: setSysUpdates },
            ].map((item) => (
              <div key={item.label} className="px-5 py-3 flex items-center justify-between">
                <label className="text-sm text-slate-600 dark:text-slate-300">{item.label}</label>
                <Toggle value={item.value} onChange={() => item.onChange(!item.value)} />
              </div>
            ))}
          </div>
        </div>

        {/* Security */}
        <div className="card overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-dga-border dark:border-dga-border-dark bg-slate-50 dark:bg-slate-800/50">
            <Shield className="w-4 h-4 text-dga-blue dark:text-blue-400" />
            <div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {lang === 'es' ? 'Seguridad' : 'Security'}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'es' ? 'Configuración de seguridad de acceso' : 'Access security settings'}
              </div>
            </div>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            <div className="px-5 py-3 flex items-center justify-between">
              <label className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'es' ? 'Autenticación de dos factores' : 'Two-factor authentication'}
              </label>
              <Toggle value={twoFactor} onChange={() => setTwoFactor(!twoFactor)} />
            </div>
            <div className="px-5 py-3 flex items-center justify-between">
              <label className="text-sm text-slate-600 dark:text-slate-300">
                {lang === 'es' ? 'Sesión activa (días)' : 'Active session (days)'}
              </label>
              <input
                className="text-sm border border-dga-border dark:border-dga-border-dark rounded px-2 py-1 w-20 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-700"
                type="number"
                min={1}
                max={90}
                value={sessionDays}
                onChange={(e) => setSessionDays(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* System info */}
        <div className="card p-5">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-4 h-4 text-dga-blue dark:text-blue-400" />
            <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              {lang === 'es' ? 'Información del Sistema' : 'System Information'}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: lang === 'es' ? 'Versión' : 'Version', value: '1.0.0' },
              { label: lang === 'es' ? 'Entorno' : 'Environment', value: lang === 'es' ? 'Producción' : 'Production' },
              { label: lang === 'es' ? 'Base de datos' : 'Database', value: 'Supabase PostgreSQL' },
              { label: lang === 'es' ? 'Última actualización' : 'Last update', value: new Date().toLocaleDateString(lang === 'es' ? 'es-DO' : 'en-US') },
            ].map((f) => (
              <div key={f.label}>
                <div className="text-xs text-slate-500 dark:text-slate-400">{f.label}</div>
                <div className="text-sm font-medium text-slate-700 dark:text-slate-200">{f.value}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center justify-end gap-3">
          {saved && (
            <span className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle className="w-4 h-4" />
              {lang === 'es' ? 'Configuración guardada' : 'Settings saved'}
            </span>
          )}
          <button onClick={handleSave} className="btn btn-primary">
            {lang === 'es' ? 'Guardar cambios' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${value ? 'bg-dga-blue dark:bg-blue-600' : 'bg-slate-200 dark:bg-slate-600'}`}
    >
      <span className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${value ? 'translate-x-4' : 'translate-x-0.5'}`} />
    </button>
  );
}
