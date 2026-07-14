import { useState } from 'react';
import {
  ArrowLeft, CheckCircle, PlayCircle, FileText, Monitor, BookOpen,
  ChevronDown, ChevronUp, RotateCcw, BadgeCheck, Lock,
} from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import {
  INDUCTION_TOPICS, INDUCTION_QUIZ, PASSING_SCORE,
  useInductionStatus,
  type GlossaryTerm,
} from '../lib/induction';

const FORMAT_ICON = { Video: PlayCircle, Documento: FileText, Simulación: Monitor } as const;

type View = 'lessons' | 'quiz' | 'result';

export default function Induction({ onBack }: { onBack?: () => void }) {
  const { completed, lastScore, complete, reset } = useInductionStatus();
  const [view, setView] = useState<View>('lessons');
  const [openTopic, setOpenTopic] = useState<string | null>('bienvenida');
  const [readTopics, setReadTopics] = useState<Set<string>>(new Set(completed ? INDUCTION_TOPICS.map(t => t.id) : []));
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [score, setScore] = useState<number | null>(null);

  const allRead = readTopics.size === INDUCTION_TOPICS.length;

  const markRead = (id: string) => {
    setReadTopics(prev => new Set(prev).add(id));
  };

  const submitQuiz = () => {
    const correct = INDUCTION_QUIZ.filter(q => answers[q.id] === q.correctIndex).length;
    const pct = Math.round((correct / INDUCTION_QUIZ.length) * 100);
    setScore(pct);
    complete(pct);
    setView('result');
  };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          {onBack && (
            <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
              <ArrowLeft className="w-4 h-4" /> Volver
            </button>
          )}
          <Breadcrumb items={[{ label: 'Inicio', onClick: onBack }, { label: 'Inducción General DGA' }]} />
          <h1 className="page-title mt-1">Inducción General DGA — Parte A</h1>
        </div>
        <span className={`badge ${completed ? 'badge-green' : 'badge-yellow'}`}>
          {completed ? 'Completada' : 'Obligatoria — Pendiente'}
        </span>
      </div>

      <div className="p-5 max-w-3xl mx-auto space-y-5">
        {completed && view === 'lessons' && (
          <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50 p-4 flex items-start gap-3">
            <BadgeCheck className="w-5 h-5 text-emerald-700 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-bold text-emerald-800">
                Ya completaste la Inducción General{lastScore !== null ? ` — calificación ${lastScore}%` : ''}
              </div>
              <div className="text-xs text-emerald-700">
                Tienes acceso habilitado a los módulos de Parte B (Aforo, Despacho, Exportación, Zona Franca, Servicio al Contribuyente, etc.).
              </div>
            </div>
            <button onClick={reset} className="btn btn-sm bg-white border border-emerald-300 text-emerald-700 hover:bg-emerald-100 flex-shrink-0 text-xs gap-1.5">
              <RotateCcw className="w-3.5 h-3.5" /> Repetir inducción
            </button>
          </div>
        )}

        {view === 'lessons' && (
          <>
            <div className="card-section">
              <div className="card-header">
                <span className="section-title">Parte A — Contenido general ({INDUCTION_TOPICS.length} temas)</span>
                <span className="text-xs text-slate-500">{readTopics.size}/{INDUCTION_TOPICS.length} revisados</span>
              </div>
              <div className="divide-y divide-slate-100">
                {INDUCTION_TOPICS.map((topic, i) => {
                  const Icon = FORMAT_ICON[topic.format];
                  const isOpen = openTopic === topic.id;
                  const isRead = readTopics.has(topic.id);
                  return (
                    <div key={topic.id}>
                      <button
                        onClick={() => {
                          setOpenTopic(isOpen ? null : topic.id);
                          markRead(topic.id);
                        }}
                        className="w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-slate-50 transition-colors"
                      >
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-2xs font-bold flex-shrink-0 ${isRead ? 'bg-emerald-500 text-white' : 'bg-dga-blue text-white'}`}>
                          {isRead ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                        </div>
                        <Icon className="w-4 h-4 text-slate-400 flex-shrink-0" />
                        <span className="flex-1 text-sm font-medium text-slate-700">{topic.title}</span>
                        <span className="badge badge-gray text-2xs flex-shrink-0">{topic.format}</span>
                        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pl-14 animate-fade-in">
                          <p className="text-sm text-slate-600 mb-3">{topic.summary}</p>
                          {topic.video_url !== undefined && <TopicVideo url={topic.video_url} />}
                          {topic.details && <TopicDetails items={topic.details} />}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                disabled={!allRead}
                onClick={() => setView('quiz')}
                className="btn btn-primary gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {allRead ? 'Iniciar evaluación final' : `Revisa los ${INDUCTION_TOPICS.length} temas para continuar`}
                {!allRead && <Lock className="w-4 h-4" />}
              </button>
            </div>
          </>
        )}

        {view === 'quiz' && (
          <QuizView
            answers={answers}
            onAnswer={(qid, idx) => setAnswers(prev => ({ ...prev, [qid]: idx }))}
            onSubmit={submitQuiz}
          />
        )}

        {view === 'result' && score !== null && (
          <ResultView
            score={score}
            onRetry={() => { setAnswers({}); setScore(null); setView('quiz'); }}
            onReview={() => { setView('lessons'); }}
          />
        )}
      </div>
    </div>
  );
}

/* ─── Reproductor de video del tema — reproduce en línea, sin descargar ──── */
function TopicVideo({ url }: { url: string }) {
  const [failed, setFailed] = useState(false);

  if (!url || failed) {
    return (
      <div className="card p-6 flex flex-col items-center justify-center text-center gap-1.5 mb-3" style={{ aspectRatio: '16/9' }}>
        <PlayCircle className="w-8 h-8 text-slate-300" />
        <p className="text-sm font-medium text-slate-500">Video próximamente</p>
        <p className="text-xs text-slate-400">Este video aún no ha sido publicado.</p>
      </div>
    );
  }

  return (
    <video
      key={url}
      controls
      preload="metadata"
      className="w-full rounded-lg mb-3 bg-black"
      style={{ aspectRatio: '16/9' }}
      onError={() => setFailed(true)}
    >
      <source src={url} type="video/mp4" />
      Tu navegador no soporta la reproducción de este video.
    </video>
  );
}

/* ─── Puntos clave de un tema (términos, conceptos o pasos) ─────────────── */
function TopicDetails({ items }: { items: GlossaryTerm[] }) {
  return (
    <div className="card p-4 space-y-3">
      <div className="text-xs font-semibold text-slate-600 uppercase tracking-wide flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5" /> Puntos clave
      </div>
      {items.map((t) => (
        <div key={t.term} className="text-sm">
          <span className="font-bold text-slate-800">{t.term}: </span>
          <span className="text-slate-600">{t.detail}</span>
        </div>
      ))}
    </div>
  );
}

/* ─── Evaluación final ───────────────────────────────────────────────────── */
function QuizView({
  answers, onAnswer, onSubmit,
}: {
  answers: Record<string, number>;
  onAnswer: (qid: string, idx: number) => void;
  onSubmit: () => void;
}) {
  const allAnswered = INDUCTION_QUIZ.every(q => answers[q.id] !== undefined);
  return (
    <div className="card-section">
      <div className="card-header">
        <span className="section-title">Evaluación final — Inducción General</span>
        <span className="text-xs text-slate-500">Mínimo {PASSING_SCORE}% para aprobar</span>
      </div>
      <div className="p-5 space-y-6">
        {INDUCTION_QUIZ.map((q, i) => (
          <div key={q.id}>
            <div className="text-sm font-semibold text-slate-800 mb-2">{i + 1}. {q.question}</div>
            <div className="space-y-1.5">
              {q.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => onAnswer(q.id, idx)}
                  className={`w-full text-left text-sm px-3 py-2 rounded-lg border transition-colors ${
                    answers[q.id] === idx
                      ? 'border-dga-blue bg-blue-50 text-blue-800 font-medium'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="pt-2 border-t border-slate-100 flex justify-end">
          <button
            disabled={!allAnswered}
            onClick={onSubmit}
            className="btn btn-primary disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {allAnswered ? 'Enviar evaluación' : `Responde las ${INDUCTION_QUIZ.length} preguntas`}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ─── Resultado ──────────────────────────────────────────────────────────── */
function ResultView({ score, onRetry, onReview }: { score: number; onRetry: () => void; onReview: () => void }) {
  const passed = score >= PASSING_SCORE;
  return (
    <div className="card-section">
      <div className="p-8 text-center space-y-4">
        <div className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center text-2xl font-bold ${
          passed ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
        }`}>
          {score}%
        </div>
        <div>
          <div className={`text-lg font-bold ${passed ? 'text-emerald-800' : 'text-red-800'}`}>
            {passed ? '¡Inducción General aprobada!' : 'No alcanzaste el mínimo requerido'}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {passed
              ? 'Certificado de Inducción emitido. Ya tienes acceso a los módulos de Parte B por área operativa.'
              : `Necesitas al menos ${PASSING_SCORE}% para aprobar. Repasa los temas y vuelve a intentarlo.`}
          </p>
        </div>
        <div className="flex justify-center gap-3">
          {!passed && (
            <button onClick={onReview} className="btn btn-secondary">Repasar temas</button>
          )}
          <button onClick={onRetry} className="btn btn-primary gap-2">
            <RotateCcw className="w-4 h-4" /> {passed ? 'Repetir evaluación' : 'Intentar de nuevo'}
          </button>
        </div>
      </div>
    </div>
  );
}
