import React from 'react';
import { Star, Award, Zap, Target, BookOpen, Monitor, TrendingUp, Shield, Trophy, Lock } from 'lucide-react';

/* ─── Points system ──────────────────────────────────────────────────────── */
export interface UserGamification {
  points: number;
  level: number;
  rank: number;
  rankTotal: number;
  badges: Badge[];
  weeklyStreak: number;
}

export interface Badge {
  id: string;
  label: string;
  desc: string;
  icon: React.ElementType;
  color: string;
  earned: boolean;
  earnedAt?: string;
}

export const DEMO_GAMIFICATION: UserGamification = {
  points: 1420,
  level: 3,
  rank: 4,
  rankTotal: 47,
  weeklyStreak: 5,
  badges: [
    { id: 'first_login', label: 'Primer acceso', desc: 'Inició sesión por primera vez en la plataforma', icon: Zap, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20', earned: true, earnedAt: '2026-06-01' },
    { id: 'induction_complete', label: 'Inducción completada', desc: 'Completó el módulo de Inducción General DGA (Parte A)', icon: BookOpen, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20', earned: true, earnedAt: '2026-06-10' },
    { id: 'first_cert', label: 'Primer certificado', desc: 'Obtuvo su primer certificado oficial DGA', icon: Award, color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/20', earned: true, earnedAt: '2026-06-10' },
    { id: 'simulator_ace', label: 'As del simulador', desc: 'Completó una simulación con 90% o más', icon: Monitor, color: 'text-violet-500 bg-violet-50 dark:bg-violet-900/20', earned: true, earnedAt: '2026-06-29' },
    { id: 'weekly_streak', label: 'Racha semanal', desc: 'Accedió a la plataforma 5 días seguidos', icon: TrendingUp, color: 'text-rose-500 bg-rose-50 dark:bg-rose-900/20', earned: true, earnedAt: '2026-06-29' },
    { id: 'habilitado', label: 'Colaborador Habilitado', desc: 'Obtuvo el estado "Habilitado" tras completar la Inducción', icon: Shield, color: 'text-dga-blue bg-blue-50 dark:bg-blue-900/20', earned: true, earnedAt: '2026-06-10' },
    { id: 'all_courses', label: 'Formación completa', desc: 'Completó los 6 cursos del programa DGA', icon: Target, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20', earned: false },
    { id: 'top3', label: 'Top 3 del programa', desc: 'Alcanzó el top 3 en el ranking general', icon: Trophy, color: 'text-amber-600 bg-amber-50 dark:bg-amber-900/20', earned: false },
  ],
};

const LEADERBOARD = [
  { rank: 1, name: 'Roberto Castillo', area: 'Aforo Técnico', points: 2180, avatar: 'RC' },
  { rank: 2, name: 'Carlos Méndez', area: 'Aforo', points: 1950, avatar: 'CM' },
  { rank: 3, name: 'Pedro Herrera', area: 'Serv. Contribuyente', points: 1760, avatar: 'PH' },
  { rank: 4, name: 'DGA 2026-0042', area: 'Aforo', points: 1420, avatar: 'MG', isMe: true },
  { rank: 5, name: 'Miguel Batista', area: 'Exportación', points: 1380, avatar: 'MB' },
];

const LEVEL_THRESHOLDS = [0, 300, 700, 1300, 2000, 3000];
const LEVEL_NAMES = ['Novato', 'Aprendiz', 'Practicante', 'Inspector', 'Especialista', 'Maestro Aduanal'];

function getLevelProgress(points: number, level: number) {
  const current = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const next = LEVEL_THRESHOLDS[level] ?? points;
  return Math.min(100, Math.round(((points - current) / (next - current)) * 100));
}

/* ─── Points widget (compact, for Dashboard sidebar) ───────────────────── */
export function GamificationWidget({ data = DEMO_GAMIFICATION }: { data?: UserGamification }) {
  const progress = getLevelProgress(data.points, data.level);
  const nextThreshold = LEVEL_THRESHOLDS[data.level] ?? data.points;

  return (
    <div className="card p-4">
      <div className="flex items-center gap-2 mb-3">
        <Star className="w-4 h-4 text-amber-500" />
        <span className="section-title">Puntos y Nivel</span>
        <span className="ml-auto text-2xs text-slate-400 dark:text-slate-500">Ranking #{data.rank}/{data.rankTotal}</span>
      </div>

      {/* Level + Points */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-12 h-12 rounded-full border-4 border-amber-400 flex items-center justify-center bg-amber-50 dark:bg-amber-900/20 flex-shrink-0">
          <span className="text-lg font-bold text-amber-600 dark:text-amber-400">{data.level}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">{LEVEL_NAMES[data.level - 1]}</span>
            <span className="text-xs font-bold text-amber-600 dark:text-amber-400">{data.points.toLocaleString()} pts</span>
          </div>
          <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-2xs text-slate-400 dark:text-slate-500 mt-0.5">
            {nextThreshold - data.points} pts para nivel {data.level + 1}
          </div>
        </div>
      </div>

      {/* Streak */}
      <div className="flex items-center gap-1.5 text-xs text-rose-600 dark:text-rose-400 mb-3">
        <Zap className="w-3.5 h-3.5" />
        <span><strong>{data.weeklyStreak}</strong> días de racha esta semana</span>
      </div>

      {/* Recent badges */}
      <div className="border-t border-dga-border dark:border-dga-border-dark pt-3">
        <div className="text-2xs text-slate-500 dark:text-slate-400 mb-2 font-semibold uppercase tracking-wide">Insignias recientes</div>
        <div className="flex gap-2 flex-wrap">
          {data.badges.filter((b) => b.earned).slice(0, 4).map((badge) => {
            const Icon = badge.icon;
            return (
              <div key={badge.id} title={badge.label} className={`w-8 h-8 rounded-full flex items-center justify-center ${badge.color} cursor-default`}>
                <Icon className="w-4 h-4" />
              </div>
            );
          })}
          {data.badges.filter((b) => b.earned).length > 4 && (
            <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-2xs font-bold text-slate-500 dark:text-slate-400">
              +{data.badges.filter((b) => b.earned).length - 4}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Full gamification panel (for Profile / Reports) ──────────────────── */
export function GamificationPanel({ data = DEMO_GAMIFICATION }: { data?: UserGamification }) {
  const progress = getLevelProgress(data.points, data.level);
  const nextThreshold = LEVEL_THRESHOLDS[data.level] ?? data.points;

  return (
    <div className="space-y-5">
      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: 'Puntos totales', value: data.points.toLocaleString(), icon: Star, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
          { label: 'Nivel actual', value: `Nv. ${data.level} — ${LEVEL_NAMES[data.level - 1]}`, icon: TrendingUp, color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { label: 'Ranking programa', value: `#${data.rank} de ${data.rankTotal}`, icon: Trophy, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { label: 'Racha activa', value: `${data.weeklyStreak} días`, icon: Zap, color: 'text-rose-600 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-900/20' },
        ].map((s) => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${s.bg}`}>
              <s.icon className={`w-4 h-4 ${s.color}`} />
            </div>
            <div>
              <div className={`text-sm font-bold ${s.color}`}>{s.value}</div>
              <div className="text-2xs text-slate-400 dark:text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Level progress */}
      <div className="card p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-14 h-14 rounded-full border-4 border-amber-400 flex items-center justify-center bg-amber-50 dark:bg-amber-900/20 flex-shrink-0">
            <span className="text-xl font-bold text-amber-600 dark:text-amber-400">{data.level}</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                Nivel {data.level}: {LEVEL_NAMES[data.level - 1]}
              </span>
              <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">{data.points.toLocaleString()} / {nextThreshold.toLocaleString()} pts</span>
            </div>
            <div className="h-3 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-amber-400 to-amber-600 rounded-full transition-all" style={{ width: `${progress}%` }} />
            </div>
            <div className="flex justify-between text-2xs text-slate-400 dark:text-slate-500 mt-1">
              <span>{LEVEL_NAMES[data.level - 1]}</span>
              <span>{nextThreshold - data.points} pts para "{LEVEL_NAMES[data.level]}"</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-6 gap-1 mt-4">
          {LEVEL_NAMES.map((name, i) => (
            <div key={name} className={`text-center ${i < data.level ? 'opacity-100' : 'opacity-30'}`}>
              <div className={`h-1.5 rounded-full mx-0.5 mb-1 ${i < data.level ? 'bg-amber-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
              <div className="text-2xs text-slate-400 dark:text-slate-500 truncate">{name}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Badges */}
        <div className="card-section">
          <div className="card-header">
            <span className="section-title">Insignias</span>
            <span className="badge badge-yellow">{data.badges.filter((b) => b.earned).length}/{data.badges.length} obtenidas</span>
          </div>
          <div className="p-4 grid grid-cols-2 gap-3">
            {data.badges.map((badge) => {
              const Icon = badge.icon;
              return (
                <div key={badge.id} className={`flex items-start gap-3 p-3 rounded-lg border ${badge.earned ? 'border-transparent bg-slate-50 dark:bg-slate-800/50' : 'border-dashed border-slate-200 dark:border-slate-700 opacity-50'}`}>
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${badge.earned ? badge.color : 'bg-slate-100 dark:bg-slate-800'}`}>
                    {badge.earned ? <Icon className="w-4 h-4" /> : <Lock className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 leading-tight">{badge.label}</div>
                    <div className="text-2xs text-slate-400 dark:text-slate-500 leading-tight mt-0.5">{badge.desc}</div>
                    {badge.earnedAt && <div className="text-2xs text-emerald-500 mt-0.5">{badge.earnedAt}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Leaderboard */}
        <div className="card-section">
          <div className="card-header">
            <span className="section-title">Ranking del Programa</span>
            <span className="badge badge-blue">Top 5</span>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {LEADERBOARD.map((entry) => (
              <div key={entry.rank} className={`px-4 py-3 flex items-center gap-3 ${entry.isMe ? 'bg-dga-blue-muted dark:bg-blue-900/10' : ''}`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                  entry.rank === 1 ? 'bg-amber-400 text-white' :
                  entry.rank === 2 ? 'bg-slate-300 text-slate-700' :
                  entry.rank === 3 ? 'bg-amber-700/60 text-white' :
                  'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400'
                }`}>
                  {entry.rank <= 3 ? <Trophy className="w-3.5 h-3.5" /> : entry.rank}
                </div>
                <div className="w-8 h-8 rounded-full bg-dga-blue flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                  {entry.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className={`text-xs font-semibold truncate ${entry.isMe ? 'text-dga-blue dark:text-blue-400' : 'text-slate-700 dark:text-slate-200'}`}>
                    {entry.name} {entry.isMe && '(Tú)'}
                  </div>
                  <div className="text-2xs text-slate-400 dark:text-slate-500">{entry.area}</div>
                </div>
                <div className="text-xs font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
                  <Star className="w-3 h-3" />{entry.points.toLocaleString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
