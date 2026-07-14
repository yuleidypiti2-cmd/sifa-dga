import { useEffect, useState } from 'react';
import {
  Search, Plus, Edit2, Shield, CheckCircle,
  XCircle, Download
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Breadcrumb, Pagination, SkeletonRow } from '../components/Layout';
import { useToast } from '../components/Toast';
import type { UserProfile } from '../types';

const DEMO_USERS: UserProfile[] = [
  { id: '1', full_name: 'María González Pérez', email: 'mgonzalez@aduanas.gob.do', role: 'admin', is_active: true, created_at: '2024-01-10', updated_at: '2024-01-10', position: 'Directora TI', employee_code: 'DGA-001' },
  { id: '2', full_name: 'Carlos Rodríguez Mejía', email: 'crodriguez@aduanas.gob.do', role: 'instructor', is_active: true, created_at: '2024-02-15', updated_at: '2024-02-15', position: 'Instructor Aforo', employee_code: 'DGA-002' },
  { id: '3', full_name: 'Ana Martínez Soto', email: 'amartinez@aduanas.gob.do', role: 'collaborator', is_active: true, created_at: '2024-03-01', updated_at: '2024-03-01', position: 'Inspectora de Aduana', employee_code: 'DGA-003' },
  { id: '4', full_name: 'Pedro Jiménez Cruz', email: 'pjimenez@aduanas.gob.do', role: 'collaborator', is_active: true, created_at: '2024-03-10', updated_at: '2024-03-10', position: 'Inspector Despacho', employee_code: 'DGA-004' },
  { id: '5', full_name: 'Luisa Santos Vargas', email: 'lsantos@aduanas.gob.do', role: 'collaborator', is_active: false, created_at: '2024-04-05', updated_at: '2024-04-05', position: 'Técnica Valoración', employee_code: 'DGA-005' },
  { id: '6', full_name: 'Roberto Peralta López', email: 'rperalta@aduanas.gob.do', role: 'instructor', is_active: true, created_at: '2024-04-20', updated_at: '2024-04-20', position: 'Instructor Senior', employee_code: 'DGA-006' },
  { id: '7', full_name: 'Importaciones ABC SRL', email: 'contacto@abcimport.com', role: 'contributor', is_active: true, created_at: '2024-05-01', updated_at: '2024-05-01', position: 'Contribuyente' },
  { id: '8', full_name: 'Global Foods RD SA', email: 'aduanas@globalfoods.com.do', role: 'contributor', is_active: true, created_at: '2024-05-15', updated_at: '2024-05-15', position: 'Contribuyente' },
];

