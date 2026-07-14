import React from 'react';
import { ChevronLeft, ChevronRight, Clock, Flag } from 'lucide-react';
import { Breadcrumb } from '../components/Layout';

/* ─── Program events keyed by absolute year/month/day ─────────────────────── */
const ALL_EVENTS: { year: number; month: number; day: number; title: string; type: string; time?: string }[] = [
  /* Fase 1: Plataforma base + Inducción General (Jul–Ago 2026) */
  { year: 2026, month: 6, day: 1,  title: 'INICIO: Lanzamiento Plataforma DGA', type: 'milestone', time: '9:00 AM' },
  { year: 2026, month: 6, day: 5,  title: 'Apertura inscripciones Inducción General', type: 'course', time: '8:00 AM' },
  { year: 2026, month: 6, day: 10, title: 'Módulo 1 y 2 — Bienvenida + Organigrama', type: 'course', time: '9:00 AM' },
  { year: 2026, month: 6, day: 15, title: 'Simulacro de Emergencia — Puerto Caucedo', type: 'simulation', time: '10:00 AM' },
  { year: 2026, month: 6, day: 18, title: 'Módulo 4 — Uso de SIGA y correo institucional', type: 'course', time: '2:00 PM' },
  { year: 2026, month: 6, day: 25, title: 'Módulo 7 — Recorrido Virtual del Puerto', type: 'simulation', time: '3:00 PM' },
  { year: 2026, month: 7, day: 5,  title: 'Evaluación — Inducción General (Parte A)', type: 'evaluation', time: '10:00 AM' },
  { year: 2026, month: 7, day: 15, title: 'CIERRE FASE 1: Emisión de certificados Inducción', type: 'milestone', time: '12:00 PM' },
  { year: 2026, month: 7, day: 18, title: 'Capacitación SIGA 3.0 — Módulo avanzado', type: 'course', time: '9:00 AM' },
  { year: 2026, month: 7, day: 25, title: 'Evaluación Final Fase 1 — Habilitación', type: 'evaluation', time: '11:00 AM' },
  /* Fase 2: Módulos por área (Sep–Oct 2026) */
  { year: 2026, month: 8, day: 1,  title: 'INICIO FASE 2: Módulos por área operativa', type: 'milestone', time: '9:00 AM' },
  { year: 2026, month: 8, day: 5,  title: 'Aforo — Simulación discrepancia expediente', type: 'simulation', time: '10:00 AM' },
  { year: 2026, month: 8, day: 10, title: 'Aforo Técnico — Detección inconsistencias', type: 'simulation', time: '2:00 PM' },
  { year: 2026, month: 8, day: 15, title: 'Servicio al Contribuyente — Caso atención', type: 'simulation', time: '9:00 AM' },
  { year: 2026, month: 8, day: 22, title: 'Despacho — Checklist interactivo aprobación', type: 'simulation', time: '11:00 AM' },
  { year: 2026, month: 9, day: 3,  title: 'Exportación — Caso detección discrepancia valor', type: 'simulation', time: '9:00 AM' },
  { year: 2026, month: 9, day: 10, title: 'Zonas Francas — Flujo completo verificación sello', type: 'simulation', time: '2:00 PM' },
  { year: 2026, month: 9, day: 20, title: 'Evaluación Módulos por Área (Parte B)', type: 'evaluation', time: '10:00 AM' },
  { year: 2026, month: 9, day: 28, title: 'CIERRE FASE 2 — Revisión de resultados por área', type: 'milestone' },
  /* Fase 3: Evaluaciones + Certificados (Nov–Dic 2026) */
  { year: 2026, month: 10, day: 3,  title: 'INICIO FASE 3: Evaluaciones y certificaciones', type: 'milestone', time: '9:00 AM' },
  { year: 2026, month: 10, day: 8,  title: 'Evaluación Valoración Aduanera (DR-CAFTA)', type: 'evaluation', time: '10:00 AM' },
  { year: 2026, month: 10, day: 15, title: 'Evaluación Ley 155-17 — Antilavado', type: 'evaluation', time: '11:00 AM' },
  { year: 2026, month: 11, day: 5,  title: 'Emisión Certificados Parte B por área', type: 'milestone', time: '9:00 AM' },
  { year: 2026, month: 11, day: 15, title: 'Evaluación Final Programa de Formación', type: 'evaluation', time: '10:00 AM' },
  { year: 2026, month: 11, day: 20, title: 'CIERRE FASE 3 — Análisis de brechas post-capacitación', type: 'milestone' },
  /* Fase 4: Mejora continua + Gamificación (Ene–Feb 2027) */
  { year: 2027, month: 0, day: 5,  title: 'INICIO FASE 4: Mejora continua y gamificación', type: 'milestone', time: '9:00 AM' },
  { year: 2027, month: 0, day: 15, title: 'Torneo de Conocimientos Aduanales — Edición 2', type: 'course', time: '2:00 PM' },
  { year: 2027, month: 1, day: 10, title: 'Actualización contenidos normativos 2027', type: 'course', time: '9:00 AM' },
  { year: 2027, month: 1, day: 25, title: 'CIERRE FASE 4 — Informe final de impacto formativo', type: 'milestone' },
];

