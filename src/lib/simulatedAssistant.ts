// Respuestas simuladas de la "Inspectora DGA" — capa final de respaldo cuando no hay
// Edge Function desplegada ni clave de Anthropic configurada. Sin conexión externa,
// para que la demo funcione siempre. Coincidencia por palabra clave, sin acentos.

interface Topic {
  keywords: string[];
  reply: string;
}

const TOPICS: Topic[] = [
  {
    keywords: ['dua', 'declaracion unica', 'declaracion aduanera'],
    reply: 'La DUA (Declaración Única Aduanera) es el documento electrónico que el importador o su agente aduanal transmite al SIGA con los datos de la mercancía, su valor, régimen y partida arancelaria. El sistema le asigna automáticamente un canal de selectividad (Verde, Amarillo o Rojo) según el perfil de riesgo. Puedes practicar su registro paso a paso en el Simulador SIGA.',
  },
  {
    keywords: ['siga', 'sistema de gestion aduanera'],
    reply: 'El SIGA (Sistema de Gestión Aduanera) es el sistema oficial de la DGA para transmitir y procesar declaraciones. En él se registra la DUA, se asigna el canal de selectividad y se gestiona el pago de impuestos y el levante de la mercancía. El módulo "Simulador SIGA" de esta plataforma reproduce ese flujo con datos de práctica.',
  },
  {
    keywords: ['arancel', 'partida arancelaria', 'codigo hs', 'sistema armonizado'],
    reply: 'El arancel es el impuesto que se paga por importar una mercancía, calculado según su partida arancelaria (código de 10 dígitos en RD; los primeros 6 son el código HS internacional del Sistema Armonizado de la OMA). La tasa depende de la clasificación y de si existe un tratado comercial preferencial aplicable (ej. DR-CAFTA).',
  },
  {
    keywords: ['itbis'],
    reply: 'El ITBIS (Impuesto sobre Transferencias de Bienes Industrializados y Servicios) es el equivalente dominicano al IVA, con una tasa general del 18%. En importaciones se calcula sobre el valor CIF más el arancel ya aplicado.',
  },
  {
    keywords: ['cif', 'valor en aduana', 'valoracion aduanera'],
    reply: 'El valor CIF (Cost, Insurance and Freight) es la base de valoración aduanera más común en RD: costo de la mercancía (FOB) + flete internacional + seguro hasta el puerto de destino. Sobre ese valor se calculan el arancel y el ITBIS.',
  },
  {
    keywords: ['canal verde', 'canal amarillo', 'canal rojo', 'selectividad'],
    reply: 'El sistema de selectividad asigna automáticamente un canal a cada declaración: Verde (levante directo, sin revisión), Amarillo (revisión documental del expediente) y Rojo (reconocimiento físico obligatorio de la mercancía). La asignación depende del perfil de riesgo del importador, la mercancía y el historial de la operación.',
  },
  {
    keywords: ['zona franca', 'zonas francas'],
    reply: 'Las Zonas Francas operan bajo la Ley 8-90, que otorga exoneración de aranceles, ITBIS e impuestos sobre la mercancía destinada a producción de exportación. La DGA controla el flujo aduanero de entrada/salida de esas zonas, mientras el CNZFE regula el régimen empresarial. Cualquier discrepancia en sellos o documentación es motivo de retención inmediata.',
  },
  {
    keywords: ['aforo', 'reconocimiento fisico', 'verificacion fisica'],
    reply: 'El Aforo es la verificación (documental o física) de que la mercancía declarada coincide con la que efectivamente llega. Si hay discrepancias entre el BL, la factura y el packing list, el Art. 87 del Decreto 1600-00 obliga a retener para reconocimiento físico antes del despacho.',
  },
  {
    keywords: ['certificado de origen'],
    reply: 'El Certificado de Origen acredita el país donde se produjo la mercancía y es obligatorio cuando el importador quiere aplicar una tasa arancelaria preferencial por un tratado comercial (ej. DR-CAFTA). Sin él, se aplica la tasa general del arancel.',
  },
  {
    keywords: ['bl', 'bill of lading', 'conocimiento de embarque'],
    reply: 'El BL (Bill of Lading o Conocimiento de Embarque) es el documento de transporte marítimo que identifica el embarque, sirve como contrato de flete y acredita el recibo de la carga por el transportista. Cualquier discrepancia entre el BL y la factura comercial activa retención para verificación.',
  },
  {
    keywords: ['despacho', 'levante'],
    reply: 'El Levante (o Autorización de Despacho) es el acto por el cual la DGA autoriza formalmente la salida de la mercancía de la zona primaria aduanera, una vez cumplidos todos los requisitos documentales, de valoración y de pago de impuestos.',
  },
  {
    keywords: ['exportacion', 'dae'],
    reply: 'La DAE (Declaración Aduanera de Exportación) es el documento que ampara la salida de mercancías del territorio nacional. La DGA también verifica que el valor declarado no esté subfacturado respecto a precios internacionales de referencia, ya que eso puede indicar evasión de divisas.',
  },
  {
    keywords: ['codigo aduanero', 'ley 3489'],
    reply: 'La Ley 3489-53 (y sus modificaciones) es el principal marco legal que regula el régimen de aduanas dominicanas: procedimientos de importación/exportación, infracciones y sanciones. Es la base normativa de referencia en la Biblioteca de esta plataforma.',
  },
  {
    keywords: ['contribuyente', 'importador', 'exportador'],
    reply: 'El Portal del Contribuyente está pensado para importadores y exportadores: incluye orientación sobre trámites, documentación requerida y el estado de sus operaciones ante la DGA. Puedes explorarlo desde tu perfil si iniciaste sesión como Contribuyente.',
  },
];

const DEFAULT_REPLIES = [
  'Buena pregunta. Puedo ayudarte con temas como el DUA, el sistema SIGA, aranceles, valoración CIF, canales de selectividad, zonas francas o el proceso de aforo. ¿Podrías ser un poco más específico?',
  'No tengo un dato exacto sobre eso ahora mismo, pero puedo orientarte sobre procedimientos aduaneros dominicanos, el DUA, SIGA, aranceles o zonas francas. ¿Sobre cuál de estos te gustaría profundizar?',
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');
}

export function getSimulatedReply(userText: string): string {
  const normalized = normalize(userText);
  for (const topic of TOPICS) {
    if (topic.keywords.some((kw) => normalized.includes(kw))) {
      return topic.reply;
    }
  }
  return DEFAULT_REPLIES[Math.floor(Math.random() * DEFAULT_REPLIES.length)];
}
