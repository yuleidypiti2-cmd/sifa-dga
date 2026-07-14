import { useState } from 'react';
import { FileText, Download } from 'lucide-react';
import { Breadcrumb, Pagination } from '../components/Layout';
import { useToast } from '../components/Toast';

const AUDIT = [
  { id: 1, ts: '2026-06-29 14:32', user: 'mgonzalez@aduanas.gob.do', role: 'admin', entity: 'courses', action: 'CREATE', before: null, after: '{"title": "Aforo Técnico"}', ip: '192.168.1.45' },
  { id: 2, ts: '2026-06-29 14:50', user: 'mgonzalez@aduanas.gob.do', role: 'admin', entity: 'user_profiles', action: 'UPDATE', before: '{"is_active": true}', after: '{"is_active": false}', ip: '192.168.1.45' },
  { id: 3, ts: '2026-06-29 15:10', user: 'crodriguez@aduanas.gob.do', role: 'instructor', entity: 'evaluations', action: 'CREATE', before: null, after: '{"title": "Evaluación Aforo"}', ip: '192.168.1.52' },
  { id: 4, ts: '2026-06-28 09:15', user: 'mgonzalez@aduanas.gob.do', role: 'admin', entity: 'library_items', action: 'DELETE', before: '{"title": "Documento Obsoleto"}', after: null, ip: '192.168.1.45' },
  { id: 5, ts: '2026-06-27 11:30', user: 'rperalta@aduanas.gob.do', role: 'instructor', entity: 'courses', action: 'UPDATE', before: '{"status": "draft"}', after: '{"status": "published"}', ip: '192.168.1.90' },
  { id: 6, ts: '2026-06-26 14:00', user: 'system', role: 'system', entity: 'certificates', action: 'CREATE', before: null, after: '{"code": "DGA-7F3A9C12"}', ip: 'localhost' },
];

const actionBadge: Record<string, string> = {
  CREATE: 'badge-green', UPDATE: 'badge-yellow', DELETE: 'badge-red',
};

export default function Audit() {
  const [page, setPage] = useState(1);
  const { showToast, toast } = useToast();
  const perPage = 6;
  const paged = AUDIT.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Sistema' }, { label: 'Auditoría' }]} />
          <h1 className="page-title mt-1">Registro de Auditoría</h1>
        </div>
        <button onClick={() => showToast('Exportación del registro de auditoría (demo)')} className="btn btn-ghost btn-sm gap-1.5">
          <Download className="w-3.5 h-3.5" /> Exportar
        </button>
      </div>

      <div className="p-5 space-y-4">
        <div className="alert alert-info">
          <FileText className="w-4 h-4 flex-shrink-0" />
          <span>El registro de auditoría almacena todos los cambios realizados a entidades críticas del sistema.</span>
        </div>

        <div className="card-section">
          <table className="tbl">
            <thead>
              <tr className="tbl-head">
                <th className="tbl-th">Timestamp</th>
                <th className="tbl-th hidden md:table-cell">Usuario</th>
                <th className="tbl-th">Entidad</th>
                <th className="tbl-th">Acción</th>
                <th className="tbl-th hidden lg:table-cell">Antes</th>
                <th className="tbl-th hidden lg:table-cell">Después</th>
                <th className="tbl-th hidden sm:table-cell">IP</th>
              </tr>
            </thead>
            <tbody>
              {paged.map((a) => (
                <tr key={a.id} className="tbl-row">
                  <td className="tbl-td font-mono text-2xs text-slate-500 dark:text-slate-400">{a.ts}</td>
                  <td className="tbl-td hidden md:table-cell text-xs text-slate-600 dark:text-slate-300">{a.user}</td>
                  <td className="tbl-td"><span className="badge badge-gray font-mono text-2xs">{a.entity}</span></td>
                  <td className="tbl-td"><span className={`badge ${actionBadge[a.action] ?? 'badge-gray'}`}>{a.action}</span></td>
                  <td className="tbl-td hidden lg:table-cell">
                    <code className="text-2xs text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                      {a.before ?? '—'}
                    </code>
                  </td>
                  <td className="tbl-td hidden lg:table-cell">
                    <code className="text-2xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                      {a.after ?? '—'}
                    </code>
                  </td>
                  <td className="tbl-td hidden sm:table-cell font-mono text-2xs text-slate-400 dark:text-slate-500">{a.ip}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} total={AUDIT.length} perPage={perPage} onChange={setPage} />
        </div>
      </div>
    </div>
  );
}
