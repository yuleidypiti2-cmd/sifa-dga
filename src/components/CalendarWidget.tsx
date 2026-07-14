import React, { useEffect, useState } from 'react';
import { Calendar as CalendarIcon, ChevronDown, ChevronLeft, ChevronRight, Trash2, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { usePersistedState } from '../lib/usePersistedState';
import { supabase } from '../lib/supabase';

const WEEKDAY_LETTERS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

function dateKey(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/* ─── Widget de calendario personal — colapsado por defecto ─────────────────
   Colapsado: mini-mes compacto con puntos en días con nota.
   Expandido: mismo mes con celdas más grandes + panel para agregar/borrar
   una nota corta al día seleccionado. Demo → localStorage; cuenta real →
   tabla `calendar_notes` en Supabase (RLS por user_id). ────────────────── */
export default function CalendarWidget({ style }: { style?: React.CSSProperties }) {
  const { isDemo, user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [draft, setDraft] = useState('');

  const [demoNotes, setDemoNotes] = usePersistedState<Record<string, string>>('sifa_calendar_notes', {});
  const [realNotes, setRealNotes] = useState<Record<string, string>>({});
  const notes = isDemo ? demoNotes : realNotes;

  useEffect(() => {
    if (isDemo || !user) return;
    supabase.from('calendar_notes').select('date, note').eq('user_id', user.id).then(({ data }) => {
      const map: Record<string, string> = {};
      (data ?? []).forEach((n) => { map[(n as { date: string }).date] = (n as { note: string }).note; });
      setRealNotes(map);
    });
  }, [isDemo, user]);

  const saveNote = async (key: string, text: string) => {
    if (isDemo) { setDemoNotes((prev) => ({ ...prev, [key]: text })); return; }
    if (!user) return;
    setRealNotes((prev) => ({ ...prev, [key]: text }));
    await supabase.from('calendar_notes').upsert({ user_id: user.id, date: key, note: text }, { onConflict: 'user_id,date' });
  };

  const deleteNote = async (key: string) => {
    if (isDemo) { setDemoNotes((prev) => { const n = { ...prev }; delete n[key]; return n; }); return; }
    if (!user) return;
    setRealNotes((prev) => { const n = { ...prev }; delete n[key]; return n; });
    await supabase.from('calendar_notes').delete().eq('user_id', user.id).eq('date', key);
  };

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const monthName = new Date(year, month, 1).toLocaleString('es-DO', { month: 'long', year: 'numeric' });
  const today = now.getDate();
  const isCurrentMonth = month === now.getMonth() && year === now.getFullYear();

  const cells: (number | null)[] = [];
  for (let i = 0; i < firstDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const prevMonth = () => { setSelectedDay(null); if (month === 0) { setMonth(11); setYear(year - 1); } else setMonth(month - 1); };
  const nextMonth = () => { setSelectedDay(null); if (month === 11) { setMonth(0); setYear(year + 1); } else setMonth(month + 1); };

  const openDay = (d: number) => {
    const key = dateKey(year, month, d);
    setSelectedDay(selectedDay === d ? null : d);
    setDraft(notes[key] ?? '');
  };

  const selectedKey = selectedDay ? dateKey(year, month, selectedDay) : null;

  return (
    <div className="card p-5" style={style}>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full flex items-center justify-between gap-2 mb-3"
      >
        <span className="section-title flex items-center gap-1.5">
          <CalendarIcon className="w-3.5 h-3.5" style={{ color: '#6aa524' }} />
          Calendario
        </span>
        <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`} />
      </button>

      {expanded && (
        <div className="flex items-center justify-between mb-2 animate-fade-in">
          <button onClick={prevMonth} className="btn btn-ghost btn-icon !p-1"><ChevronLeft className="w-3.5 h-3.5" /></button>
          <span className="text-xs font-semibold text-slate-700 capitalize">{monthName}</span>
          <button onClick={nextMonth} className="btn btn-ghost btn-icon !p-1"><ChevronRight className="w-3.5 h-3.5" /></button>
        </div>
      )}
      {!expanded && (
        <div className="text-2xs text-slate-400 capitalize mb-2">{monthName}</div>
      )}

      <div className="grid grid-cols-7 text-center mb-0.5">
        {WEEKDAY_LETTERS.map((d, i) => (
          <div key={i} className="text-2xs text-slate-400 py-0.5 font-semibold">{d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0.5 text-center">
        {cells.map((d, i) => {
          const key = d ? dateKey(year, month, d) : null;
          const hasNote = key ? Boolean(notes[key]) : false;
          const isToday = d === today && isCurrentMonth;
          const isSelected = d !== null && d === selectedDay;
          return (
            <button
              key={i}
              disabled={!d}
              onClick={() => d && openDay(d)}
              className={`relative rounded transition-all duration-200 ${expanded ? 'py-1.5' : 'py-1'} ${
                !d ? '' : isSelected ? 'ring-2' : 'hover:bg-slate-50'
              }`}
              style={isSelected ? { boxShadow: '0 0 0 2px rgba(106,165,36,0.5)' } : undefined}
            >
              {d && (
                <>
                  <span className={`text-2xs ${isToday ? 'text-white font-bold' : 'text-slate-600'}`}
                    style={isToday ? { background: '#6aa524', borderRadius: '9999px', padding: '1px 6px' } : undefined}>
                    {d}
                  </span>
                  {hasNote && (
                    <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full" style={{ background: '#6aa524' }} />
                  )}
                </>
              )}
            </button>
          );
        })}
      </div>

      {/* Panel de nota — transición de altura/opacidad, no aparición brusca */}
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: selectedDay ? 220 : 0, opacity: selectedDay ? 1 : 0, marginTop: selectedDay ? 12 : 0 }}
      >
        {selectedDay && selectedKey && (
          <div className="pt-3 border-t border-slate-100">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-700">
                Nota — {selectedDay} de {monthName.split(' ')[0]}
              </span>
              <button onClick={() => setSelectedDay(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ej. Terminar evaluación de Aforo"
              maxLength={140}
              rows={2}
              className="form-input w-full text-xs resize-none"
            />
            <div className="flex items-center justify-between gap-2 mt-2">
              {notes[selectedKey] ? (
                <button
                  onClick={() => { deleteNote(selectedKey); setDraft(''); setSelectedDay(null); }}
                  className="text-2xs text-red-600 hover:text-red-700 flex items-center gap-1 font-medium"
                >
                  <Trash2 className="w-3 h-3" /> Eliminar
                </button>
              ) : <span />}
              <button
                onClick={() => { saveNote(selectedKey, draft.trim()); setSelectedDay(null); }}
                disabled={!draft.trim()}
                className="btn-primary !px-3 !py-1.5 !text-2xs disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Guardar nota
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
