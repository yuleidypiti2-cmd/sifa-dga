import { Key, Shield, CheckCircle, Edit2 } from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { useToast } from '../components/Toast';

const ROLES = [
  {
    name: 'Administrador', key: 'admin', count: 2, color: 'badge-red',
    permissions: ['Ver todo', 'Crear cursos', 'Editar cursos', 'Eliminar cursos', 'Gestionar usuarios', 'Ver reportes', 'Administrar biblioteca', 'Enviar notificaciones', 'Ver logs', 'Auditoría', 'Gestionar roles'],
  },
  {
    name: 'Instructor', key: 'instructor', count: 3, color: 'badge-blue',
    permissions: ['Ver cursos asignados', 'Crear cursos', 'Editar sus cursos', 'Crear evaluaciones', 'Ver reportes parciales', 'Gestionar biblioteca', 'Ver usuarios (solo lectura)'],
  },
  {
    name: 'Colaborador DGA', key: 'collaborator', count: 45, color: 'badge-green',
    permissions: ['Ver cursos asignados', 'Tomar evaluaciones', 'Ver simulador', 'Ver expedientes', 'Descargar certificados', 'Acceder a biblioteca'],
  },
  {
    name: 'Contribuyente', key: 'contributor', count: 28, color: 'badge-gray',
    permissions: ['Ver cursos publicados', 'Tomar evaluaciones básicas', 'Ver biblioteca (limitada)', 'Descargar certificados propios'],
  },
];

export default function Roles() {
  const { showToast, toast } = useToast();
  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Administración' }, { label: 'Roles y Permisos' }]} />
          <h1 className="page-title mt-1">Roles y Permisos</h1>
        </div>
      </div>

      <div className="p-5 space-y-4">
        <div className="alert alert-info">
          <Shield className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            Los roles determinan qué módulos y acciones puede realizar cada usuario en el sistema.
            Los permisos se asignan automáticamente según el rol.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {ROLES.map((role) => (
            <div key={role.key} className="card overflow-hidden">
              <div className="card-header">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded bg-slate-50 dark:bg-slate-800 flex items-center justify-center">
                    <Key className="w-4 h-4 text-dga-blue dark:text-blue-400" />
                  </div>
                  <div>
                    <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">{role.name}</div>
                    <div className="text-2xs text-slate-400 dark:text-slate-500">{role.count} usuarios asignados</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge ${role.color}`}>{role.key}</span>
                  <button onClick={() => showToast(`Edición de permisos de "${role.name}" disponible en el panel completo (demo)`)} className="btn btn-ghost btn-icon btn-xs"><Edit2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
              <div className="p-4">
                <div className="text-2xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2">Permisos</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                  {role.permissions.map((perm) => (
                    <div key={perm} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <CheckCircle className="w-3 h-3 text-emerald-500 flex-shrink-0" />
                      {perm}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
