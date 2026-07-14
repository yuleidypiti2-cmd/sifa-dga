import { useEffect, useState } from 'react';
import {
  ArrowLeft, Container, Lock, Unlock, CheckCircle, AlertTriangle,
  RotateCcw, ClipboardCheck, ShieldAlert, Info,
} from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { useToast } from '../components/Toast';
import { useAntiCopyKeys } from '../lib/useAntiCopyKeys';

/* ══════════════════════════════════════════════════════════════════════════
   SIMULADOR: VERIFICACIÓN FÍSICA — apertura de contenedor e inspección
   de carga. El practicante abre el contenedor y marca cada bulto como
   "Normal" o "Irregularidad detectada"; dejar pasar una irregularidad
   real dispara una alerta inmediata (no bloqueante).
══════════════════════════════════════════════════════════════════════════ */

interface CargoItem {
  id: string;
  label: string;           // ej. "Caja 3 — Electrodomésticos"
  hasIrregularity: boolean; // dato real, no visible al usuario
  description?: string;     // detalle de la irregularidad si aplica
}

// ⚠️ DATOS DE EJEMPLO — reemplazar con el caso real cuando esté disponible
// Cada CASE_N_ITEMS puede vivir en su propio array para agregar más
// escenarios después sin tocar la lógica del componente.
const CASE_1_ITEMS: CargoItem[] = [
  { id: '1', label: 'Caja 1 — Textiles', hasIrregularity: false },
  { id: '2', label: 'Caja 2 — Electrónicos', hasIrregularity: true,
    description: 'Peso no coincide con el manifiesto de carga.' },
  { id: '3', label: 'Caja 3 — Repuestos automotrices', hasIrregularity: false },
  { id: '4', label: 'Caja 4 — Empaque con sello roto', hasIrregularity: true,
    description: 'Sello de seguridad alterado — posible apertura previa.' },
  { id: '5', label: 'Caja 5 — Calzado', hasIrregularity: false },
  { id: '6', label: 'Caja 6 — Juguetes', hasIrregularity: true,
    description: 'Empaque no coincide con la descripción declarada en factura.' },
  { id: '7', label: 'Caja 7 — Herramientas', hasIrregularity: false },
  { id: '8', label: 'Caja 8 — Panel falso en el piso', hasIrregularity: true,
    description: 'Compartimiento oculto detectado durante la inspección visual.' },
];

type Mark = 'normal' | 'irregularity';

