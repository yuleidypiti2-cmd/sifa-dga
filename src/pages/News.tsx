import React, { useState } from 'react';
import { AlertTriangle, Info, CheckCircle, ChevronRight, Calendar, Tag } from 'lucide-react';
import { Breadcrumb } from '../components/Layout';

const DEMO_NEWS = [
  {
    id: 1, priority: 'urgent', title: 'Circular DGA-2026-045: Actualización de Aranceles',
    content: 'Se comunica a todos los funcionarios de la DGA la actualización de las tasas arancelarias para los productos de la partida 8471 (equipos de informática) a partir del 1ro de julio de 2026. El nuevo arancel será del 3% para países con TLC y 20% para el resto. Se pide a todos los inspectores de Aforo aplicar la nueva tarifa desde el 1 de julio. Consultar el Arancel Nacional 2026 en la Biblioteca de Recursos para detalles por partida.',
    date: '2026-06-25', author: 'Dirección General',
    tags: ['Arancel', 'Circular', 'Urgente'],
  },
  {
    id: 2, priority: 'urgent', title: '¡Lanzamiento oficial: Plataforma de Formación Integral DGA!',
    content: 'Con gran satisfacción la Dirección General de Aduanas anuncia el lanzamiento oficial del Programa de Formación Integral en el Puerto Multimodal Caucedo. La plataforma digital de e-learning está ahora disponible para todos los colaboradores y contribuyentes. Cada colaborador debe completar el Módulo de Inducción General (Parte A) antes del 31 de julio de 2026 para obtener su habilitación formal. Los contribuyentes ya pueden acceder al Portal del Contribuyente con su RNC y cédula del representante.',
    date: '2026-06-28', author: 'Dirección General de Aduanas',
    tags: ['Plataforma', 'Lanzamiento', 'Inducción', 'Importante'],
  },
  {
    id: 3, priority: 'high', title: 'Capacitación obligatoria: Sistema SIGA 3.0',
    content: 'La Dirección de Tecnología informa que todos los inspectores deberán completar la capacitación del nuevo módulo SIGA 3.0 antes del 30 de julio. El curso está disponible en la plataforma de capacitación. Este sistema integra el registro de aforaciones, las verificaciones de valor y la gestión de expedientes de manera unificada. La migración desde SIGA 2.x es automática; sin embargo, es indispensable la capacitación para el correcto uso del nuevo módulo de riesgo.',
    date: '2026-06-20', author: 'Dpto. Tecnología',
    tags: ['SIGA', 'Capacitación', 'Sistemas'],
  },
  {
    id: 4, priority: 'high', title: 'Módulo de Inducción General disponible — Complete antes del 31 de julio',
    content: 'El Módulo de Inducción General DGA (Parte A) ya está disponible en la plataforma. Es de carácter obligatorio para todos los colaboradores que hayan ingresado en los últimos 12 meses. El módulo consta de 7 unidades: Bienvenida Institucional, Estructura Organizacional, Normativa Interna, Uso de Sistemas, Cultura Institucional, Seguridad del Puerto y Recorrido Virtual. Al aprobarlo con 80% o más, su estado cambiará a "Habilitado" y se emitirá su certificado digital de inducción.',
    date: '2026-06-18', author: 'Capacitación y Desarrollo',
    tags: ['Inducción', 'Obligatorio', 'Habilitación'],
  },
  {
    id: 5, priority: 'normal', title: 'DR-CAFTA 2026: Actualizaciones a reglas de origen para textiles',
    content: 'El Ministerio de Industria y Comercio notifica cambios en las reglas de origen bajo el DR-CAFTA para productos textiles (capítulos 50-63 del SA). Estos cambios afectan el criterio de transformación sustancial aplicable a exportaciones hacia Estados Unidos. Los inspectores de Aforo Técnico y Exportación deben revisar el módulo "Normativa DGA Vigente" en la Biblioteca para los detalles técnicos actualizados.',
    date: '2026-06-15', author: 'Valoración y Origen',
    tags: ['DR-CAFTA', 'Textiles', 'Origen', 'Exportación'],
  },
  {
    id: 6, priority: 'high', title: 'Ley 155-17: Refuerzo en controles antilavado en operaciones aduaneras',
    content: 'En cumplimiento de la Ley 155-17 sobre lavado de activos y financiamiento al terrorismo, la DGA refuerza los controles en operaciones con valores declarados superiores a USD 10,000. Todos los expedientes que involucren transferencias internacionales por montos significativos deberán incluir declaración de origen de fondos. El área de Despacho actualizará su simulación de checklist para incluir estos requisitos. Se recomienda completar el módulo de Despacho en la plataforma antes del 15 de julio.',
    date: '2026-06-10', author: 'Cumplimiento y Control Interno',
    tags: ['Ley 155-17', 'Antilavado', 'Despacho', 'Control'],
  },
  {
    id: 7, priority: 'normal', title: 'Resultados: Torneo Interno de Conocimientos Aduanales',
    content: 'Se dan a conocer los resultados del primer torneo interno de conocimientos aduanales. Felicitamos a los participantes de los departamentos de Aforo y Despacho por sus excelentes resultados. El área de Aforo obtuvo el primer lugar con un promedio de 92%, seguida por Despacho con 88%. Este torneo forma parte del programa de gamificación de la nueva plataforma de formación.',
    date: '2026-06-05', author: 'Recursos Humanos',
    tags: ['Reconocimiento', 'Concurso', 'Gamificación'],
  },
  {
    id: 8, priority: 'normal', title: 'Portal del Contribuyente: Guía de acceso inicial',
    content: 'Los importadores y exportadores que operan en el Puerto Multimodal Caucedo ya pueden acceder al Portal del Contribuyente. Para ingresar, utilice el RNC de su empresa como usuario y la cédula del representante legal como contraseña inicial. Una vez dentro, podrá cambiar su contraseña desde el perfil. Los módulos disponibles son: Procedimientos de Despacho, Documentación Correcta, Normativa DGA Vigente y Uso de la Plataforma. Cualquier consulta puede dirigirla al área de Servicio al Contribuyente.',
    date: '2026-05-28', author: 'Servicio al Contribuyente',
    tags: ['Contribuyente', 'Portal', 'Acceso', 'RNC'],
  },
  {
    id: 9, priority: 'normal', title: 'Mantenimiento programado del sistema – Sábado 28',
    content: 'Se informa que el sistema institucional estará en mantenimiento el sábado 28 de junio de 11:00 PM a 3:00 AM del domingo. Durante este período algunos módulos pueden estar no disponibles.',
    date: '2026-06-10', author: 'Soporte Técnico',
    tags: ['Mantenimiento', 'Sistema'],
  },
];

