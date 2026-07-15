import { usePersistedState } from './usePersistedState';
import { videoFileName, videoPublicUrl, asset } from './media';

/* ══════════════════════════════════════════════════════════════════════════
   INDUCCIÓN GENERAL DGA — Parte A, obligatoria para todo colaborador antes
   de acceder a cualquier área especializada (Parte B).
   Estado persistido en localStorage: por defecto "completada" (para no romper
   el relato de la demo, donde el colaborador ya la aprobó), pero el botón
   "Reiniciar inducción" en la propia página permite demostrar el bloqueo real.
══════════════════════════════════════════════════════════════════════════ */

const KEY = 'sifa_induction_completed';
const SCORE_KEY = 'sifa_induction_score';

export function useInductionStatus() {
  const [completed, setCompleted] = usePersistedState<boolean>(KEY, true);
  const [lastScore, setLastScore] = usePersistedState<number | null>(SCORE_KEY, 90);

  const complete = (score: number) => {
    setLastScore(score);
    setCompleted(score >= PASSING_SCORE);
  };

  const reset = () => {
    setCompleted(false);
    setLastScore(null);
  };

  return { completed, lastScore, complete, reset };
}

export const PASSING_SCORE = 80;

export interface GlossaryTerm {
  term: string;
  detail: string;
}

export interface InductionTopic {
  id: string;
  title: string;
  format: 'Video' | 'Documento' | 'Simulación';
  summary: string;
  /** Puntos o términos que se despliegan dentro del tema (opcional). */
  details?: GlossaryTerm[];
  /** Presente sólo en los temas en formato video (reproductor <video>, sin `details`). */
  video_url?: string;
}

/* Slug de módulo usado en el nombre de archivo de sus videos (ver src/lib/media.ts).
   Reutilizar este mismo patrón — `{modulo}-NN-{seccion}.mp4` — para otras áreas. */
const MODULE_SLUG = 'induccion';
function inductionVideoUrl(order: number, sectionSlug: string): string {
  return videoPublicUrl(videoFileName(MODULE_SLUG, order, sectionSlug));
}

/* Flujo de la Parte A — Inducción General, en el orden solicitado:
   Bienvenida → Qué es SIFA → Conoce la DGA → Qué es un BL (video, nuevas) →
   ¿Cómo aprenderás? → Conceptos básicos → Qué documentos debes conocer →
   Introducción al SIGA → Recorrido virtual del puerto (contenido existente,
   intacto, sólo desplazado a partir de la 5ª posición). */
