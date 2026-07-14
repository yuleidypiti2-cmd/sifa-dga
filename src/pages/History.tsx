import React, { useState } from 'react';
import { Monitor, BookOpen, Award, ClipboardList, Star } from 'lucide-react';
import { Breadcrumb, Pagination } from '../components/Layout';

const HISTORY = [
  { id: 1,  date: '2026-06-29 16:45', type: 'gamification', action: 'Insignia obtenida',      detail: 'Insignia "As del simulador" desbloqueada — Simulación EXP-ZF-2026-001 (93%)', score: '+150 pts', status: 'issued' },
  { id: 2,  date: '2026-06-29 14:32', type: 'simulator',    action: 'Simulación completada',   detail: 'EXP-ZF-2026-001 – Verificación de sello en salida Zona Franca (Nivel Avanzado)', score: '93%', status: 'passed' },
  { id: 3,  date: '2026-06-28 10:15', type: 'evaluation',   action: 'Evaluación presentada',   detail: 'Evaluación Módulo 6 – Seguridad y Protocolos del Puerto (2° intento)', score: '82%', status: 'passed' },
  { id: 4,  date: '2026-06-27 11:00', type: 'simulator',    action: 'Simulación completada',   detail: 'EXP-AT-2026-001 – Subfacturación en repuestos automotrices (Nivel Intermedio)', score: '78%', status: 'passed' },
  { id: 5,  date: '2026-06-26 09:30', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 7 — Recorrido Virtual del Puerto Caucedo (Simulación interactiva)', score: '', status: 'done' },
  { id: 6,  date: '2026-06-25 15:45', type: 'certificate',  action: 'Certificado emitido',     detail: 'Certificado de Inducción General DGA — Código: DGA-2026-IND-00147', score: '', status: 'issued' },
  { id: 7,  date: '2026-06-25 14:00', type: 'evaluation',   action: 'Evaluación aprobada',     detail: 'Evaluación Final — Inducción General DGA (puntuación de habilitación: 88%)', score: '88%', status: 'passed' },
  { id: 8,  date: '2026-06-24 11:30', type: 'evaluation',   action: 'Evaluación presentada',   detail: 'Evaluación Final — Inducción General DGA (1° intento)', score: '55%', status: 'failed' },
  { id: 9,  date: '2026-06-23 10:00', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 6 — Seguridad y Protocolos del Puerto Caucedo', score: '', status: 'done' },
  { id: 10, date: '2026-06-22 14:00', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 5 — Cultura Institucional y Conducta Profesional DGA', score: '', status: 'done' },
  { id: 11, date: '2026-06-20 09:30', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 4 — Uso de Sistemas y Plataformas (SIGA y Correo Institucional)', score: '', status: 'done' },
  { id: 12, date: '2026-06-18 16:00', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 3 — Normativa y Reglamento Interno DGA (Código de Conducta)', score: '', status: 'done' },
  { id: 13, date: '2026-06-15 10:00', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 2 — Estructura Organizacional DGA / Organigrama Puerto Caucedo', score: '', status: 'done' },
  { id: 14, date: '2026-06-12 09:00', type: 'course',       action: 'Módulo completado',       detail: 'Mod. 1 — Bienvenida Institucional (Misión, Visión y Valores DGA)', score: '', status: 'done' },
  { id: 15, date: '2026-06-10 08:15', type: 'course',       action: 'Inscripción en curso',    detail: 'Inducción General DGA (Parte A) — 7 módulos obligatorios', score: '', status: 'done' },
  { id: 16, date: '2026-06-01 07:55', type: 'gamification', action: 'Insignia obtenida',      detail: 'Insignia "Primer acceso" desbloqueada — Primer inicio de sesión en la plataforma', score: '+50 pts', status: 'issued' },
];

const typeConfig: Record<string, { icon: React.ElementType; color: string }> = {
  simulator:    { icon: Monitor,       color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400' },
  evaluation:   { icon: ClipboardList, color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' },
  course:       { icon: BookOpen,      color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400' },
  certificate:  { icon: Award,         color: 'bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400' },
  gamification: { icon: Star,          color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' },
};

const statusBadge: Record<string, string> = {
  passed: 'badge-green', failed: 'badge-red', done: 'badge-blue',
  issued: 'badge-yellow', started: 'badge-gray',
};
const statusLabel: Record<string, string> = {
  passed: 'Aprobado', failed: 'No aprobado', done: 'Completado',
  issued: 'Emitido', started: 'Iniciado',
};

export default function HistoryPage() {
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 6;

  const filtered = HISTORY.filter((h) => !typeFilter || h.type === typeFilter);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Sistema' }, { label: 'Historial' }]} />
          <h1 className="page-title mt-1">Mi Historial de Actividad</h1>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="card p-3 flex flex-wrap items-center gap-2">
          {[
            { val: '', label: 'Todo' },
            { val: 'simulator', label: 'Simulaciones' },
            { val: 'evaluation', label: 'Evaluaciones' },
            { val: 'course', label: 'Cursos' },
            { val: 'certificate', label: 'Certificados' },
            { val: 'gamification', label: 'Logros' },
          ].map((f) => (
            <button key={f.val} onClick={() => { setTypeFilter(f.val); setPage(1); }}
              className={`btn btn-sm ${typeFilter === f.val ? 'btn-primary' : 'btn-secondary'}`}>
              {f.label}
            </button>
          ))}
        </div>

        <div className="card-section">
          <table className="tbl">
            <thead>
              <tr className="tbl-head">
                <th className="tbl-th">Tipo</th>
                <th className="tbl-th">Actividad</th>
                <th className="tbl-th hidden md:table-cell">Detalle</th>
                <th className="tbl-th hidden sm:table-cell">Resultado</th>
                <th className="tbl-th">Estado</th>
                <th className="tbl-th hidden lg:table-cell">Fecha</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((h) => {
                const { icon: Icon, color } = typeConfig[h.type] ?? typeConfig.course;
                return (
                  <tr key={h.id} className="tbl-row">
                    <td className="tbl-td">
                      <div className={`w-7 h-7 rounded flex items-center justify-center ${color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                    </td>
                    <td className="tbl-td font-medium text-slate-700 dark:text-slate-200">{h.action}</td>
                    <td className="tbl-td hidden md:table-cell text-xs text-slate-500 dark:text-slate-400 max-w-xs">
                      <div className="truncate">{h.detail}</div>
                    </td>
                    <td className="tbl-td hidden sm:table-cell text-sm font-semibold text-dga-blue dark:text-blue-400">{h.score || '—'}</td>
                    <td className="tbl-td">
                      <span className={`badge ${statusBadge[h.status] ?? 'badge-gray'}`}>{statusLabel[h.status] ?? h.status}</span>
                    </td>
                    <td className="tbl-td hidden lg:table-cell text-xs text-slate-400 dark:text-slate-500 font-mono">{h.date}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} perPage={perPage} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}