export default function SimuladorVerificacionFisica({ onBack }: { onBack?: () => void }) {
  const [opened, setOpened] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [showSummary, setShowSummary] = useState(false);
  const { showToast, toast } = useToast();

  useAntiCopyKeys(true);

  useEffect(() => {
    if (!opened) return;
    const t = setTimeout(() => setShowGrid(true), 650);
    return () => clearTimeout(t);
  }, [opened]);

  useEffect(() => {
    if (opened && !showSummary && Object.keys(marks).length === CASE_1_ITEMS.length) {
      setShowSummary(true);
    }
  }, [marks, opened, showSummary]);

  const openContainer = () => setOpened(true);

  const markItem = (item: CargoItem, mark: Mark) => {
    setMarks((prev) => ({ ...prev, [item.id]: mark }));
    if (mark === 'normal' && item.hasIrregularity) {
      showToast('Irregularidad no detectada', 'error');
    }
  };

  const resetCase = () => {
    setOpened(false);
    setShowGrid(false);
    setMarks({});
    setShowSummary(false);
  };

  const totalIrregularities = CASE_1_ITEMS.filter((i) => i.hasIrregularity).length;
  const detected = CASE_1_ITEMS.filter((i) => i.hasIrregularity && marks[i.id] === 'irregularity').length;
  const missed = CASE_1_ITEMS.filter((i) => i.hasIrregularity && marks[i.id] !== 'irregularity');
  const score = totalIrregularities === 0 ? 100 : Math.round((detected / totalIrregularities) * 100);
  const reviewedCount = Object.keys(marks).length;

  return (
    <div className="animate-fade-in" onContextMenu={(e) => e.preventDefault()}>
      {toast}
      <div className="page-header no-print">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Simuladores
          </button>
          <Breadcrumb items={[{ label: 'Simuladores', onClick: onBack }, { label: 'Verificación Física' }]} />
          <h1 className="page-title mt-1">Simulador de Verificación Física</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Abra el contenedor e inspeccione cada bulto en busca de irregularidades.
          </p>
        </div>
      </div>

      <div className="p-5 max-w-3xl mx-auto space-y-5">
        {!showSummary && (
          <div className="alert alert-info flex items-start gap-2">
            <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              Marque cada bulto como <strong>Normal</strong> o <strong>Irregularidad detectada</strong>.
              Si deja pasar una irregularidad real, verá una alerta de inmediato — puede continuar
              revisando el resto de la carga.
            </div>
          </div>
        )}

        {!showSummary && (
          <ContainerIllustration opened={opened} onOpen={openContainer} />
        )}

        {opened && showGrid && !showSummary && (
          <div className="card-section animate-fade-in">
            <div className="card-header">
              <div className="flex items-center gap-2">
                <ClipboardCheck className="w-4 h-4 text-dga-blue" />
                <span className="section-title">Carga del contenedor</span>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {reviewedCount} / {CASE_1_ITEMS.length} revisadas
              </span>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {CASE_1_ITEMS.map((item) => (
                <CargoItemCard key={item.id} item={item} mark={marks[item.id]} onMark={markItem} />
              ))}
            </div>
            <div className="px-5 pb-5 flex justify-end">
              <button onClick={() => setShowSummary(true)} className="btn btn-primary btn-sm gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5" /> Finalizar inspección
              </button>
            </div>
          </div>
        )}

        {showSummary && (
          <SummaryPanel
            total={totalIrregularities}
            detected={detected}
            missed={missed}
            score={score}
            onReset={resetCase}
          />
        )}
      </div>
    </div>
  );
}

/* ─── Ilustración del contenedor (cerrado / abriéndose) ─────────────────── */
function ContainerIllustration({ opened, onOpen }: { opened: boolean; onOpen: () => void }) {
  return (
    <div className="card p-6 flex flex-col items-center gap-4">
      <div className="relative w-full max-w-sm h-48 rounded-lg overflow-hidden border-4 border-slate-700 bg-slate-900 shadow-card-lg">
        {/* Interior — visible una vez las puertas se abren */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 text-slate-400">
          <Container className="w-10 h-10 opacity-60" />
          <span className="text-2xs uppercase tracking-wide">Interior del contenedor</span>
        </div>

        {/* Puerta izquierda */}
        <div
          className={`absolute inset-y-0 left-0 w-1/2 bg-gradient-to-br from-dga-blue to-dga-blue-light border-r-2 border-slate-900/50 transition-transform duration-700 ease-in-out flex items-center justify-end pr-2 ${
            opened ? '-translate-x-full' : 'translate-x-0'
          }`}
        >
          <DoorPanel />
        </div>

        {/* Puerta derecha */}
        <div
          className={`absolute inset-y-0 right-0 w-1/2 bg-gradient-to-bl from-dga-blue to-dga-blue-light border-l-2 border-slate-900/50 transition-transform duration-700 ease-in-out flex items-center justify-start pl-2 ${
            opened ? 'translate-x-full' : 'translate-x-0'
          }`}
        >
          <DoorPanel flip />
        </div>

        {/* Candado central — solo visible cerrado */}
        {!opened && (
          <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 flex items-center">
            <div className="w-8 h-8 rounded-full bg-slate-800 border-2 border-amber-400/70 flex items-center justify-center">
              <Lock className="w-4 h-4 text-amber-400" />
            </div>
          </div>
        )}
      </div>

      {!opened ? (
        <button onClick={onOpen} className="btn btn-primary gap-2">
          <Unlock className="w-4 h-4" /> Abrir contenedor
        </button>
      ) : (
        <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle className="w-3.5 h-3.5" /> Contenedor abierto
        </div>
      )}
    </div>
  );
}

function DoorPanel({ flip }: { flip?: boolean }) {
  return (
    <div className={`h-[85%] w-[92%] rounded border border-white/15 ${flip ? 'text-right' : ''}`}>
      <div className="h-full w-full flex flex-col justify-between py-3 px-2 opacity-80">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-px w-full bg-white/25" />
        ))}
      </div>
    </div>
  );
}

