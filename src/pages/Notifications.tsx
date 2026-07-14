import React, { useEffect, useState } from 'react';
import { Bell, CheckCheck, Info, AlertTriangle, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Breadcrumb } from '../components/Layout';
import type { Notification } from '../types';

const DEMO: Notification[] = [
  { id: '1', title: 'Nuevo logro desbloqueado', message: '¡Felicitaciones! Has obtenido la insignia "As del simulador" por completar una simulación con 90%+ de aciertos. +150 puntos.', type: 'success', is_read: false, created_at: new Date(Date.now() - 300000).toISOString() },
  { id: '2', title: 'Evaluación pendiente', message: 'Tiene una evaluación de Valoración Aduanera (Aforo Técnico) pendiente. Vence el 5 de julio de 2026.', type: 'warning', is_read: false, created_at: new Date(Date.now() - 1800000).toISOString() },
  { id: '3', title: 'Nuevo curso asignado', message: 'Se le ha asignado el curso "Módulo de Exportación — Procedimiento DAE y Certificados de Origen". Disponible en Capacitaciones.', type: 'info', is_read: false, created_at: new Date(Date.now() - 3600000).toISOString() },
  { id: '4', title: 'Certificado emitido', message: 'Su certificado de "Inducción General DGA" ha sido emitido exitosamente. Cód. DGA-2026-IND-00147. Disponible en la sección Certificados.', type: 'success', is_read: true, created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: '5', title: 'Circular DGA-2026-045 — Actualización arancelaria', message: 'Nueva circular sobre actualización de aranceles DR-CAFTA para importaciones de bienes de capital. Revise la Biblioteca para el documento completo.', type: 'info', is_read: true, created_at: new Date(Date.now() - 172800000).toISOString() },
  { id: '6', title: 'Racha de 5 días activa', message: 'Llevas 5 días consecutivos accediendo a la plataforma. ¡Sigue así! +50 puntos de racha acumulados esta semana.', type: 'success', is_read: true, created_at: new Date(Date.now() - 259200000).toISOString() },
  { id: '7', title: 'Recordatorio: Parte B desbloqueada', message: 'Has completado la Inducción General (Parte A) y tu estado es "Habilitado". Ya puedes acceder a los 6 cursos especializados por área (Parte B).', type: 'info', is_read: true, created_at: new Date(Date.now() - 432000000).toISOString() },
  { id: '8', title: 'Actualización SIGA 3.0', message: 'El Sistema de Gestión Aduanera (SIGA) ha sido actualizado a la versión 3.0. Disponible nuevo módulo de consulta de declaraciones anteriores.', type: 'info', is_read: true, created_at: new Date(Date.now() - 604800000).toISOString() },
  { id: '9', title: 'Mantenimiento programado', message: 'El sistema estará en mantenimiento el sábado 28 de junio de 11:00 PM a 3:00 AM (AST). Guarde su progreso antes.', type: 'warning', is_read: true, created_at: new Date(Date.now() - 691200000).toISOString() },
];

const typeConfig: Record<string, { icon: React.ElementType; cls: string; bg: string }> = {
  info:    { icon: Info,          cls: 'text-blue-600 dark:text-blue-400',    bg: 'bg-blue-50 dark:bg-blue-900/20' },
  warning: { icon: AlertTriangle, cls: 'text-amber-600 dark:text-amber-400',  bg: 'bg-amber-50 dark:bg-amber-900/20' },
  success: { icon: CheckCircle,   cls: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
  error:   { icon: AlertCircle,   cls: 'text-red-600 dark:text-red-400',      bg: 'bg-red-50 dark:bg-red-900/20' },
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 60000) return 'Hace un momento';
  if (diff < 3600000) return `Hace ${Math.floor(diff / 60000)} min`;
  if (diff < 86400000) return `Hace ${Math.floor(diff / 3600000)}h`;
  return `Hace ${Math.floor(diff / 86400000)} días`;
}

export default function Notifications() {
  const [items, setItems] = useState<Notification[]>(DEMO);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  useEffect(() => {
    supabase.from('notifications').select('*').order('created_at', { ascending: false }).limit(20)
      .then(({ data }) => { if (data && data.length > 0) setItems(data as Notification[]); });
  }, []);

  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
  const markRead = (id: string) => setItems((prev) => prev.map((n) => n.id === id ? { ...n, is_read: true } : n));
  const deleteOne = (id: string) => setItems((prev) => prev.filter((n) => n.id !== id));

  const filtered = filter === 'unread' ? items.filter((n) => !n.is_read) : items;
  const unreadCount = items.filter((n) => !n.is_read).length;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Inicio' }, { label: 'Notificaciones' }]} />
          <h1 className="page-title mt-1 flex items-center gap-2">
            Notificaciones
            {unreadCount > 0 && <span className="badge badge-red">{unreadCount} nuevas</span>}
          </h1>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn btn-ghost btn-sm gap-2">
            <CheckCheck className="w-4 h-4" /> Marcar todas como leídas
          </button>
        )}
      </div>

      <div className="p-5 max-w-2xl">
        {/* Filter tabs */}
        <div className="tabs mb-4">
          <button className={filter === 'all' ? 'tab-active' : 'tab'} onClick={() => setFilter('all')}>
            Todas ({items.length})
          </button>
          <button className={filter === 'unread' ? 'tab-active' : 'tab'} onClick={() => setFilter('unread')}>
            Sin leer ({unreadCount})
          </button>
        </div>

        <div className="space-y-2">
          {filtered.length === 0 ? (
            <div className="card p-10 text-center">
              <Bell className="w-10 h-10 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
              <p className="text-sm text-slate-500 dark:text-slate-400">Sin notificaciones {filter === 'unread' ? 'nuevas' : ''}</p>
            </div>
          ) : filtered.map((n) => {
            const { icon: Icon, cls, bg } = typeConfig[n.type] ?? typeConfig.info;
            return (
              <div
                key={n.id}
                onClick={() => markRead(n.id)}
                className={`card p-4 flex items-start gap-3 cursor-pointer hover:shadow-card-md transition-shadow ${n.is_read ? 'opacity-70' : ''}`}
              >
                {!n.is_read && (
                  <div className="w-2 h-2 rounded-full bg-dga-blue dark:bg-blue-400 flex-shrink-0 mt-2" />
                )}
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${bg} ${n.is_read ? '' : ''}`}>
                  <Icon className={`w-4 h-4 ${cls}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className={`text-sm font-semibold ${n.is_read ? 'text-slate-600 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>
                      {n.title}
                    </div>
                    <span className="text-2xs text-slate-400 dark:text-slate-500 flex-shrink-0">{timeAgo(n.created_at)}</span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">{n.message}</p>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); deleteOne(n.id); }}
                  className="text-slate-300 dark:text-slate-600 hover:text-red-400 transition-colors flex-shrink-0 p-0.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