const roleBadge: Record<string, string> = {
  admin: 'badge-red', instructor: 'badge-blue', collaborator: 'badge-green', contributor: 'badge-gray',
};
const roleLabel: Record<string, string> = {
  admin: 'Administrador', instructor: 'Instructor', collaborator: 'Colaborador', contributor: 'Contribuyente',
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserProfile[]>(DEMO_USERS);
  const [dbUsers, setDbUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const { showToast, toast } = useToast();
  const perPage = 8;

  useEffect(() => {
    supabase.from('user_profiles').select('*, department:departments(name)').order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data && data.length > 0) { setDbUsers(data as UserProfile[]); setUsers(data as UserProfile[]); }
        setLoading(false);
      });
  }, []);

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch = !search || u.full_name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q) ||
      (u.employee_code ?? '').toLowerCase().includes(q);
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  const toggleStatus = async (u: UserProfile) => {
    if (dbUsers.find((d) => d.id === u.id)) {
      await supabase.from('user_profiles').update({ is_active: !u.is_active }).eq('id', u.id);
    }
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, is_active: !x.is_active } : x));
  };

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Administración' }, { label: 'Usuarios' }]} />
          <h1 className="page-title mt-1">Gestión de Usuarios</h1>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => showToast('Exportación de usuarios (demo)')} className="btn btn-ghost btn-sm gap-1.5">
            <Download className="w-3.5 h-3.5" /> Exportar
          </button>
          <button onClick={() => showToast('Alta de usuario disponible en el panel completo (demo)')} className="btn btn-primary btn-sm gap-1.5">
            <Plus className="w-3.5 h-3.5" /> Nuevo usuario
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Stats row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { label: 'Total', val: users.length, color: 'bg-slate-50 dark:bg-slate-800/50 text-slate-700 dark:text-slate-200' },
            { label: 'Activos', val: users.filter((u) => u.is_active).length, color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
            { label: 'Colaboradores', val: users.filter((u) => u.role === 'collaborator').length, color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
            { label: 'Contribuyentes', val: users.filter((u) => u.role === 'contributor').length, color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300' },
          ].map((s) => (
            <div key={s.label} className={`card p-3 flex items-center justify-between ${s.color}`}>
              <span className="text-xs font-medium">{s.label}</span>
              <span className="text-xl font-bold">{s.val}</span>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="card p-3 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 flex-1 min-w-48">
            <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
            <input className="flex-1 text-sm bg-transparent outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400"
              placeholder="Buscar por nombre, email o código..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <select className="form-select max-w-44 text-sm" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">Todos los roles</option>
            <option value="admin">Administrador</option>
            <option value="instructor">Instructor</option>
            <option value="collaborator">Colaborador</option>
            <option value="contributor">Contribuyente</option>
          </select>
        </div>

        {/* Table */}
        <div className="card-section">
          <table className="tbl">
            <thead>
              <tr className="tbl-head">
                <th className="tbl-th">Usuario</th>
                <th className="tbl-th hidden md:table-cell">Cargo</th>
                <th className="tbl-th hidden lg:table-cell">Código</th>
                <th className="tbl-th">Rol</th>
                <th className="tbl-th">Estado</th>
                <th className="tbl-th hidden md:table-cell">Registro</th>
                <th className="tbl-th text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={7} />)
              ) : paged.map((u) => (
                <tr key={u.id} className="tbl-row">
                  <td className="tbl-td">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-dga-blue flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                        {u.full_name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-medium text-slate-700 dark:text-slate-200">{u.full_name}</div>
                        <div className="text-2xs text-slate-400 dark:text-slate-500">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="tbl-td hidden md:table-cell text-xs text-slate-500 dark:text-slate-400">{u.position ?? '—'}</td>
                  <td className="tbl-td hidden lg:table-cell font-mono text-xs text-slate-500 dark:text-slate-400">{u.employee_code ?? '—'}</td>
                  <td className="tbl-td">
                    <span className={`badge ${roleBadge[u.role] ?? 'badge-gray'}`}>{roleLabel[u.role]}</span>
                  </td>
                  <td className="tbl-td">
                    <span className={`badge ${u.is_active ? 'badge-green' : 'badge-red'}`}>
                      {u.is_active ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td className="tbl-td hidden md:table-cell text-xs text-slate-500 dark:text-slate-400">
                    {new Date(u.created_at).toLocaleDateString('es-DO')}
                  </td>
                  <td className="tbl-td text-right">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => toggleStatus(u)} className="btn btn-ghost btn-icon btn-xs" title={u.is_active ? 'Desactivar' : 'Activar'}>
                        {u.is_active ? <XCircle className="w-3.5 h-3.5 text-red-400" /> : <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                      </button>
                      <button onClick={() => showToast(`Edición de "${u.full_name}" disponible en el panel completo (demo)`)} className="btn btn-ghost btn-icon btn-xs"><Edit2 className="w-3.5 h-3.5" /></button>
                      <button onClick={() => showToast(`Gestión de permisos de "${u.full_name}" disponible en el panel completo (demo)`)} className="btn btn-ghost btn-icon btn-xs"><Shield className="w-3.5 h-3.5" /></button>
                    </div>
                  </td>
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