export const INDUCTION_TOPICS: InductionTopic[] = [
  {
    id: 'bienvenida',
    title: 'Bienvenida',
    format: 'Video',
    summary: 'Un mensaje de bienvenida de la Dirección General de Aduanas al nuevo colaborador del Puerto Multimodal Caucedo.',
    // Servido desde public/videos/ (sin Supabase Storage configurado aún). Cuando
    // se suba el archivo real al bucket "videos", volver a inductionVideoUrl(1, 'bienvenida').
    video_url: asset('/videos/induccion-01-bienvenida.mp4'),
  },
  {
    id: 'que-es-sifa',
    title: 'Qué es SIFA',
    format: 'Video',
    summary: 'SIFA (Sistema Integral de Formación Aduanera) es la plataforma de e-learning donde practicarás los procesos reales del puerto en un entorno seguro, antes de aplicarlos en tus funciones oficiales.',
    video_url: inductionVideoUrl(2, 'que-es-sifa'),
  },
  {
    id: 'conoce-dga',
    title: 'Conoce la DGA',
    format: 'Video',
    summary: 'La Dirección General de Aduanas (DGA) administra el control aduanero en el Puerto Multimodal Caucedo. Conoce su estructura y cómo se organiza el trabajo.',
    video_url: inductionVideoUrl(3, 'conoce-la-dga'),
  },
  {
    id: 'que-es-un-bl',
    title: 'Qué es un BL',
    format: 'Video',
    summary: 'El BL (Conocimiento de Embarque) es uno de los documentos más importantes del proceso aduanero: acredita quién puede retirar la carga en el puerto de destino.',
    // Servido desde public/videos/ (sin Supabase Storage configurado aún). Cuando
    // se suba el archivo real al bucket "videos", volver a inductionVideoUrl(4, 'que-es-un-bl').
    video_url: asset('/videos/induccion-04-que-es-un-bl.mp4'),
  },
  {
    id: 'como-aprenderas',
    title: '¿Cómo aprenderás?',
    format: 'Documento',
    summary: 'SIFA se organiza en torno a cuatro pilares, visibles desde la interfaz principal de la plataforma.',
    details: [
      { term: 'Simulador', detail: 'El entorno de práctica donde se recrean los procesos aduaneros reales del puerto.' },
      { term: 'Módulos', detail: 'Las distintas etapas y áreas del proceso aduanero, cada una con su contenido técnico y su simulación.' },
      { term: 'Certificaciones', detail: 'El sistema de evaluación y acreditación digital de cada módulo completado.' },
      { term: 'Biblioteca', detail: 'El repositorio de recursos, normativa y terminología aduanera actualizada.' },
      { term: 'Evaluación final', detail: 'Debes aprobar la evaluación de esta inducción con un mínimo de 80% para continuar hacia los módulos por área (Parte B).' },
    ],
  },
  {
    id: 'conceptos-basicos',
    title: 'Conceptos básicos',
    format: 'Documento',
    summary: 'Antes de operar en el sistema, familiarízate con los roles y conceptos fundamentales del proceso aduanero.',
    details: [
      { term: 'Régimen Aduanero', detail: 'Tratamiento aplicable a la mercancía según su destino u operación: importación a consumo, zona franca, exportación, depósito fiscal, entre otros.' },
      { term: 'Contenedor', detail: 'Unidad de carga estandarizada utilizada para el transporte marítimo de mercancías, identificada por un número único y asegurada mediante un precinto de seguridad.' },
      { term: 'Inspector (de aduanas)', detail: 'Funcionario aduanero responsable de ejecutar el aforo —físico, documental o técnico— verificando que la mercancía y su documentación correspondan con lo declarado.' },
      { term: 'Inspección', detail: 'Acto de examinar la mercancía y/o su documentación para verificar su conformidad con la declaración aduanera; según la modalidad de aforo, puede ser física, documental o técnica.' },
      { term: 'Depósito Fiscal', detail: 'Recinto autorizado por la DGA, bajo control aduanero, donde la mercancía puede almacenarse con suspensión del pago de tributos hasta que se le asigne un régimen aduanero definitivo.' },
    ],
  },
  {
    id: 'documentos',
    title: 'Qué documentos debes conocer',
    format: 'Documento',
    summary: 'Estos son los documentos que verás constantemente en cualquier expediente aduanero.',
    details: [
      { term: 'Declaración de mercancías', detail: 'Documento mediante el cual el importador o exportador informa a la aduana los datos de la mercancía que ingresa o sale del país. Incluye descripción, clasificación arancelaria, valor, cantidad, origen y régimen aduanero. Sirve de base para el aforo, la liquidación de tributos y el control aduanero de la operación.' },
      { term: 'BL (Conocimiento de Embarque)', detail: 'Contrato de transporte marítimo que acredita quién puede retirar la carga en el puerto de destino. Se distingue entre BL Madre (Master BL), emitido por la naviera al agente de carga o consolidador y que ampara la totalidad de la carga consolidada de un embarque; y BL Hijo (House BL), emitido por el agente de carga o consolidador a cada consignatario individual, que ampara únicamente su porción dentro de un envío consolidado.' },
      { term: 'Factura Comercial', detail: 'Documento emitido por el vendedor que respalda el valor de la transacción y describe la mercancía objeto de la operación.' },
      { term: 'Packing List (lista de empaque)', detail: 'Documento que detalla el contenido, cantidad, peso y forma de embalaje de cada bulto de un envío, utilizado para cotejar la mercancía física con lo declarado.' },
    ],
  },
  {
    id: 'siga',
    title: 'Introducción al SIGA',
    format: 'Video',
    summary: 'SIGA es el sistema informático que usarás a diario para procesar y controlar las operaciones aduaneras.',
    details: [
      { term: 'SIGA (Sistema Integrado de Gestión Aduanera)', detail: 'Plataforma informática de la DGA para el procesamiento y control de las operaciones aduaneras. Su menú principal agrupa: Declaraciones (registro y consulta de declaraciones de importación/exportación), Manifiestos (carga manifestada), Aforo (asignación de canal y resultados de verificación), Liquidación (cálculo y pago de tributos) y Reportes/Consultas (historial e indicadores de las operaciones).' },
      { term: 'Liquidación', detail: 'Cálculo y determinación del monto de tributos (aranceles, ITBIS, ISC, entre otros) que corresponde pagar por una declaración, con base en el valor en aduana y la clasificación arancelaria. Su pago acreditado es condición para el levante.' },
    ],
  },
  {
    id: 'recorrido',
    title: 'Recorrido virtual del puerto',
    format: 'Simulación',
    summary: 'Ubicación interactiva de las áreas clave del Puerto Multimodal Caucedo.',
  },
];

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const INDUCTION_QUIZ: QuizQuestion[] = [
  {
    id: 'q1',
    question: '¿Qué es el SIGA?',
    options: [
      'El Sistema Integrado de Gestión Aduanera, la plataforma de la DGA para procesar y controlar las operaciones aduaneras',
      'Un tipo de contenedor marítimo',
      'El nombre del formulario de exportación',
    ],
    correctIndex: 0,
    explanation: 'SIGA es la plataforma informática de la DGA; agrupa Declaraciones, Manifiestos, Aforo, Liquidación y Reportes.',
  },
  {
    id: 'q2',
    question: 'La declaración de mercancías incluye principalmente...',
    options: [
      'Solo el nombre del transportista',
      'Descripción, clasificación arancelaria, valor, cantidad, origen y régimen aduanero de la mercancía',
      'Únicamente la fecha de zarpe del buque',
    ],
    correctIndex: 1,
    explanation: 'Es el documento base para el aforo, la liquidación y el control aduanero.',
  },
  {
    id: 'q3',
    question: '¿Qué diferencia al BL Madre del BL Hijo?',
    options: [
      'No hay diferencia, son sinónimos',
      'El BL Madre lo emite el consignatario; el BL Hijo lo emite la aduana',
      'El BL Madre ampara toda la carga consolidada emitido por la naviera; el BL Hijo ampara la porción de un consignatario individual, emitido por el consolidador',
    ],
    correctIndex: 2,
    explanation: 'BL Madre (Master BL) = naviera → consolidador. BL Hijo (House BL) = consolidador → consignatario individual.',
  },
  {
    id: 'q4',
    question: 'La liquidación en un expediente aduanero es...',
    options: [
      'El cálculo del monto de tributos a pagar según el valor en aduana y la clasificación arancelaria',
      'El acta que certifica que la carga no tiene daños',
      'El nombre del canal de selectividad verde',
    ],
    correctIndex: 0,
    explanation: 'Su pago acreditado es condición para que proceda el levante.',
  },
  {
    id: 'q5',
    question: '¿Cuál es la función principal de un Inspector de aduanas?',
    options: [
      'Fijar el precio de venta de la mercancía',
      'Ejecutar el aforo (físico, documental o técnico) verificando que la mercancía y su documentación correspondan con lo declarado',
      'Emitir el certificado de origen',
    ],
    correctIndex: 1,
    explanation: 'El inspector verifica la correspondencia entre lo declarado y lo real.',
  },
  {
    id: 'q6',
    question: 'Un Depósito Fiscal es...',
    options: [
      'Un recinto autorizado por la DGA donde la mercancía se almacena con suspensión de tributos hasta asignarle un régimen definitivo',
      'La cuenta bancaria del importador',
      'El área donde se estacionan los camiones',
    ],
    correctIndex: 0,
    explanation: 'Permite almacenar mercancía bajo control aduanero sin pagar tributos de inmediato.',
  },
  {
    id: 'q7',
    question: 'La Factura Comercial y el Packing List sirven, entre otras cosas, para...',
    options: [
      'Fijar el itinerario del buque',
      'Respaldar el valor de la transacción (factura) y detallar contenido, peso y bultos (packing list), permitiendo cotejar lo físico con lo declarado',
      'Sustituir a la declaración de mercancías',
    ],
    correctIndex: 1,
    explanation: 'Ambos son documentos de soporte clave para el aforo documental.',
  },
  {
    id: 'q8',
    question: 'Un Régimen Aduanero es...',
    options: [
      'El tratamiento aplicable a la mercancía según su destino u operación (importación a consumo, zona franca, exportación, depósito fiscal, etc.)',
      'El nombre de la naviera',
      'El horario de atención al público',
    ],
    correctIndex: 0,
    explanation: 'Determina qué reglas y beneficios aplican a la operación.',
  },
];
