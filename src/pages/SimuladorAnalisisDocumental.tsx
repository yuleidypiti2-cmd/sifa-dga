import React, { useState } from 'react';
import {
  ArrowLeft, FileText, Package, ScrollText, CheckCircle, AlertTriangle,
  RotateCcw, ShieldAlert, Info, FileSearch,
} from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { useToast } from '../components/Toast';

/* ══════════════════════════════════════════════════════════════════════════
   SIMULADOR: ANÁLISIS DE DOCUMENTOS DE AFORO
   El practicante recibe una declaración, un BL, una factura comercial y un
   packing list de un expediente, y debe determinar si el expediente está
   conforme o si hay una discrepancia — y en qué documento está.
   Campos clave enseñados:
     - BL: número de BL, peso, consignatario (debe coincidir con la declaración)
     - Factura: valor de mercancía, descripción, peso, cantidad
     - Packing list: peso, cantidad, bultos
   Elegir mal el documento responsable dispara una alerta que indica en qué
   documento estaba realmente el error (o si en realidad estaba conforme).
══════════════════════════════════════════════════════════════════════════ */

type DocKey = 'bl' | 'factura' | 'packing';
type Verdict = DocKey | 'conforme';

interface CaseDoc {
  id: string;
  declaracion: { importador: string; mercancia: string; cantidadBultos: number; valorDeclarado: string };
  bl: { numero: string; consignatario: string; pesoKg: number; descripcion: string };
  factura: { valor: string; descripcion: string; pesoKg: number; cantidadBultos: number };
  packing: { pesoKg: number; cantidadBultos: number };
  verdict: Verdict;
  explanation: string;
}

const CASES: CaseDoc[] = [
  {
    id: 'caso-1',
    declaracion: { importador: 'Repuestos del Caribe SRL', mercancia: 'Repuestos de vehículos', cantidadBultos: 320, valorDeclarado: 'US$ 8,000' },
    bl: { numero: 'MAEU-2026-88213', consignatario: 'Repuestos del Caribe SRL', pesoKg: 4850, descripcion: 'Repuestos de vehículos' },
    factura: { valor: 'US$ 8,000', descripcion: 'Repuestos de vehículos', pesoKg: 4850, cantidadBultos: 320 },
    packing: { pesoKg: 4850, cantidadBultos: 320 },
    verdict: 'conforme',
    explanation: 'Todos los documentos coinciden entre sí: peso, cantidad de bultos, descripción y consignatario/importador. El expediente está conforme.',
  },
  {
    id: 'caso-2',
    declaracion: { importador: 'Importadora del Caribe S.A.', mercancia: 'Teléfonos celulares', cantidadBultos: 40, valorDeclarado: 'US$ 12,400' },
    bl: { numero: 'HLCU-2026-40217', consignatario: 'Importadora del Caribe S.A.', pesoKg: 620, descripcion: 'Teléfonos celulares' },
    factura: { valor: 'US$ 12,400', descripcion: 'Teléfonos celulares', pesoKg: 610, cantidadBultos: 40 },
    packing: { pesoKg: 620, cantidadBultos: 40 },
    verdict: 'factura',
    explanation: 'El peso en la factura comercial (610 kg) no coincide con el peso del BL (620 kg) ni con el packing list (620 kg). La discrepancia está en la factura.',
  },
  {
    id: 'caso-3',
    declaracion: { importador: 'TextilExport ZF', mercancia: 'Materia prima textil', cantidadBultos: 150, valorDeclarado: 'US$ 5,300' },
    bl: { numero: 'COSU-2026-11029', consignatario: 'TextilExport ZF', pesoKg: 2100, descripcion: 'Materia prima textil' },
    factura: { valor: 'US$ 5,300', descripcion: 'Materia prima textil', pesoKg: 2100, cantidadBultos: 150 },
    packing: { pesoKg: 2100, cantidadBultos: 145 },
    verdict: 'packing',
    explanation: 'El packing list declara 145 bultos, pero el BL y la factura coinciden en 150 bultos. La discrepancia está en el packing list.',
  },
  {
    id: 'caso-4',
    declaracion: { importador: 'Cacao Dominicano SRL', mercancia: 'Cacao orgánico', cantidadBultos: 200, valorDeclarado: 'US$ 9,800' },
    bl: { numero: 'MSCU-2026-77410', consignatario: 'Distribuidora Caribeña EIRL', pesoKg: 3000, descripcion: 'Cacao orgánico' },
    factura: { valor: 'US$ 9,800', descripcion: 'Cacao orgánico', pesoKg: 3000, cantidadBultos: 200 },
    packing: { pesoKg: 3000, cantidadBultos: 200 },
    verdict: 'bl',
    explanation: 'El consignatario del BL ("Distribuidora Caribeña EIRL") no coincide con el importador de la declaración ("Cacao Dominicano SRL"). La discrepancia está en el BL.',
  },
];