const priorityConfig: Record<string, { badge: string; icon: React.ElementType }> = {
  urgent:  { badge: 'badge-red',    icon: AlertTriangle },
  high:    { badge: 'badge-yellow', icon: Info },
  normal:  { badge: 'badge-gray',   icon: CheckCircle },
};
const priorityLabel: Record<string, string> = { urgent: 'Urgente', high: 'Importante', normal: 'Informativo' };

export default function News() {
  const [selected, setSelected] = useState<typeof DEMO_NEWS[0] | null>(null);
  const [filter, setFilter] = useState('');

  const filtered = DEMO_NEWS.filter((n) =>
    !filter || n.priority === filter || n.tags.some((t) => t.toLowerCase().includes(filter.toLowerCase())) ||
    n.title.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Inicio', onClick: () => setSelected(null) }, { label: 'Noticias' }]} />
          <h1 className="page-title mt-1">Noticias y Comunicados</h1>
        </div>
      </div>

      <div className="p-5">
        {selected ? (
          <div className="max-w-3xl animate-slide-up">
            <button onClick={() => setSelected(null)} className="btn btn-ghost btn-sm gap-1.5 mb-4">
              ← Volver a noticias
            </button>
            <div className="card p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className={`badge ${priorityConfig[selected.priority]?.badge ?? 'badge-gray'}`}>
                  {priorityLabel[selected.priority]}
                </span>
                <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> {selected.date}
                </span>
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">{selected.title}</h2>
              <div className="text-xs text-slate-500 dark:text-slate-400 mb-4">Por: {selected.author}</div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">{selected.content}</p>
              <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-dga-border dark:border-dga-border-dark">
                {selected.tags.map((tag) => (
                  <span key={tag} className="badge badge-blue flex items-center gap-1">
                    <Tag className="w-2.5 h-2.5" />{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 items-center">
              {[
                { label: 'Todos', val: '' },
                { label: 'Urgente', val: 'urgent' },
                { label: 'Importante', val: 'high' },
                { label: 'Informativo', val: 'normal' },
              ].map((f) => (
                <button
                  key={f.val}
                  onClick={() => setFilter(f.val)}
                  className={`btn btn-sm ${filter === f.val ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {filtered.map((news) => {
                const { badge, icon: Icon } = priorityConfig[news.priority] ?? priorityConfig.normal;
                return (
                  <div key={news.id} onClick={() => setSelected(news)} className="card-hover p-5">
                    <div className="flex items-start gap-4">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        news.priority === 'urgent' ? 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400' :
                        news.priority === 'high' ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-400' :
                        'bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={`badge ${badge}`}>{priorityLabel[news.priority]}</span>
                          <span className="text-2xs text-slate-400 dark:text-slate-500">{news.date}</span>
                        </div>
                        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{news.title}</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">{news.content}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {news.tags.slice(0, 3).map((t) => <span key={t} className="badge badge-gray text-2xs">{t}</span>)}
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0 mt-1" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