const PHASE_SUMMARY = [
  { label: 'Fase 1', desc: 'Plataforma + Inducción General', period: 'Jul–Ago 2026', color: 'bg-blue-500', status: 'active' },
  { label: 'Fase 2', desc: 'Módulos por área operativa', period: 'Sep–Oct 2026', color: 'bg-emerald-500', status: 'upcoming' },
  { label: 'Fase 3', desc: 'Evaluaciones y certificados', period: 'Nov–Dic 2026', color: 'bg-amber-500', status: 'upcoming' },
  { label: 'Fase 4', desc: 'Mejora continua y gamificación', period: 'Ene–Feb 2027', color: 'bg-purple-500', status: 'upcoming' },
];

const typeColor: Record<string, string> = {
  evaluation: 'bg-amber-400', course: 'bg-blue-400', simulation: 'bg-emerald-400', milestone: 'bg-dga-blue',
};
const typeLabel: Record<string, string> = {
  evaluation: 'Evaluación', course: 'Curso', simulation: 'Simulación', milestone: 'Hito',
};
const typeBadge: Record<string, string> = {
  evaluation: 'badge-yellow', course: 'badge-blue', simulation: 'badge-green', milestone: 'badge-blue',
};

export default function CalendarPage({ initialDay, navSeq }: { initialDay?: number; navSeq?: number } = {}) {
  const now = new Date();
  const [year, setYear] = React.useState(now.getFullYear());
  const [month, setMonth] = React.useState(now.getMonth());
  const [selectedDay, setSelectedDay] = React.useState<number | null>(initialDay ?? null);
  const today = now.getDate();

  // El mini-calendario del Dashboard navega aquí con el día como parámetro (misma página,
  // no se desmonta). navSeq cambia en cada clic aunque el día se repita, para que un
  // segundo clic sobre el mismo día también vuelva a seleccionarlo tras un "quitar filtro".
  React.useEffect(() => {
    if (initialDay) setSelectedDay(initialDay);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navSeq es el trigger intencional
  }, [navSeq]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month, 1).toLocaleString('es-DO', { month: 'long', year: 'numeric' });

  const events = ALL_EVENTS.filter((e) => e.year === year && e.month === month);

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => { setSelectedDay(null); if (month === 0) { setMonth(11); setYear(year - 1); } else setMonth(month - 1); };
  const nextMonth = () => { setSelectedDay(null); if (month === 11) { setMonth(0); setYear(year + 1); } else setMonth(month + 1); };

  const displayedEvents = selectedDay
    ? events.filter((e) => e.day === selectedDay)
    : events;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Calendario' }]} />
          <h1 className="page-title mt-1">Calendario de Capacitaciones</h1>
        </div>
      </div>

      <div className="p-5 space-y-5">
        {/* Phase summary strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {PHASE_SUMMARY.map((phase) => (
            <div key={phase.label} className={`card p-4 border-l-4 ${phase.status === 'active' ? 'border-dga-blue' : 'border-slate-200 dark:border-slate-700'}`}>
              <div className="flex items-center gap-2 mb-1">
                <div className={`w-2.5 h-2.5 rounded-full ${phase.color}`} />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{phase.label}</span>
                {phase.status === 'active' && <span className="badge badge-blue text-2xs ml-auto">Activa</span>}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-tight">{phase.desc}</div>
              <div className="text-2xs text-slate-400 dark:text-slate-500 mt-1">{phase.period}</div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Calendar */}
          <div className="lg:col-span-2 card p-5">
            <div className="flex items-center justify-between mb-5">
              <button onClick={prevMonth} className="btn btn-ghost btn-icon"><ChevronLeft className="w-4 h-4" /></button>
              <h3 className="font-semibold text-slate-800 dark:text-slate-100 capitalize">{monthName}</h3>
              <button onClick={nextMonth} className="btn btn-ghost btn-icon"><ChevronRight className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-7 mb-1">
              {['Dom','Lun','Mar','Mié','Jue','Vie','Sáb'].map((d) => (
                <div key={d} className="text-center text-xs font-semibold text-slate-400 dark:text-slate-500 py-1.5">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {cells.map((d, i) => {
                const dayEvents = events.filter((e) => e.day === d);
                const isToday = d === today && month === now.getMonth() && year === now.getFullYear();
                const isSelected = d !== null && d === selectedDay;
                return (
                  <div
                    key={i}
                    onClick={() => d && setSelectedDay(selectedDay === d ? null : d)}
                    className={`min-h-16 p-1 rounded-lg ${d ? 'hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer' : ''} ${isToday ? 'bg-dga-blue-muted dark:bg-blue-900/20 ring-1 ring-dga-blue dark:ring-blue-500' : ''} ${isSelected ? 'ring-2 ring-emerald-500' : ''}`}
                  >
                    {d && (
                      <>
                        <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-medium mx-auto mb-1 ${isToday ? 'bg-dga-blue text-white' : 'text-slate-700 dark:text-slate-200'}`}>{d}</div>
                        <div className="space-y-0.5">
                          {dayEvents.slice(0, 2).map((ev, j) => (
                            <div key={j} className={`h-1.5 rounded-full ${typeColor[ev.type] ?? 'bg-slate-300'}`} title={ev.title} />
                          ))}
                          {dayEvents.length > 2 && (
                            <div className="text-center text-2xs text-slate-400 leading-none">+{dayEvents.length - 2}</div>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 mt-4 pt-3 border-t border-dga-border dark:border-dga-border-dark">
              {Object.entries(typeColor).map(([type, color]) => (
                <div key={type} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <div className={`w-3 h-3 rounded-full ${color}`} />
                  {typeLabel[type]}
                </div>
              ))}
            </div>
          </div>

          {/* Upcoming events panel */}
          <div className="card-section">
            <div className="card-header">
              <span className="section-title">
                {selectedDay ? `Actividades del día ${selectedDay}` : events.length > 0 ? 'Actividades del mes' : 'Próximas actividades'}
              </span>
              <div className="flex items-center gap-2">
                {displayedEvents.length > 0 && (
                  <span className="badge badge-blue">{displayedEvents.length}</span>
                )}
                {selectedDay && (
                  <button onClick={() => setSelectedDay(null)} className="text-2xs text-dga-blue dark:text-blue-400 hover:underline">
                    Ver todo el mes
                  </button>
                )}
              </div>
            </div>
            {displayedEvents.length === 0 ? (
              <div className="px-5 py-6 text-center">
                <Flag className="w-8 h-8 text-slate-200 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  {selectedDay ? `Sin actividades el día ${selectedDay}` : 'Sin actividades este mes'}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Navega a los meses del programa para ver el calendario completo.</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto max-h-96">
                {displayedEvents.sort((a, b) => a.day - b.day).map((ev, i) => (
                  <div key={i} className="px-5 py-3.5 flex items-start gap-3">
                    <div className="flex-shrink-0 w-8 text-center">
                      <div className="text-xs font-bold text-dga-blue dark:text-blue-400 leading-none">{ev.day}</div>
                      <div className={`w-1.5 h-1.5 rounded-full ${typeColor[ev.type] ?? 'bg-slate-300'} mx-auto mt-1`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-slate-700 dark:text-slate-200 leading-snug">{ev.title}</div>
                      <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                        <span className={`badge text-2xs ${typeBadge[ev.type] ?? 'badge-gray'}`}>{typeLabel[ev.type]}</span>
                        {ev.time && (
                          <span className="flex items-center gap-1 text-2xs text-slate-400 dark:text-slate-500">
                            <Clock className="w-2.5 h-2.5" />{ev.time}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