const VERDICT_LABEL: Record<Verdict, string> = {
  conforme: 'Conforme — sin discrepancias',
  bl: 'Discrepancia en el BL',
  factura: 'Discrepancia en la Factura Comercial',
  packing: 'Discrepancia en el Packing List',
};

export default function SimuladorAnalisisDocumental({ onBack }: { onBack?: () => void }) {
  const [idx, setIdx] = useState(0);
  const [choice, setChoice] = useState<Verdict | null>(null);
  const [results, setResults] = useState<{ correct: boolean }[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const { showToast, toast } = useToast();

  const current = CASES[idx];
  const answered = choice !== null;

  const submit = () => {
    if (!choice) return;
    const correct = choice === current.verdict;
    setResults((prev) => [...prev, { correct }]);
    if (correct) {
      showToast('Correcto — evaluación acertada', 'success');
    } else {
      showToast(
        current.verdict === 'conforme'
          ? 'Error: el expediente en realidad estaba conforme, no había discrepancia'
          : `Error: la discrepancia real estaba en ${VERDICT_LABEL[current.verdict].replace('Discrepancia en ', '')}, no donde marcaste`,
        'error'
      );
    }
  };

  const next = () => {
    if (idx + 1 >= CASES.length) {
      setShowSummary(true);
    } else {
      setIdx((i) => i + 1);
      setChoice(null);
    }
  };

  const resetAll = () => {
    setIdx(0); setChoice(null); setResults([]); setShowSummary(false);
  };

  const score = results.length ? Math.round((results.filter(r => r.correct).length / results.length) * 100) : 0;

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header no-print">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Aforo
          </button>
          <Breadcrumb items={[{ label: 'Aforo', onClick: onBack }, { label: 'Análisis de Documentos' }]} />
          <h1 className="page-title mt-1">Análisis de Documentos de Aforo</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Revisa la declaración, el BL, la factura comercial y el packing list. Determina si el expediente está conforme o dónde está la discrepancia.
          </p>
        </div>
      </div>

      <div className="p-5 max-w-3xl mx-auto space-y-5">
        {!showSummary ? (
          <>
            <div className="alert alert-info flex items-start gap-2">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                Caso {idx + 1} de {CASES.length}. Compara los 4 documentos: en el BL revisa <strong>número, peso y consignatario</strong>
                (debe coincidir con el importador de la declaración); en la factura revisa <strong>valor, descripción, peso y cantidad</strong>.
              </div>
            </div>

            <div className="card p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                <FileSearch className="w-3.5 h-3.5" /> Declaración de mercancías
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <Field label="Importador" value={current.declaracion.importador} />
                <Field label="Mercancía" value={current.declaracion.mercancia} />
                <Field label="Bultos declarados" value={String(current.declaracion.cantidadBultos)} />
                <Field label="Valor declarado" value={current.declaracion.valorDeclarado} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <DocCard icon={ScrollText} title="BL (Conocimiento de Embarque)" accent="blue">
                <Field label="Número de BL" value={current.bl.numero} />
                <Field label="Consignatario" value={current.bl.consignatario} />
                <Field label="Peso" value={`${current.bl.pesoKg} kg`} />
                <Field label="Descripción" value={current.bl.descripcion} />
              </DocCard>
              <DocCard icon={FileText} title="Factura Comercial" accent="amber">
                <Field label="Valor" value={current.factura.valor} />
                <Field label="Descripción" value={current.factura.descripcion} />
                <Field label="Peso" value={`${current.factura.pesoKg} kg`} />
                <Field label="Cantidad de bultos" value={String(current.factura.cantidadBultos)} />
              </DocCard>
              <DocCard icon={Package} title="Packing List" accent="emerald">
                <Field label="Peso" value={`${current.packing.pesoKg} kg`} />
                <Field label="Cantidad de bultos" value={String(current.packing.cantidadBultos)} />
              </DocCard>
            </div>

            <div className="card-section">
              <div className="card-header">
                <span className="section-title">Tu evaluación</span>
              </div>
              <div className="p-4 grid grid-cols-2 gap-2">
                {(['conforme', 'bl', 'factura', 'packing'] as Verdict[]).map((v) => (
                  <button
                    key={v}
                    disabled={answered}
                    onClick={() => setChoice(v)}
                    className={`text-left text-sm px-3 py-2.5 rounded-lg border transition-colors disabled:cursor-not-allowed ${
                      choice === v
                        ? (v === current.verdict ? 'border-emerald-400 bg-emerald-100 text-emerald-800 font-medium' : 'border-red-400 bg-red-100 text-red-800 font-medium')
                        : answered && v === current.verdict
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {VERDICT_LABEL[v]}
                  </button>
                ))}
              </div>

              {answered && (
                <div className={`mx-4 mb-4 p-3 rounded-lg text-sm flex items-start gap-2 ${
                  choice === current.verdict ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-red-50 text-red-800 border border-red-200'
                }`}>
                  {choice === current.verdict
                    ? <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    : <AlertTriangle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
                  <span>{current.explanation}</span>
                </div>
              )}

              <div className="px-4 pb-4 flex justify-end gap-2">
                {!answered ? (
                  <button disabled={!choice} onClick={submit} className="btn btn-primary btn-sm disabled:opacity-40">
                    Evaluar expediente
                  </button>
                ) : (
                  <button onClick={next} className="btn btn-primary btn-sm">
                    {idx + 1 >= CASES.length ? 'Ver resumen' : 'Siguiente expediente'}
                  </button>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="card-section animate-fade-in">
            <div className="card-header">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-dga-blue" />
                <span className="section-title">Resumen del análisis documental</span>
              </div>
            </div>
            <div className="p-5 space-y-4">
              <div className="flex items-center gap-4">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold flex-shrink-0 ${
                  score >= 70 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                }`}>
                  {score}%
                </div>
                <div>
                  <div className={`text-lg font-bold ${score >= 70 ? 'text-emerald-800' : 'text-red-800'}`}>
                    {score >= 70 ? 'Análisis satisfactorio' : 'Necesitas reforzar el análisis documental'}
                  </div>
                  <div className="text-sm text-slate-500">
                    {results.filter(r => r.correct).length} de {results.length} expedientes evaluados correctamente.
                  </div>
                </div>
              </div>
              <button onClick={resetAll} className="btn btn-secondary gap-2">
                <RotateCcw className="w-4 h-4" /> Repetir ejercicio
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-2xs text-slate-400 uppercase tracking-wide">{label}</div>
      <div className="text-slate-700 font-medium">{value}</div>
    </div>
  );
}

function DocCard({
  icon: Icon, title, accent, children,
}: {
  icon: React.ElementType; title: string; accent: 'blue' | 'amber' | 'emerald'; children: React.ReactNode;
}) {
  const accentClass = {
    blue: 'border-t-blue-400 text-blue-700 bg-blue-50',
    amber: 'border-t-amber-400 text-amber-700 bg-amber-50',
    emerald: 'border-t-emerald-400 text-emerald-700 bg-emerald-50',
  }[accent];
  return (
    <div className={`card border-t-4 p-4 space-y-2 ${accentClass}`}>
      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide">
        <Icon className="w-3.5 h-3.5" /> {title}
      </div>
      <div className="space-y-1.5 text-sm">{children}</div>
    </div>
  );
}
