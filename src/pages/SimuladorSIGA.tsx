import React, { useState } from 'react';
import {
  ChevronRight, ChevronLeft, AlertCircle, CheckCircle, Info,
  FileText, Truck, Package, DollarSign, Paperclip, Send,
  RotateCcw, Building2, HelpCircle, Check, X, Lock, BookOpen, ArrowLeft,
  Search,
} from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { asset } from '../lib/media';
import { useAntiCopyKeys } from '../lib/useAntiCopyKeys';
import { shuffleWithCorrectIndex } from '../lib/shuffleOptions';
import SimuladorSIGACarga from './SimuladorSIGACarga';

/* ─── Anti-copia ──────────────────────────────────────────────────────────── */
const noCopy = (e: React.ClipboardEvent) => e.preventDefault();
const noCtx = (e: React.MouseEvent) => e.preventDefault();

/* ─── Types ────────────────────────────────────────────────────────────────── */
interface MCQ {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

/* ─── Constants ─────────────────────────────────────────────────────────────── */
const STEPS = [
  { id: 1, label: 'Régimen', icon: FileText,   shortDesc: 'Tipo de declaración' },
  { id: 2, label: 'Importador', icon: Building2, shortDesc: 'Datos del importador' },
  { id: 3, label: 'Transporte', icon: Truck,     shortDesc: 'Medio de transporte' },
  { id: 4, label: 'Mercancía', icon: Package,    shortDesc: 'Partida e item' },
  { id: 5, label: 'Valoración', icon: DollarSign, shortDesc: 'Valor en aduana' },
  { id: 6, label: 'Documentos', icon: Paperclip, shortDesc: 'Adjuntos requeridos' },
  { id: 7, label: 'Envío', icon: Send,          shortDesc: 'Liquidación y DUA' },
];

/* Hints shown in the right panel per step */
const HINTS: Record<number, { title: string; tips: string[] }> = {
  1: {
    title: 'Selección de Régimen Aduanero',
    tips: [
      'El régimen "Importación Definitiva" aplica para mercancías que permanecerán en el país.',
      'La aduana de destino debe coincidir con el puerto de arribo declarado en el BL.',
      'Error frecuente: seleccionar "Admisión Temporal" cuando la mercancía no será reexportada.',
    ],
  },
  2: {
    title: 'Datos del Importador / Consignatario',
    tips: [
      'El RNC en República Dominicana tiene el formato X-XX-XXXXX-X (9 dígitos más dígito verificador).',
      'El sistema SIGA valida el RNC contra el padrón de la DGII en tiempo real.',
      'Error frecuente: introducir el RNC sin guiones o con espacios.',
    ],
  },
  3: {
    title: 'Datos del Medio de Transporte',
    tips: [
      'El número de BL (Bill of Lading) es el identificador único del embarque. Generado por la naviera.',
      'El nombre del buque debe coincidir exactamente con el manifiesto de carga.',
      'Error frecuente: confundir el número de BL con el número de contendedor.',
    ],
  },
  4: {
    title: 'Descripción de Mercancías — Partida SA',
    tips: [
      'La partida arancelaria (SA) tiene el formato XXXX.XX.XX — 10 dígitos en el arancel dominicano.',
      'Las primeras 6 posiciones son el código HS (Sistema Armonizado, universal).',
      'Error frecuente: usar partidas de 4 dígitos o partidas de otro país.',
    ],
  },
  5: {
    title: 'Valoración Aduanera — Acuerdo OMC',
    tips: [
      'El valor CIF = FOB + Flete + Seguro. SIGA lo calcula automáticamente.',
      'El ITBIS (18%) y el arancel se aplican sobre el valor CIF convertido a DOP.',
      'Error frecuente: declarar valor FOB cuando el Incoterm pactado es CIF.',
    ],
  },
  6: {
    title: 'Documentos Requeridos',
    tips: [
      'Sin el BL y la Factura Comercial, la DUA no puede ser procesada.',
      'El Certificado de Origen es obligatorio para aplicar tasas preferenciales (DR-CAFTA, CARIFORUM).',
      'Error frecuente: adjuntar documentos vencidos o en idioma diferente al español sin traducción.',
    ],
  },
  7: {
    title: 'Liquidación y Envío de la DUA',
    tips: [
      'El número de DUA es asignado por el SIGA al momento del envío. Guárdelo.',
      'El pago de los impuestos puede realizarse en los bancos autorizados o en ventanilla DGA.',
      'Una vez enviada la DUA, el sistema asigna el canal de control (Verde, Naranja, Rojo).',
    ],
  },
};

/* ─── Preguntas de selección por paso ───────────────────────────────────────── */
const STEP_QUESTIONS: Record<number, MCQ[]> = {
  1: [
    {
      id: 's1q1',
      prompt: '¿Qué régimen aduanero corresponde a una mercancía que permanecerá de forma permanente en el país, sin reexportación?',
      options: [
        'Importación Definitiva (Código 10)',
        'Admisión Temporal para Perfeccionamiento Activo (Código 20)',
        'Depósito Aduanero (Código 70)',
        'Entrada a Zona Franca Industrial (Código 78)',
      ],
      correctIndex: 0,
      explanation: 'La Importación Definitiva (Código 10) es el régimen para mercancías que ingresan de forma permanente al territorio nacional.',
    },
    {
      id: 's1q2',
      prompt: 'La mercancía arriba al Puerto Multimodal Caucedo. ¿Cuál debe ser la aduana de despacho declarada?',
      options: ['Puerto Multimodal Caucedo (PMC)', 'Puerto de Haina Oriental', 'Aeropuerto Internacional Las Américas (AILA)', 'Aduana de Santiago — Manzana'],
      correctIndex: 0,
      explanation: 'La aduana de despacho debe coincidir con el puerto de arribo físico declarado en el BL.',
    },
  ],
  2: [
    {
      id: 's2q1',
      prompt: '¿Cuál es el formato correcto del RNC del importador/consignatario?',
      options: ['X-XX-XXXXX-X (9 dígitos más dígito verificador)', 'XX-XXX-XXXX', '8 dígitos sin guiones', 'El RNC no es obligatorio'],
      correctIndex: 0,
      explanation: 'El sistema SIGA valida el RNC contra el padrón de la DGII usando el formato X-XX-XXXXX-X.',
    },
    {
      id: 's2q2',
      prompt: 'Al consultar el RNC 1-01-12345-6 en el padrón DGII, el sistema devuelve la razón social. ¿Cuál es?',
      options: ['Importadora del Caribe S.R.L.', 'Distribuidora Nacional S.R.L.', 'Despachos del Caribe & Asociados', 'Aduanas Unidas S.A.'],
      correctIndex: 0,
      explanation: 'La consulta al padrón DGII para ese RNC devuelve "Importadora del Caribe S.R.L." con domicilio en la Zona Colonial, Santo Domingo.',
    },
  ],
  3: [
    {
      id: 's3q1',
      prompt: '¿Qué documento es el identificador único del embarque, emitido por la naviera?',
      options: ['Bill of Lading (BL)', 'Packing List', 'Factura Comercial', 'Certificado de Origen'],
      correctIndex: 0,
      explanation: 'El BL (Bill of Lading o Conocimiento de Embarque) identifica de forma única el embarque y sirve como contrato de flete.',
    },
    {
      id: 's3q2',
      prompt: 'El BL indica que el buque MV Pacific Star zarpó desde Guangzhou. ¿Qué puerto/país de origen corresponde declarar?',
      options: ['China (Guangzhou / Shanghái)', 'Estados Unidos (Miami / New York)', 'Colombia (Cartagena / Barranquilla)', 'México (Manzanillo / Veracruz)'],
      correctIndex: 0,
      explanation: 'El puerto/país de origen debe coincidir con el punto de embarque real consignado en el BL.',
    },
  ],
  4: [
    {
      id: 's4q1',
      prompt: '¿Cuántos dígitos tiene la partida arancelaria (SA) completa en el arancel dominicano?',
      options: ['10 dígitos (formato XXXX.XX.XX)', '4 dígitos', '6 dígitos únicamente', '12 dígitos'],
      correctIndex: 0,
      explanation: 'La partida arancelaria dominicana tiene 10 dígitos; las primeras 6 son el código HS internacional.',
    },
    {
      id: 's4q2',
      prompt: 'Las primeras 6 posiciones de la partida arancelaria corresponden a:',
      options: ['El código HS (Sistema Armonizado, universal)', 'Un código exclusivo de República Dominicana', 'El código del importador', 'El código del agente naviero'],
      correctIndex: 0,
      explanation: 'Las primeras 6 posiciones son el código HS, reconocido internacionalmente por la Organización Mundial de Aduanas.',
    },
  ],
  5: [
    {
      id: 's5q1',
      prompt: '¿Cómo se calcula el Valor CIF de una mercancía?',
      options: ['FOB + Flete + Seguro', 'Solo el valor FOB', 'FOB menos descuentos comerciales', 'Flete + Seguro únicamente'],
      correctIndex: 0,
      explanation: 'El Valor CIF (Cost, Insurance and Freight) es la suma del valor FOB más el flete y el seguro del transporte.',
    },
    {
      id: 's5q2',
      prompt: '¿Sobre qué base se calcula el ITBIS (18%) en una importación?',
      options: ['CIF más arancel, convertidos a DOP', 'Solo el valor FOB en USD', 'Solo el monto del flete', 'El precio de venta al público'],
      correctIndex: 0,
      explanation: 'El ITBIS se aplica sobre el valor CIF más el arancel, ambos convertidos a pesos dominicanos (DOP).',
    },
  ],
  6: [
    {
      id: 's6q1',
      prompt: '¿Qué documentos son OBLIGATORIOS para poder transmitir la DUA al SIGA?',
      options: ['Bill of Lading (BL) y Factura Comercial', 'Solo el Packing List', 'Solo el Certificado de Origen', 'Ninguno es obligatorio'],
      correctIndex: 0,
      explanation: 'Sin el BL y la Factura Comercial, el sistema SIGA no permite transmitir la DUA.',
    },
    {
      id: 's6q2',
      prompt: '¿Cuándo es obligatorio adjuntar el Certificado de Origen?',
      options: ['Para aplicar tasas preferenciales (DR-CAFTA, CARIFORUM)', 'Siempre, sin excepción', 'Nunca es necesario', 'Solo en operaciones de exportación'],
      correctIndex: 0,
      explanation: 'El Certificado de Origen es obligatorio únicamente cuando se busca aplicar tasas arancelarias preferenciales por acuerdos comerciales.',
    },
  ],
  7: [
    {
      id: 's7q1',
      prompt: '¿Quién asigna el canal de control (Verde, Naranja, Rojo) a la DUA?',
      options: ['El sistema SIGA, automáticamente al momento del envío', 'El propio importador', 'El agente naviero', 'El banco donde se paga'],
      correctIndex: 0,
      explanation: 'El canal de selectividad lo asigna el SIGA de forma automática según el perfil de riesgo, al transmitir la DUA.',
    },
    {
      id: 's7q2',
      prompt: '¿Dónde puede realizarse el pago de los impuestos generados por una DUA?',
      options: ['En bancos autorizados o en ventanilla DGA', 'Únicamente en efectivo en el puerto', 'Solo por transferencia internacional', 'No requiere pago para el despacho'],
      correctIndex: 0,
      explanation: 'El pago puede hacerse en los bancos autorizados (BanReservas, Banco Popular, etc.) o directamente en ventanilla DGA.',
    },
  ],
};

/* Datos fijos de ejemplo — usados únicamente para mostrar el resultado final */
const DEMO = {
  regimen: 'Importación Definitiva (Cód. 10)',
  aduana: 'Puerto Multimodal Caucedo',
  razonSocial: 'Importadora del Caribe S.R.L.',
  rnc: '1-01-12345-6',
  bl: 'COSCO-2026-7841',
  buque: 'MV Pacific Star',
  partida: '8418.10.90',
  descripcion: 'Neveras domésticas de compresor (capacidad 200-400 litros)',
  valorFOB: 45000,
  flete: 2000,
  seguro: 450,
};

/* ─── Sub-components ────────────────────────────────────────────────────────── */
function SigaHeader() {
  return (
    <div className="bg-slate-800 dark:bg-slate-900 text-white rounded-t-xl px-4 py-2.5 flex items-center gap-3">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded bg-white/20 flex items-center justify-center">
          <span className="text-xs font-bold">DGA</span>
        </div>
        <div>
          <div className="text-xs font-bold tracking-wide">SIGA — Sistema de Gestión Aduanera</div>
          <div className="text-2xs text-slate-300">Dirección General de Aduanas · República Dominicana</div>
        </div>
      </div>
      <div className="ml-auto flex items-center gap-2 text-2xs text-slate-300">
        <span className="hidden sm:inline">Módulo: Declaraciones &gt; Nueva DUA</span>
        <span className="bg-emerald-500 text-white px-2 py-0.5 rounded text-2xs font-semibold">● Conectado</span>
      </div>
    </div>
  );
}

function QuestionBlock({
  q, index, answer, wrongPick, onPick,
}: {
  q: MCQ; index: number; answer: number | null; wrongPick: number | null; onPick: (optIdx: number) => void;
}) {
  return (
    <div className="mb-6 last:mb-0">
      <div className="flex items-start gap-2 mb-3">
        <span className="w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center text-2xs font-bold flex-shrink-0 mt-0.5">
          {index + 1}
        </span>
        <h4
          className="text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug select-none"
          onCopy={noCopy}
          onContextMenu={noCtx}
        >
          {q.prompt}
        </h4>
      </div>

      <div className="space-y-2 pl-7" onCopy={noCopy}>
        {q.options.map((opt, j) => {
          const isChosenCorrect = answer === j;
          const isChosenWrong = wrongPick === j;
          return (
            <label
              key={j}
              className={`flex items-center gap-3 p-3 border-2 rounded-lg cursor-pointer transition-all select-none text-sm ${
                isChosenCorrect
                  ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                  : isChosenWrong
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                    : 'border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                isChosenCorrect ? 'border-emerald-500' : isChosenWrong ? 'border-red-500' : 'border-slate-300 dark:border-slate-500'
              }`}>
                {isChosenCorrect && <Check className="w-3 h-3 text-emerald-500" />}
                {isChosenWrong && <X className="w-3 h-3 text-red-500" />}
              </div>
              <input
                type="radio"
                className="sr-only"
                name={q.id}
                checked={isChosenCorrect}
                onChange={() => onPick(j)}
              />
              <span className="text-slate-700 dark:text-slate-300">{opt}</span>
            </label>
          );
        })}
      </div>

      {wrongPick !== null && answer === null && (
        <div className="flex items-start gap-1.5 mt-2 ml-7 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/30 rounded px-2 py-1.5">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>
            Respuesta incorrecta. Intenta de nuevo — revisa "Conceptos clave" en el panel de ayuda.
            <br /><span className="italic">{q.explanation}</span>
          </span>
        </div>
      )}

      {answer !== null && (
        <div className="flex items-start gap-1.5 mt-2 ml-7 text-xs text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-700/30 rounded px-2 py-1.5">
          <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
          <span>{q.explanation}</span>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   FORMULARIO DUA — preguntas de selección
══════════════════════════════════════════════════════════════════════════ */
function SimuladorDUAForm({ onBack }: { onBack: () => void }) {
  useAntiCopyKeys(true);
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Record<string, number | null>>({});
  const [wrongPicks, setWrongPicks] = useState<Record<string, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [duaNumber] = useState(`DUA-2026-${Math.floor(100000 + Math.random() * 900000)}`);
  const [showHint, setShowHint] = useState(true);
  const [shuffledQuestions] = useState<Record<number, MCQ[]>>(() => {
    const result: Record<number, MCQ[]> = {};
    for (const [stepKey, qs] of Object.entries(STEP_QUESTIONS)) {
      result[Number(stepKey)] = qs.map((q) => {
        const { options, correctIndex } = shuffleWithCorrectIndex(q.options, q.correctIndex);
        return { ...q, options, correctIndex };
      });
    }
    return result;
  });

  const pick = (q: MCQ, optIdx: number) => {
    if (optIdx === q.correctIndex) {
      setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
      setWrongPicks((prev) => ({ ...prev, [q.id]: null }));
    } else {
      setWrongPicks((prev) => ({ ...prev, [q.id]: optIdx }));
    }
  };

  const currentQuestions = shuffledQuestions[step];
  const isStepComplete = currentQuestions.every((q) => answers[q.id] === q.correctIndex);
  const pendingErrors = currentQuestions.filter((q) => wrongPicks[q.id] !== null && wrongPicks[q.id] !== undefined && answers[q.id] == null).length;

  const next = () => {
    if (!isStepComplete) return;
    if (step === 7) { setSubmitted(true); return; }
    setStep((s) => Math.min(7, s + 1));
  };
  const prev = () => setStep((s) => Math.max(1, s - 1));
  const reset = () => { setStep(1); setAnswers({}); setWrongPicks({}); setSubmitted(false); };

  if (submitted) {
    const cif = DEMO.valorFOB + DEMO.flete + DEMO.seguro;
    const tcambio = 58.5;
    const cifDOP = cif * tcambio;
    const arancel = cif * 0.20;
    const itbis = (cifDOP + arancel * tcambio) * 0.18;
    const total = (arancel * tcambio) + itbis;

    return (
      <div className="animate-fade-in">
        <div className="page-header">
          <Breadcrumb items={[{ label: 'Capacitación' }, { label: 'Simulador SIGA' }]} />
        </div>
        <div className="p-5 max-w-2xl mx-auto">
          <div className="card overflow-hidden">
            <SigaHeader />
            <div className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
              </div>
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">DUA Transmitida Exitosamente</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Respondió correctamente las {Object.values(shuffledQuestions).flat().length} preguntas del ejercicio. Número de referencia:</p>
              <div className="inline-block bg-slate-700 text-white font-mono text-lg font-bold px-6 py-3 rounded-lg mb-6">
                {duaNumber}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6 text-left">
                {[
                  { label: 'Régimen', value: DEMO.regimen },
                  { label: 'Aduana', value: DEMO.aduana },
                  { label: 'Importador', value: DEMO.razonSocial },
                  { label: 'RNC', value: DEMO.rnc },
                  { label: 'BL / Buque', value: `${DEMO.bl} / ${DEMO.buque}` },
                  { label: 'Partida SA', value: DEMO.partida },
                ].map((f) => (
                  <div key={f.label} className="flex flex-col p-2 bg-slate-50 dark:bg-slate-800/50 rounded">
                    <span className="text-2xs text-slate-400 dark:text-slate-500">{f.label}</span>
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-200 truncate">{f.value}</span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 mb-6 text-left">
                {[
                  { label: 'Canal asignado', value: 'VERDE ✓', color: 'text-emerald-600 dark:text-emerald-400' },
                  { label: 'Estado', value: 'Pendiente de pago', color: 'text-amber-600 dark:text-amber-400' },
                  { label: 'Plazo de pago', value: '5 días hábiles', color: 'text-slate-600 dark:text-slate-400' },
                ].map((s) => (
                  <div key={s.label} className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3">
                    <div className="text-2xs text-slate-400 dark:text-slate-500">{s.label}</div>
                    <div className={`text-xs font-bold ${s.color}`}>{s.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden mb-6 text-left">
                <div className="bg-slate-700 dark:bg-slate-800 text-white text-xs font-semibold px-4 py-2">Liquidación Final (ejemplo)</div>
                <div className="p-4 space-y-1.5">
                  {[
                    { label: 'Valor CIF', value: `USD ${cif.toLocaleString('es-DO', { minimumFractionDigits: 2 })}` },
                    { label: 'Arancel de importación (20% CIF)', value: `DOP ${(arancel * tcambio).toLocaleString('es-DO', { minimumFractionDigits: 2 })}` },
                    { label: 'ITBIS (18%)', value: `DOP ${itbis.toLocaleString('es-DO', { minimumFractionDigits: 2 })}` },
                  ].map((r) => (
                    <div key={r.label} className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                      <span>{r.label}</span><span className="font-mono">{r.value}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-sm font-bold text-slate-700 dark:text-slate-200 border-t border-slate-200 dark:border-slate-700 pt-2 mt-2">
                    <span>Total a pagar</span>
                    <span className="font-mono">DOP {total.toLocaleString('es-DO', { minimumFractionDigits: 2 })}</span>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/10 rounded-lg p-4 text-left mb-6">
                <div className="text-xs font-semibold text-[#003087] dark:text-blue-400 mb-2">Próximos pasos en el SIGA:</div>
                {['Realice el pago en los bancos autorizados (BanReservas, Banco Popular, etc.) o en ventanilla DGA.', 'Presente el comprobante de pago en la aduana dentro del plazo establecido.', 'El sistema notificará si requiere inspección física (Canal Naranja o Rojo).'].map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400 mb-1.5">
                    <span className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center text-2xs font-bold flex-shrink-0 mt-0.5">{i+1}</span>
                    {s}
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-center gap-1.5 text-2xs text-slate-400 dark:text-slate-500 mb-6">
                <Lock className="w-3 h-3" /> Número de DUA asignado al enviar: <span className="font-mono text-[#003087] dark:text-blue-400">{duaNumber}</span>
              </div>

              <button onClick={reset} className="btn btn-primary gap-2"><RotateCcw className="w-4 h-4" /> Realizar nueva simulación</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const hint = HINTS[step];
  const stepDef = STEPS[step - 1];

  return (
    <div className="animate-fade-in" onContextMenu={(e) => e.preventDefault()}>
      <div className="page-header">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Simuladores
          </button>
          <Breadcrumb items={[{ label: 'Simuladores', onClick: onBack }, { label: 'Simulador DUA' }]} />
          <h1 className="page-title mt-1">Simulador SIGA — Registro de DUA</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Responda las preguntas de selección de cada paso. No podrá avanzar hasta elegir la respuesta correcta.</p>
        </div>
        <button onClick={() => setShowHint((v) => !v)} className="btn btn-ghost btn-sm gap-1.5 hidden lg:flex">
          <HelpCircle className="w-4 h-4" /> {showHint ? 'Ocultar ayuda' : 'Mostrar ayuda'}
        </button>
      </div>

      <div className={`p-5 flex gap-5 ${showHint ? 'lg:flex-row flex-col' : ''}`}>
        {/* SIGA panel */}
        <div className="flex-1 min-w-0">
          <div className="card overflow-hidden">
            <SigaHeader />

            {/* Step breadcrumb inside SIGA */}
            <div className="px-4 py-2 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-2xs text-slate-500 dark:text-slate-400 font-mono">
              Inicio &gt; Declaraciones &gt; Nueva DUA &gt; Paso {step} de {STEPS.length}: {STEPS[step - 1].label}
            </div>

            {/* Step tracker */}
            <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-700">
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                {STEPS.map((s, i) => {
                  const done = step > s.id;
                  const active = step === s.id;
                  const Icon = s.icon;
                  return (
                    <React.Fragment key={s.id}>
                      <div className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-2xs font-semibold flex-shrink-0 transition-colors ${
                        active ? 'bg-slate-700 dark:bg-slate-600 text-white shadow-sm' :
                        done ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300' :
                        'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}>
                        {done ? <Check className="w-3 h-3" /> : <Icon className="w-3 h-3" />}
                        <span className="hidden sm:inline">{s.label}</span>
                        <span className="sm:hidden">{s.id}</span>
                      </div>
                      {i < STEPS.length - 1 && <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600 flex-shrink-0" />}
                    </React.Fragment>
                  );
                })}
              </div>
            </div>

            {/* Form area */}
            <div className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <stepDef.icon className="w-4 h-4 text-[#003087] dark:text-blue-400" />
                <h2 className="text-sm font-bold text-slate-800 dark:text-slate-100">Paso {step}: {stepDef.label}</h2>
                <span className="text-2xs text-slate-400 dark:text-slate-500">— {stepDef.shortDesc}</span>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-600 rounded-lg p-3 flex items-start gap-2 mb-5">
                <Info className="w-4 h-4 text-slate-500 dark:text-slate-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-slate-600 dark:text-slate-300">Seleccione la respuesta correcta en cada pregunta. El sistema no permitirá avanzar al siguiente paso hasta acertar todas las preguntas de este paso.</p>
              </div>

              {currentQuestions.map((q, i) => (
                <QuestionBlock
                  key={q.id}
                  q={q}
                  index={i}
                  answer={answers[q.id] ?? null}
                  wrongPick={wrongPicks[q.id] ?? null}
                  onPick={(optIdx) => pick(q, optIdx)}
                />
              ))}
            </div>

            {/* Navigation */}
            <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
              <button onClick={prev} disabled={step === 1}
                className="btn btn-ghost btn-sm gap-2 disabled:opacity-40 disabled:cursor-not-allowed">
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              <div className="text-2xs text-slate-400 dark:text-slate-500">
                Paso {step} / {STEPS.length}
              </div>
              <button onClick={next} disabled={!isStepComplete}
                className="btn btn-primary btn-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
                {step === 7 ? (
                  <><Send className="w-4 h-4" /> Enviar DUA al SIGA</>
                ) : (
                  <>Siguiente <ChevronRight className="w-4 h-4" /></>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Hint / Tutorial panel */}
        {showHint && (
          <div className="lg:w-72 xl:w-80 flex-shrink-0 space-y-4">
            {/* Avatar placeholder */}
            <div className="card overflow-hidden">
              <div className="bg-gradient-to-br from-[#0d2a53] to-slate-700 p-4 text-center">
                <div className="w-16 h-16 rounded-full bg-white/20 mx-auto mb-2 overflow-hidden border-2 border-white/40">
                  <img src={asset('/inspector-avatar.png')} alt="Inspector DGA" className="w-full h-full object-cover" />
                </div>
                <div className="text-white text-xs font-semibold">Inspector DGA</div>
                <div className="text-blue-200 text-2xs">Guía de procedimientos SIGA</div>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50">
                <div className="text-2xs text-slate-400 dark:text-slate-500 mb-1 font-semibold uppercase tracking-wide">Explicando ahora:</div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">{hint?.title}</div>
                <div className="mt-2 flex items-center gap-1.5 text-2xs text-[#003087] dark:text-blue-400">
                  <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                  En vivo — Paso {step} de {STEPS.length}
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="card p-4">
              <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#003087] dark:text-blue-400" />
                Conceptos clave
              </div>
              <div className="space-y-3">
                {hint?.tips.map((tip, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <div className="w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center text-2xs font-bold flex-shrink-0 mt-0.5">{i+1}</div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{tip}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Error count indicator */}
            {pendingErrors > 0 && (
              <div className="card p-4 border-red-200 dark:border-red-700/30">
                <div className="flex items-center gap-2 mb-2">
                  <X className="w-4 h-4 text-red-500 dark:text-red-400" />
                  <span className="text-xs font-semibold text-red-700 dark:text-red-400">
                    {pendingErrors} pregunta{pendingErrors > 1 ? 's' : ''} sin acertar
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">Corrija las respuestas marcadas en rojo antes de avanzar al siguiente paso.</p>
              </div>
            )}

            {/* Progress bar */}
            <div className="card p-4">
              <div className="text-2xs text-slate-400 dark:text-slate-500 mb-2">Progreso del ejercicio</div>
              <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                <div className="h-full bg-slate-600 dark:bg-slate-400 rounded-full transition-all duration-500"
                  style={{ width: `${((step - 1) / (STEPS.length - 1)) * 100}%` }} />
              </div>
              <div className="text-2xs text-slate-600 dark:text-slate-300 font-semibold mt-1">
                {Math.round(((step - 1) / (STEPS.length - 1)) * 100)}% completado
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SELECTOR DE ESCENARIO
══════════════════════════════════════════════════════════════════════════ */
type Scenario = 'select' | 'dua' | 'carga';

function ScenarioSelector({ onBack, onSelect }: { onBack: () => void; onSelect: (s: Scenario) => void }) {
  const cards: { key: Scenario; icon: React.ElementType; title: string; desc: string }[] = [
    { key: 'dua', icon: Send, title: 'Registro de DUA', desc: 'Complete paso a paso el formulario de Declaración Única Aduanera respondiendo preguntas de selección.' },
    { key: 'carga', icon: Search, title: 'Consulta de Estado de Carga', desc: 'Navegue el menú real de SIGA para consultar el estado de una carga y revisar el detalle de su declaración.' },
  ];
  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Simuladores
          </button>
          <Breadcrumb items={[{ label: 'Simuladores', onClick: onBack }, { label: 'Simulador SIGA' }]} />
          <h1 className="page-title mt-1">Simulador SIGA</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Elija el escenario que desea practicar.</p>
        </div>
      </div>
      <div className="p-5 max-w-3xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <button
            key={c.key}
            onClick={() => onSelect(c.key)}
            className="card-hover p-5 text-left flex flex-col gap-3"
          >
            <div className="w-10 h-10 rounded-lg bg-dga-blue-muted dark:bg-blue-900/30 flex items-center justify-center">
              <c.icon className="w-5 h-5 text-dga-blue dark:text-blue-400" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800 dark:text-slate-100">{c.title}</div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{c.desc}</div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   EXPORT PRINCIPAL
══════════════════════════════════════════════════════════════════════════ */
export default function SimuladorSIGA({ onBack }: { onBack?: () => void }) {
  const back = onBack ?? (() => {});
  const [scenario, setScenario] = useState<Scenario>('select');

  if (scenario === 'dua') return <SimuladorDUAForm onBack={() => setScenario('select')} />;
  if (scenario === 'carga') return <SimuladorSIGACarga onBack={() => setScenario('select')} />;
  return <ScenarioSelector onBack={back} onSelect={setScenario} />;
}
