import { useState } from 'react';
import { RefreshCw, Download } from 'lucide-react';
import { Breadcrumb, Pagination } from '../components/Layout';
import { useToast } from '../components/Toast';

const LOGS = [
  { id: 1, ts: '2026-06-29 14:32:11', level: 'INFO', user: 'mgonzalez@aduanas.gob.do', action: 'LOGIN', resource: 'auth', detail: 'Inicio de sesión exitoso desde 192.168.1.45', ip: '192.168.1.45' },
  { id: 2, ts: '2026-06-29 14:35:22', level: 'INFO', user: 'crodriguez@aduanas.gob.do', action: 'VIEW', resource: 'simulator_cases', detail: 'Acceso al simulador – caso SIM-2024-001', ip: '192.168.1.52' },
  { id: 3, ts: '2026-06-29 14:38:05', level: 'INFO', user: 'amartinez@aduanas.gob.do', action: 'UPDATE', resource: 'course_enrollments', detail: 'Actualización de progreso en "Inducción General DGA"', ip: '192.168.1.63' },
  { id: 4, ts: '2026-06-29 14:42:17', level: 'WARN', user: 'pjimenez@aduanas.gob.do', action: 'FAILED_LOGIN', resource: 'auth', detail: 'Intento de inicio de sesión fallido (contraseña incorrecta)', ip: '192.168.1.71' },
  { id: 5, ts: '2026-06-29 14:43:01', level: 'INFO', user: 'pjimenez@aduanas.gob.do', action: 'LOGIN', resource: 'auth', detail: 'Inicio de sesión exitoso (segundo intento)', ip: '192.168.1.71' },
  { id: 6, ts: '2026-06-29 14:50:33', level: 'INFO', user: 'mgonzalez@aduanas.gob.do', action: 'CREATE', resource: 'courses', detail: 'Nuevo curso creado: "Procedimiento de Aforo Documental"', ip: '192.168.1.45' },
  { id: 7, ts: '2026-06-29 14:55:10', level: 'INFO', user: 'crodriguez@aduanas.gob.do', action: 'CREATE', resource: 'evaluations', detail: 'Nueva evaluación creada para curso Aforo', ip: '192.168.1.52' },
  { id: 8, ts: '2026-06-29 15:00:44', level: 'ERROR', user: 'system', action: 'QUERY_TIMEOUT', resource: 'reports', detail: 'Tiempo de espera excedido en generación de reporte de estadísticas', ip: 'localhost' },
  { id: 9, ts: '2026-06-29 15:05:22', level: 'INFO', user: 'lsantos@aduanas.gob.do', action: 'DOWNLOAD', resource: 'certificates', detail: 'Descarga de certificado código DGA-7F3A9C12', ip: '192.168.1.88' },
  { id: 10, ts: '2026-06-29 15:12:08', level: 'INFO', user: 'rperalta@aduanas.gob.do', action: 'UPDATE', resource: 'library_items', detail: 'Documento actualizado: Arancel Aduanero Nacional v2026', ip: '192.168.1.90' },
];

const levelCls: Record<string, string> = {
  INFO: 'badge-blue', WARN: 'badge-yellow', ERROR: 'badge-red', DEBUG: 'badge-gray',
};

export default function Logs() {
  const [levelFilter, setLevelFilter] = useState('');
  const [page, setPage] = useState(1);
  const { showToast, toast } = useToast();
  const perPage = 8;

  const filtered = LOGS.filter((l) => !levelFilter || l.level === levelFilter);
  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Sistema' }, { label: 'Logs del Sistema' }]} />
          <h1 className="page-title mt-1">Logs del Sistema</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => showToast('Logs actualizados')} className="btn btn-ghost btn-sm gap-1.5"><RefreshCw className="w-3.5 h-3.5" /> Actualizar</button>
          <button onClick={() => showToast('Exportación de logs (demo)')} className="btn btn-ghost btn-sm gap-1.5"><Download className="w-3.5 h-3.5" /> Exportar</button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="card p-3 flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Nivel:</span>
          {['', 'INFO', 'WARN', 'ERROR'].map((l) => (
            <button
              key={l}
              onClick={() => { setLevelFilter(l); setPage(1); }}
              className={`btn btn-sm ${levelFilter === l ? 'btn-primary' : 'btn-secondary'}`}
            >
              {l || 'Todos'}
            </button>
          ))}
        </div>

        <div className="card-section">
          <table className="tbl">
            <thead>
              <tr className="tbl-head">
                <th className="tbl-th">Timestamp</th>
                <th className="tbl-th">Nivel</th>
                <th className="tbl-th hidden md:table-cell">Usuario</th>
                <th className="tbl-th hidden sm:table-cell">Acción</th>
                <th className="tbl-th">Detalle</th>
                <th className="tbl-th hidden lg:table-cell">IP</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((log) => (
                <tr key={log.id} className={`tbl-row ${log.level === 'ERROR' ? 'bg-red-50/50 dark:bg-red-900/10' : log.level === 'WARN' ? 'bg-amber-50/50 dark:bg-amber-900/10' : ''}`}>
                  <td className="tbl-td font-mono text-2xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{log.ts}</td>
                  <td className="tbl-td"><span className={`badge ${levelCls[log.level] ?? 'badge-gray'}`}>{log.level}</span></td>
                  <td className="tbl-td hidden md:table-cell text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">{log.user}</td>
                  <td className="tbl-td hidden sm:table-cell"><span className="badge badge-gray font-mono text-2xs">{log.action}</span></td>
                  <td className="tbl-td text-xs text-slate-700 dark:text-slate-200">{log.detail}</td>
                  <td className="tbl-td hidden lg:table-cell font-mono text-2xs text-slate-400 dark:text-slate-500">{log.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} total={filtered.length} perPage={perPage} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}