/* ─── Tarjeta de bulto individual ────────────────────────────────────────── */
function CargoItemCard({
  item, mark, onMark,
}: {
  item: CargoItem;
  mark?: Mark;
  onMark: (item: CargoItem, mark: Mark) => void;
}) {
  const reviewed = mark !== undefined;
  return (
    <div
      className={`rounded-lg border-2 p-3 transition-colors ${
        reviewed
          ? mark === 'irregularity'
            ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/20'
            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40'
          : 'border-dga-border dark:border-slate-600'
      }`}
    >
      <div className="flex items-center gap-2 mb-2.5">
        <Container className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200 select-none">{item.label}</span>
      </div>
      <div className="flex gap-2">
        <button
          onClick={() => onMark(item, 'normal')}
          className={`flex-1 text-xs font-semibold py-1.5 rounded-md border transition-colors ${
            mark === 'normal'
              ? 'bg-emerald-100 border-emerald-400 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300'
              : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-emerald-300'
          }`}
        >
          Normal
        </button>
        <button
          onClick={() => onMark(item, 'irregularity')}
          className={`flex-1 text-xs font-semibold py-1.5 rounded-md border transition-colors ${
            mark === 'irregularity'
              ? 'bg-amber-100 border-amber-400 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'
              : 'border-slate-200 dark:border-slate-600 text-slate-500 dark:text-slate-400 hover:border-amber-300'
          }`}
        >
          Irregularidad detectada
        </button>
      </div>
    </div>
  );
}

/* ─── Resumen final ──────────────────────────────────────────────────────── */
function SummaryPanel({
  total, detected, missed, score, onReset,
}: {
  total: number; detected: number; missed: CargoItem[]; score: number; onReset: () => void;
}) {
  const passed = score >= 70;
  return (
    <div className="card-section animate-fade-in">
      <div className="card-header">
        <div className="flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-dga-blue" />
          <span className="section-title">Resumen de la inspección</span>
        </div>
      </div>
      <div className="p-5 space-y-5">
        <div className="flex items-center gap-4">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 ${
            passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                   : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          }`}>
            {score}%
          </div>
          <div>
            <div className={`text-lg font-bold ${passed ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
              {passed ? 'Inspección satisfactoria' : 'Inspección con irregularidades sin detectar'}
            </div>
            <div className="text-sm text-slate-500 dark:text-slate-400">
              Detectó {detected} de {total} irregularidades reales presentes en la carga.
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-slate-800 dark:text-slate-100">{total}</div>
            <div className="text-2xs text-slate-500 dark:text-slate-400">Irregularidades reales</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{detected}</div>
            <div className="text-2xs text-slate-500 dark:text-slate-400">Detectadas correctamente</div>
          </div>
          <div className="card p-3 text-center">
            <div className="text-lg font-bold text-red-600 dark:text-red-400">{missed.length}</div>
            <div className="text-2xs text-slate-500 dark:text-slate-400">Dejadas pasar</div>
          </div>
        </div>

        {missed.length > 0 && (
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 uppercase tracking-wide">
              Irregularidades no detectadas
            </div>
            {missed.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/30 rounded-lg px-3 py-2"
              >
                <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium">{item.label}</div>
                  {item.description && <div className="text-xs italic mt-0.5">{item.description}</div>}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
          <button onClick={onReset} className="btn btn-secondary gap-2">
            <RotateCcw className="w-4 h-4" /> Reiniciar caso
          </button>
        </div>
      </div>
    </div>
  );
}
