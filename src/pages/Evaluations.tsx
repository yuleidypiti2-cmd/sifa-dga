import { useEffect, useState } from 'react';
import {
  ClipboardList, Clock, CheckCircle, XCircle, AlertCircle,
  ChevronRight, ArrowLeft, RotateCcw
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useAntiCopyKeys } from '../lib/useAntiCopyKeys';
import { shuffleWithCorrectIndex } from '../lib/shuffleOptions';
import type { Evaluation } from '../types';

type View = 'list' | 'taking' | 'result';

/* ─── 6 evaluaciones reales DGA (10 preguntas cada una) ───────────────────── */
const DEMO_EVALS: Evaluation[] = [
  {
    id: 'eval-1',
    course_id: 'curso-1',
    title: 'Evaluación — Inducción General DGA',
    description: 'Prueba de conocimientos institucionales, marco legal y sistemas de la Dirección General de Aduanas.',
    passing_score: 80,
    time_limit_minutes: 30,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-01',
    questions: [
      {
        id: 'e1q1',
        text: '¿Cuál es la ley orgánica que rige el funcionamiento de la Dirección General de Aduanas de la República Dominicana?',
        options: ['Ley 155-17', 'Ley 3489-53', 'Ley 226-06', 'Ley 8-90'],
        correct_index: 1,
        explanation: 'La Ley 3489-53 es el principal marco legal que regula el régimen de aduanas dominicanas y los procedimientos de importación y exportación.',
      },
      {
        id: 'e1q2',
        text: '¿Qué sistema utiliza la DGA para gestionar las declaraciones aduaneras?',
        options: ['SAP', 'ASYCUDA World / SIGA', 'Oracle Financials', 'QuickBooks'],
        correct_index: 1,
        explanation: 'La DGA utiliza ASYCUDA World (también conocido localmente como SIGA) para el registro y procesamiento de declaraciones aduaneras.',
      },
      {
        id: 'e1q3',
        text: '¿Cuántos canales de selectividad existen en el sistema de gestión de riesgo aduanero?',
        options: ['2 canales (Rojo y Verde)', '3 canales (Rojo, Amarillo y Verde)', '4 canales (Rojo, Amarillo, Verde y Azul)', '5 canales'],
        correct_index: 2,
        explanation: 'Existen 4 canales: Verde (libre sin revisión), Amarillo (revisión documental), Rojo (reconocimiento físico) y Azul (operadores económicos autorizados).',
      },
      {
        id: 'e1q4',
        text: 'Según el Código de Ética de la DGA, ante un intento de soborno de un agente aduanal, el servidor debe:',
        options: [
          'Aceptar si el monto es menor al salario mensual',
          'Rechazar y documentar el incidente para reportarlo a su superior',
          'Ignorar el hecho y continuar con el proceso',
          'Solicitar que la oferta sea por escrito',
        ],
        correct_index: 1,
        explanation: 'El Código de Ética DGA y la Ley 311-14 de Ética Gubernamental obligan a rechazar, documentar y reportar cualquier intento de corrupción.',
      },
      {
        id: 'e1q5',
        text: '¿Cuál es la misión principal de la Dirección General de Aduanas?',
        options: [
          'Recaudar impuestos para el fisco dominicano',
          'Facilitar el comercio legítimo, proteger la sociedad y recaudar de manera eficiente los tributos aduaneros',
          'Controlar el ingreso y salida de personas en los puertos',
          'Emitir los permisos de importación a los agentes aduanales',
        ],
        correct_index: 1,
        explanation: 'La misión de la DGA integra facilitación del comercio, protección de la sociedad y recaudación eficiente, reflejando el balance entre control y facilitación.',
      },
      {
        id: 'e1q6',
        text: '¿Qué es la VUCE en el contexto del comercio exterior dominicano?',
        options: [
          'Verificación Única de Calidad Exportadora',
          'Ventanilla Única de Comercio Exterior',
          'Valoración Unificada de Comercio Especial',
          'Verificación Universal de Carga Exportada',
        ],
        correct_index: 1,
        explanation: 'La VUCE (Ventanilla Única de Comercio Exterior) centraliza los trámites de permisos de múltiples organismos (MIDA, MINSA, etc.) en una sola plataforma.',
      },
      {
        id: 'e1q7',
        text: '¿Cuál de los siguientes NO es un valor institucional de la DGA?',
        options: ['Transparencia', 'Eficiencia', 'Lucratividad', 'Integridad'],
        correct_index: 2,
        explanation: 'La DGA es un organismo del Estado. La lucratividad no forma parte de sus valores. Sus valores incluyen transparencia, eficiencia, integridad y vocación de servicio.',
      },
      {
        id: 'e1q8',
        text: 'La Ley 107-13 establece los derechos del ciudadano ante la administración pública. ¿Cuál de estos derechos garantiza?',
        options: [
          'El derecho a obtener exenciones arancelarias automáticas',
          'El derecho a ser atendido en un tiempo razonable y recibir respuesta motivada',
          'El derecho a designar al inspector de aforo de su preferencia',
          'El derecho a negarse al reconocimiento físico de su mercancía',
        ],
        correct_index: 1,
        explanation: 'La Ley 107-13 garantiza a los ciudadanos el derecho a una atención oportuna, respuesta motivada y trato digno por parte de los servidores públicos.',
      },
      {
        id: 'e1q9',
        text: '¿Cuál es el rol de la DGA respecto a la Ley 155-17?',
        options: [
          'Ninguno, es competencia exclusiva del Ministerio de Hacienda',
          'Detectar y reportar operaciones de comercio exterior sospechosas de lavado de activos',
          'Emitir multas a los importadores por subfacturación',
          'Coordinar con el Banco Central los flujos de divisas',
        ],
        correct_index: 1,
        explanation: 'La Ley 155-17 sobre Lavado de Activos obliga a la DGA a identificar y reportar operaciones de comercio que puedan estar vinculadas a lavado de activos o financiamiento del terrorismo.',
      },
      {
        id: 'e1q10',
        text: '¿Qué documento emite la DGA cuando se aprueba el despacho de una mercancía?',
        options: [
          'Certificado de Origen',
          'Levante o Autorización de Despacho',
          'Manifiesto de Carga',
          'Declaración de Importación Temporal',
        ],
        correct_index: 1,
        explanation: 'El Levante (o Autorización de Despacho) es el documento que certifica que la DGA ha autorizado la salida de la mercancía de la zona primaria aduanera.',
      },
    ],
  },
  {
    id: 'eval-2',
    course_id: 'curso-2',
    title: 'Evaluación — Aforo y Verificación Documental',
    description: 'Prueba técnica sobre reconocimiento físico, cruce documental BL-factura-DUA y canales de riesgo.',
    passing_score: 80,
    time_limit_minutes: 30,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-05',
    questions: [
      {
        id: 'e2q1',
        text: '¿Qué documento acredita la propiedad de la mercancía durante el transporte marítimo y sirve como contrato de flete?',
        options: ['Factura comercial', 'Conocimiento de Embarque (BL)', 'Packing List', 'Declaración Única Aduanera (DUA)'],
        correct_index: 1,
        explanation: 'El BL (Bill of Lading) es el documento de transporte marítimo que acredita la propiedad de la mercancía, el contrato de flete y el recibo de la carga por parte del transportista.',
      },
      {
        id: 'e2q2',
        text: 'Si el BL declara 500 unidades y la factura comercial dice 480 unidades, el aforador debe:',
        options: [
          'Aceptar el menor valor y procesar el despacho normalmente',
          'Retener la mercancía para reconocimiento físico y documentar la discrepancia',
          'Solicitar al agente que corrija el BL antes de continuar',
          'Aplicar automáticamente una multa por subfacturación',
        ],
        correct_index: 1,
        explanation: 'Una discrepancia BL vs. factura activa la retención para reconocimiento físico según el Art. 87 Decreto 1600-00. El inspector debe documentar y comparar con la carga real.',
      },
      {
        id: 'e2q3',
        text: '¿Qué canal de riesgo implica únicamente revisión documental sin inspección física?',
        options: ['Canal Rojo', 'Canal Verde', 'Canal Amarillo', 'Canal Azul'],
        correct_index: 2,
        explanation: 'El Canal Amarillo requiere revisión y verificación de los documentos del expediente, pero no implica reconocimiento físico de la mercancía.',
      },
      {
        id: 'e2q4',
        text: 'El INCOTERM CIF significa que el vendedor asume los costos de:',
        options: [
          'Solo el precio de la mercancía en fábrica',
          'Costo de la mercancía y flete hasta el puerto de destino',
          'Costo, flete y seguro hasta el puerto de destino',
          'Costo, flete, seguro y despacho en destino',
        ],
        correct_index: 2,
        explanation: 'CIF (Cost, Insurance and Freight) incluye el costo de la mercancía, el flete marítimo y el seguro hasta el puerto de destino. Es la base de valoración aduanera más común.',
      },
      {
        id: 'e2q5',
        text: 'Para verificar la autenticidad de un Certificado de Origen DR-CAFTA, el inspector debe:',
        options: [
          'Aceptarlo si tiene sello y firma visible',
          'Verificar en el portal oficial del organismo emisor y cruzar con los criterios de origen del tratado',
          'Enviarlo al Ministerio de Relaciones Exteriores para validación',
          'Solicitar al importador una declaración jurada adicional',
        ],
        correct_index: 1,
        explanation: 'Los certificados DR-CAFTA deben verificarse contra el portal del organismo emisor y cumplir con las reglas de origen específicas del tratado (transformación sustancial, acumulación regional).',
      },
      {
        id: 'e2q6',
        text: '¿Cuál es la diferencia entre un Master BL y un House BL?',
        options: [
          'El Master BL es para carga aérea y el House BL para marítima',
          'El Master BL es emitido por el naviero y el House BL por el agente de carga (freight forwarder)',
          'El Master BL incluye seguro y el House BL no',
          'Son términos equivalentes sin diferencia práctica',
        ],
        correct_index: 1,
        explanation: 'El Master BL lo emite la línea naviera al agente de carga. El House BL lo emite el freight forwarder al importador final. En casos de carga consolidada, ambos deben revisarse.',
      },
      {
        id: 'e2q7',
        text: 'Durante un reconocimiento físico, el inspector nota que el número de bultos físicos es 98 y el BL declara 100. ¿Qué acción corresponde?',
        options: [
          'Levantar Acta de Discrepancia y retener para investigación',
          'Aceptar la diferencia por ser menor al 5%',
          'Procesar el despacho y notificar informalmente al agente',
          'Solicitar al transportista una enmienda del BL',
        ],
        correct_index: 0,
        explanation: 'Cualquier discrepancia entre el inventario físico y los documentos debe documentarse en un Acta de Discrepancia. No existe un margen de tolerancia automático.',
      },
      {
        id: 'e2q8',
        text: '¿Qué es el Packing List y cuál es su función en el proceso de aforo?',
        options: [
          'Es la lista de precios de referencia DGA para valoración',
          'Es un documento que detalla el contenido de cada bulto: descripción, peso, unidades y embalaje',
          'Es el documento que autoriza el uso del canal verde',
          'Es el registro interno del inspector de aforo',
        ],
        correct_index: 1,
        explanation: 'El Packing List (lista de empaque) describe el contenido detallado de cada bulto/caja/pallet. Es esencial para el reconocimiento físico y para verificar que lo declarado coincide con lo embarcado.',
      },
      {
        id: 'e2q9',
        text: 'Un importador presenta una factura pro forma en lugar de la factura definitiva. ¿Cuál es la acción correcta?',
        options: [
          'Aceptarla si el valor es similar a precios de referencia',
          'Solicitar la factura comercial definitiva firmada y sellada por el exportador',
          'Procesar con la pro forma y ajustar el valor después',
          'Aplicar el Método 3 de valoración automáticamente',
        ],
        correct_index: 1,
        explanation: 'La factura pro forma no es válida para fines de valoración aduanera. Se requiere la factura comercial definitiva, firmada por el exportador, que represente la transacción real.',
      },
      {
        id: 'e2q10',
        text: 'Un exportador de China presenta una Carta de Crédito (L/C) como método de pago. Esto implica:',
        options: [
          'Mayor riesgo de subfacturación porque el banco no verifica el precio',
          'Menor riesgo de subfacturación porque el banco verifica documentos y el pago corresponde al valor real',
          'No tiene implicación para la valoración aduanera',
          'Permite omitir la verificación de precio de referencia',
        ],
        correct_index: 1,
        explanation: 'La L/C implica menor riesgo de subfacturación porque el banco exige documentos que certifiquen el valor de la transacción antes de efectuar el pago. Es el método de pago más seguro para la DGA.',
      },
    ],
  },
  {
    id: 'eval-3',
    course_id: 'curso-3',
    title: 'Evaluación — Aforo Técnico y Valoración',
    description: 'Prueba avanzada sobre los métodos de valoración OMC, precios de referencia y detección de subfacturación.',
    passing_score: 80,
    time_limit_minutes: 35,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-08',
    questions: [
      {
        id: 'e3q1',
        text: '¿Cuántos métodos de valoración establece el Acuerdo sobre Valoración en Aduana de la OMC?',
        options: ['4 métodos', '5 métodos', '6 métodos', '8 métodos'],
        correct_index: 2,
        explanation: 'El Acuerdo OMC establece 6 métodos en orden jerárquico: Valor de transacción (M1), Mercancías idénticas (M2), Mercancías similares (M3), Deductivo (M4), Reconstruido (M5) y Criterio razonable (M6).',
      },
      {
        id: 'e3q2',
        text: 'Un importador declara televisores 50" a USD 45 por unidad. La base de referencia DGA indica USD 120. ¿Qué porcentaje de diferencia existe y cuál es la acción?',
        options: [
          '62.5% inferior — aplicar Método 1 sin cuestionamiento',
          '62.5% inferior — notificar y solicitar documentación adicional para justificar el valor',
          '166% superior — aceptar el valor declarado',
          'La diferencia no es significativa para accionar',
        ],
        correct_index: 1,
        explanation: 'La diferencia es del 62.5% inferior al precio de referencia (USD 45 vs. USD 120). Esto supera el umbral de alerta y activa la solicitud de documentación adicional al importador según Art. 15 Acuerdo OMC.',
      },
      {
        id: 'e3q3',
        text: '¿Cuándo se puede pasar del Método 1 al Método 2 de valoración?',
        options: [
          'Siempre que el inspector lo considere conveniente',
          'Solo cuando hay dudas razonables sobre el valor de transacción y el importador no puede justificarlo',
          'Cuando el valor declarado supera los USD 10,000',
          'Solo para mercancías provenientes de países de alto riesgo',
        ],
        correct_index: 1,
        explanation: 'Solo se abandona el Método 1 cuando hay dudas fundadas sobre la veracidad del valor declarado y el importador no aporta documentación suficiente para sustentarlo.',
      },
      {
        id: 'e3q4',
        text: 'El valor CIF para efectos de valoración aduanera incluye:',
        options: [
          'Solo el precio de la mercancía en la fábrica del exportador',
          'Precio de la mercancía + flete hasta el puerto dominicano + seguro',
          'Precio de la mercancía + todos los impuestos del país exportador',
          'Precio de la mercancía + comisiones del agente aduanal',
        ],
        correct_index: 1,
        explanation: 'El valor CIF (base para valoración aduanera en RD) incluye el costo de la mercancía (FOB) más el flete hasta el puerto dominicano más el seguro internacional.',
      },
      {
        id: 'e3q5',
        text: 'Un importador presenta un contrato de compraventa que justifica el bajo precio alegando relación de vinculación (empresas relacionadas). El inspector debe:',
        options: [
          'Rechazar automáticamente el valor por la vinculación',
          'Aceptar el valor si el importador demuestra que la vinculación no afectó el precio usando pruebas del Artículo 1.2 del Acuerdo',
          'Aplicar el Método 4 sin más investigación',
          'Elevar el caso a fiscalización sin analizar la documentación',
        ],
        correct_index: 1,
        explanation: 'El Art. 1.2 del Acuerdo OMC permite aceptar el valor de transacción entre partes vinculadas si se demuestra (por valor similar a otros o por análisis de costos) que la vinculación no influenció el precio.',
      },
      {
        id: 'e3q6',
        text: '¿Qué fuente de datos usa la DGA para verificar precios de referencia internacionales por partida arancelaria?',
        options: [
          'Solo las facturas de importaciones anteriores',
          'ITC Trade Map, UN Comtrade y bases de datos internas históricas de la DGA',
          'Solo el precio publicado por el fabricante en su web',
          'El precio promedio de mercado interno dominicano',
        ],
        correct_index: 1,
        explanation: 'La DGA utiliza fuentes internacionales reconocidas (ITC Trade Map, UN Comtrade) y su base histórica interna para establecer precios de referencia por partida del Sistema Armonizado.',
      },
      {
        id: 'e3q7',
        text: 'Una auditoría post-despacho revela que una empresa importó 500 televisores pero solo declaró 350 en el DUA. ¿Qué acción procede?',
        options: [
          'Emitir un aviso de cortesía y archivar el caso',
          'Notificar a la Dirección de Fiscalización para inicio de proceso de ajuste y cobro de diferencias',
          'Anular el despacho retroactivamente',
          'Solicitar al agente aduanal que corrija la declaración',
        ],
        correct_index: 1,
        explanation: 'La subdeclaración de cantidad es una infracción aduanera grave. Se notifica a Fiscalización para el cobro de las diferencias de impuestos más las penalidades establecidas en la Ley 3489-53.',
      },
      {
        id: 'e3q8',
        text: '¿Qué es el Método Deductivo (Método 4) de valoración?',
        options: [
          'Restar los gastos de producción al precio de venta',
          'Tomar el precio de venta en el mercado interno del país importador y restar márgenes, impuestos y gastos',
          'Calcular el valor a partir del costo de materias primas',
          'Promediar el valor de los Métodos 2 y 3',
        ],
        correct_index: 1,
        explanation: 'El Método Deductivo parte del precio de venta unitario en el mercado dominicano y le resta los márgenes de ganancia, costos internos y tributos para llegar al valor en aduana.',
      },
      {
        id: 'e3q9',
        text: 'Si el importador rechaza el ajuste de valor propuesto por la DGA, ¿cuál es su derecho?',
        options: [
          'No tiene ningún derecho una vez notificado el ajuste',
          'Puede presentar una garantía, retirar la mercancía y luego impugnar el ajuste ante la instancia correspondiente',
          'Puede apelar solo ante el Tribunal Superior Administrativo directamente',
          'Debe pagar el ajuste sin posibilidad de impugnación',
        ],
        correct_index: 1,
        explanation: 'El Art. 13 del Acuerdo OMC y la normativa DGA permiten al importador presentar garantía (depósito o fianza), retirar la mercancía y luego impugnar el ajuste ante la instancia de revisión.',
      },
      {
        id: 'e3q10',
        text: 'Un expediente seleccionado para auditoría post-despacho tiene 3 años de antigüedad. ¿Es válida la auditoría?',
        options: [
          'No, prescribe a los 2 años',
          'Sí, la Ley 3489-53 establece un plazo de prescripción de 5 años para infracciones aduaneras',
          'Solo si el importador da su consentimiento',
          'Solo si existe una denuncia formal de terceros',
        ],
        correct_index: 1,
        explanation: 'La Ley 3489-53 establece que las acciones por infracciones aduaneras prescriben en 5 años. Una auditoría de 3 años de antigüedad está dentro del plazo legal.',
      },
    ],
  },
  {
    id: 'eval-4',
    course_id: 'curso-4',
    title: 'Evaluación — Servicio al Contribuyente',
    description: 'Evaluación sobre terminología aduanera, protocolos de atención, Ley 107-13 y manejo de situaciones difíciles.',
    passing_score: 80,
    time_limit_minutes: 25,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-10',
    questions: [
      {
        id: 'e4q1',
        text: '¿Qué es un Agente Aduanal según la normativa DGA?',
        options: [
          'Un inspector de la DGA asignado a un importador',
          'Un profesional autorizado por la DGA para tramitar declaraciones a nombre de importadores y exportadores',
          'Un empleado de la aduana que verifica documentos',
          'Un representante del Ministerio de Comercio para trámites aduaneros',
        ],
        correct_index: 1,
        explanation: 'El Agente Aduanal (o Despachante de Aduana) es un profesional privado, autorizado y registrado ante la DGA, que actúa como mandatario del importador o exportador para los trámites aduaneros.',
      },
      {
        id: 'e4q2',
        text: 'Un importador llama molesto porque su mercancía lleva 5 días retenida. ¿Cuál es la respuesta correcta?',
        options: [
          'Decirle que no puede hacer nada hasta que el jefe regrese',
          'Escuchar con atención, explicar el estado del proceso, dar el número de expediente y comprometerse a dar seguimiento',
          'Transferir la llamada sin explicación',
          'Indicarle que la DGA no da información por teléfono',
        ],
        correct_index: 1,
        explanation: 'La Ley 107-13 garantiza al ciudadano información oportuna y atención digna. El servidor debe escuchar, informar el estado real del proceso y comprometerse con plazos de respuesta.',
      },
      {
        id: 'e4q3',
        text: '¿Cuánto tiempo tiene la DGA para responder una solicitud escrita según la Ley 107-13?',
        options: ['5 días hábiles', '15 días hábiles', '30 días hábiles', '60 días hábiles'],
        correct_index: 1,
        explanation: 'La Ley 107-13 (Derechos de las Personas en sus Relaciones con la Administración) establece 15 días hábiles como plazo general para responder solicitudes de los ciudadanos.',
      },
      {
        id: 'e4q4',
        text: 'Un agente aduanal le ofrece un regalo para "agilizar" el despacho. ¿Qué debe hacer el servidor DGA?',
        options: [
          'Aceptar si el valor es menor de RD$1,000',
          'Rechazar el regalo, documentar el hecho y reportarlo al supervisor inmediato',
          'Devolver el regalo sin documentar para evitar conflictos',
          'Aceptarlo fuera de las instalaciones de la aduana',
        ],
        correct_index: 1,
        explanation: 'Cualquier dádiva o regalo relacionado con las funciones es corrupción. Se debe rechazar, documentar y reportar según el Código de Ética y la Ley 311-14.',
      },
      {
        id: 'e4q5',
        text: '¿Qué significa la partida arancelaria 8528.71.00 en el Sistema Armonizado?',
        options: [
          'Calzado de cuero sin puntera',
          'Receptores de televisión (televisores)',
          'Teléfonos inteligentes',
          'Equipos de computación',
        ],
        correct_index: 1,
        explanation: 'La partida 8528.71 corresponde a "Aparatos receptores de televisión" (televisores) en el Sistema Armonizado de la OMA, utilizado globalmente para clasificar mercancías.',
      },
      {
        id: 'e4q6',
        text: '¿Cuál es la diferencia entre una importación definitiva y una importación temporal?',
        options: [
          'La importación definitiva paga aranceles y la temporal no',
          'La importación definitiva es para consumo permanente y la temporal implica reexportación dentro de un plazo determinado',
          'Solo empresas de zonas francas pueden importar temporalmente',
          'No existe diferencia legal entre ambas',
        ],
        correct_index: 1,
        explanation: 'La importación definitiva implica despacho a consumo con pago total de aranceles. La temporal permite ingresar mercancías para reexportar dentro de un plazo (ej. muestras, maquinaria para reparar).',
      },
      {
        id: 'e4q7',
        text: 'Un agente aduanal se muestra agresivo y alza la voz en ventanilla. La técnica de desescalada correcta es:',
        options: [
          'Alzar la voz también para demostrar autoridad',
          'Bajar el tono de voz, mantener calma, reconocer la frustración y ofrecer soluciones concretas',
          'Ignorar al agente hasta que se calme',
          'Llamar inmediatamente a seguridad y pedir que sea retirado',
        ],
        correct_index: 1,
        explanation: 'La desescalada requiere mantener la calma, hablar en tono bajo y tranquilo, validar la emoción del interlocutor ("entiendo que está frustrado") y enfocar en soluciones.',
      },
      {
        id: 'e4q8',
        text: '¿Qué es el tránsito aduanero?',
        options: [
          'El traslado de mercancías desde el puerto hasta el almacén del importador',
          'El régimen que permite trasladar mercancías bajo control aduanero de una aduana a otra sin pago de derechos',
          'El procedimiento para importar vehículos de uso personal',
          'La circulación de camiones en zona primaria portuaria',
        ],
        correct_index: 1,
        explanation: 'El tránsito aduanero permite mover mercancías extranjeras de una oficina aduanera a otra (ej. de Caucedo a Santiago) bajo control DGA, sin pagar derechos hasta su destino final.',
      },
      {
        id: 'e4q9',
        text: 'Al redactar un oficio oficial de notificación a un agente aduanal, ¿qué elementos son obligatorios?',
        options: [
          'Solo el motivo de la notificación',
          'Número de oficio, fecha, destinatario, motivo, base legal, plazo de respuesta, firma y sello',
          'Solo la firma del director general',
          'El número de expediente y el valor de la mercancía',
        ],
        correct_index: 1,
        explanation: 'Un oficio oficial DGA debe contener número de referencia, fecha, datos del destinatario, asunto, fundamento legal, plazo de respuesta (si aplica), y firma con sello institucional.',
      },
      {
        id: 'e4q10',
        text: '¿Cuál de estos documentos NO es parte del expediente aduanero de una importación típica?',
        options: [
          'Declaración Única Aduanera (DUA)',
          'Conocimiento de Embarque (BL)',
          'Contrato de trabajo del importador',
          'Factura Comercial',
        ],
        correct_index: 2,
        explanation: 'El expediente aduanero incluye DUA, BL, factura, packing list, y permisos requeridos. El contrato de trabajo del importador no forma parte del expediente aduanero.',
      },
    ],
  },
  {
    id: 'eval-5',
    course_id: 'curso-5',
    title: 'Evaluación — Despacho y Permisos',
    description: 'Evaluación sobre VUCE, certificados sanitarios, IGRA y el flujo completo de despacho de mercancías.',
    passing_score: 80,
    time_limit_minutes: 30,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-12',
    questions: [
      {
        id: 'e5q1',
        text: 'Un cargamento de semillas de maíz hibrido llega de EE.UU. ¿Qué permiso VUCE es obligatorio antes del despacho?',
        options: [
          'Solo el pago de aranceles es suficiente',
          'Certificado fitosanitario del MIDA y permiso de importación de semillas del IDIAF',
          'Certificado sanitario del Ministerio de Salud',
          'Permiso de la Dirección de Minería y Combustibles',
        ],
        correct_index: 1,
        explanation: 'Las semillas agrícolas requieren el certificado fitosanitario del MIDA y el permiso de importación de semillas del IDIAF, según la Resolución 007-2015 MIDA y la Ley 289 de vegetales.',
      },
      {
        id: 'e5q2',
        text: '¿Cuál es la diferencia entre un BL original y un telex release?',
        options: [
          'Son documentos equivalentes sin diferencia práctica',
          'El BL original es el documento físico del naviero; el telex release es una instrucción electrónica del naviero al agente de destino para liberar la carga sin BL físico',
          'El telex release lo emite la DGA y el BL original el importador',
          'El BL original es para importaciones y el telex release solo para exportaciones',
        ],
        correct_index: 1,
        explanation: 'El telex release es una autorización electrónica del naviero que permite liberar la carga en destino sin presentar el BL original físico. Es equivalente en práctica moderna.',
      },
      {
        id: 'e5q3',
        text: 'La VUCE muestra el estado "Pendiente de Aprobación" para un permiso del MIDA. ¿Qué debe hacer el personal de despacho?',
        options: [
          'Procesar el despacho y regularizar el permiso después',
          'Detener el despacho hasta que el permiso sea aprobado — no puede liberarse sin VUCE completo',
          'Aceptar una carta del importador comprometiéndose a gestionar el permiso',
          'Cobrar una garantía y liberar con el permiso pendiente',
        ],
        correct_index: 1,
        explanation: 'El despacho no puede ejecutarse con permisos VUCE pendientes. La aprobación de todos los organismos vinculados es condición previa al levante de mercancías controladas.',
      },
      {
        id: 'e5q4',
        text: '¿Qué es el IGRA en el contexto aduanero dominicano?',
        options: [
          'Instituto General de Regulación Agrícola',
          'Permiso de importación para ciertos productos que requieren autorización especial previa al despacho',
          'El impuesto sobre productos industriales',
          'El registro general de agentes aduanales',
        ],
        correct_index: 1,
        explanation: 'El IGRA es una autorización previa requerida para la importación de determinados productos que por su naturaleza (químicos, armas, equipos especiales) requieren control especial.',
      },
      {
        id: 'e5q5',
        text: 'Un embarque de medicamentos llega al aeropuerto sin cadena de frío documentada. El inspector debe:',
        options: [
          'Aceptarlo si la temperatura actual parece adecuada',
          'Retener hasta verificar con DIGEMAPS el tipo de producto y sus requisitos de temperatura',
          'Procesar el despacho y notificar al MINSA después',
          'Devolver el cargamento al origen inmediatamente',
        ],
        correct_index: 1,
        explanation: 'Los medicamentos termolábiles requieren cadena de frío documentada. Se retiene para verificar con DIGEMAPS (Dirección de Medicamentos) si el producto requiere temperatura controlada.',
      },
      {
        id: 'e5q6',
        text: 'Una importación de carne bovina de Brasil requiere:',
        options: [
          'Solo factura y BL',
          'Certificado veterinario del país de origen, permiso MIDA y certificado sanitario del MINSA',
          'Solo el permiso general de importación de alimentos',
          'Certificado de origen MERCOSUR exclusivamente',
        ],
        correct_index: 1,
        explanation: 'Los productos cárnicos requieren certificado veterinario del país origen, permiso de importación del MIDA (autoridad veterinaria) y certificado sanitario del MINSA para consumo humano.',
      },
      {
        id: 'e5q7',
        text: '¿Cuál es el impuesto que recauda la DGA además del arancel en una importación típica?',
        options: [
          'Impuesto sobre la Renta (ISR)',
          'ITBIS (Impuesto a la Transferencia de Bienes Industrializados y Servicios) e Impuesto Selectivo al Consumo cuando aplica',
          'Impuesto sobre Activos',
          'Impuesto al Patrimonio',
        ],
        correct_index: 1,
        explanation: 'La DGA recauda el arancel de importación, el ITBIS (equivalente al IVA, 18% general) y el Impuesto Selectivo al Consumo para productos como alcohol, tabaco y vehículos.',
      },
      {
        id: 'e5q8',
        text: '¿Qué es el Levante en el proceso de despacho aduanero?',
        options: [
          'El procedimiento para elevar una queja ante la DGA',
          'La autorización oficial de la DGA que permite que la mercancía salga de la zona primaria aduanera',
          'La verificación del peso en báscula de la mercancía',
          'El formulario de inscripción de un nuevo agente aduanal',
        ],
        correct_index: 1,
        explanation: 'El Levante es el acto administrativo por el cual la DGA autoriza la salida de la mercancía de la zona primaria (puerto, aeropuerto, frontera) una vez cumplidos todos los requisitos.',
      },
      {
        id: 'e5q9',
        text: 'Un importador solicita despacho urgente de equipos médicos para un hospital. ¿Cómo puede agilizarse?',
        options: [
          'No existe ninguna excepción al procedimiento regular',
          'Puede aplicarse un despacho humanitario o urgente mediante solicitud formal al Director Regional, con documentación del destino final',
          'El agente aduanal puede autorizar el urgente directamente',
          'Solo es posible si la mercancía llega en canal verde automáticamente',
        ],
        correct_index: 1,
        explanation: 'Existen procedimientos de despacho urgente para situaciones especiales (equipos médicos, medicamentos, ayuda humanitaria) mediante solicitud formal a la Dirección Regional con justificación documentada.',
      },
      {
        id: 'e5q10',
        text: 'Al liquidar los impuestos de una importación, el arancel se calcula sobre:',
        options: [
          'El precio FOB (valor en fábrica del exportador)',
          'El valor CIF (costo + seguro + flete hasta el puerto dominicano)',
          'El precio de venta en el mercado dominicano',
          'El precio pagado al agente aduanal',
        ],
        correct_index: 1,
        explanation: 'En República Dominicana, la base imponible para el cálculo del arancel de importación es el valor CIF (Cost, Insurance and Freight) según el Arancel de Aduanas.',
      },
    ],
  },
  {
    id: 'eval-6',
    course_id: 'curso-6',
    title: 'Evaluación — Exportación y Zonas Francas',
    description: 'Evaluación sobre el régimen de exportación, zonas francas (Ley 8-90), verificación de sellos y control de manifiestos.',
    passing_score: 80,
    time_limit_minutes: 30,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-06-15',
    questions: [
      {
        id: 'e6q1',
        text: '¿Cuál es la ley que regula el régimen de Zonas Francas Industriales en la República Dominicana?',
        options: ['Ley 3489-53', 'Ley 155-17', 'Ley 8-90', 'Ley 226-06'],
        correct_index: 2,
        explanation: 'La Ley 8-90 de Promoción de las Zonas Francas Industriales de Exportación es el marco legal que establece los beneficios, obligaciones y el control del régimen de zonas francas.',
      },
      {
        id: 'e6q2',
        text: '¿Cuál es la función del CNZFE en relación con la DGA?',
        options: [
          'El CNZFE es una dependencia interna de la DGA',
          'El CNZFE (Consejo Nacional de Zonas Francas de Exportación) regula los operadores de ZF; la DGA supervisa el control aduanero de las mercancías que entran y salen',
          'El CNZFE aprueba los despachos de mercancías en zonas francas',
          'Son el mismo organismo con dos nombres distintos',
        ],
        correct_index: 1,
        explanation: 'Son organismos distintos con competencias complementarias. CNZFE regula el régimen empresarial de las ZF; la DGA controla el flujo aduanero de mercancías que ingresan o salen de las zonas francas.',
      },
      {
        id: 'e6q3',
        text: 'Un inspector detecta que el sello físico en un contenedor de ZF es #ZF-2026-8821 pero el manifiesto del sistema indica #ZF-2026-8819. ¿Qué acción corresponde?',
        options: [
          'Liberar la mercancía, puede ser un error de digitación',
          'Detener la entrada, documentar la discrepancia y notificar al supervisor y al CNZFE inmediatamente',
          'Aceptar si el importador presenta una carta explicando la diferencia',
          'Corregir el número en el sistema y proceder con el despacho',
        ],
        correct_index: 1,
        explanation: 'La discrepancia de sello es una señal de alerta grave de posible manipulación. Debe detenerse la operación y notificarse a CNZFE para investigación conjunta según la Resolución CNZFE 01-2019.',
      },
      {
        id: 'e6q4',
        text: '¿Qué beneficio fiscal principal tienen las empresas de zonas francas bajo la Ley 8-90?',
        options: [
          'Pagan la mitad del arancel normal',
          'Exoneración total de aranceles, ITBIS y otros impuestos sobre mercancías de producción para exportación',
          'Solo pagan el 5% de impuesto sobre la renta',
          'Acceden a crédito fiscal del Estado dominicano',
        ],
        correct_index: 1,
        explanation: 'El régimen de zonas francas bajo Ley 8-90 otorga exoneración total de aranceles, ITBIS e impuestos sobre la mercancía destinada a la producción de exportación, como incentivo al comercio internacional.',
      },
      {
        id: 'e6q5',
        text: 'Un exportador de cacao declara un valor FOB de USD 3,000/TM, pero el precio ICE (mercado internacional de referencia) es USD 4,467/TM. ¿Qué implica esta diferencia?',
        options: [
          'Es normal, los precios locales siempre son menores',
          'Posible subfacturación de exportación — debe retenerse y solicitar documentación que justifique el precio',
          'El inspector debe aceptar el precio sin cuestionamiento',
          'Solo aplica el precio ICE para café, no para cacao',
        ],
        correct_index: 1,
        explanation: 'Una diferencia del 33% respecto al precio internacional de referencia activa la sospecha de subfacturación de exportación, que puede estar vinculada a lavado de activos (Ley 155-17).',
      },
      {
        id: 'e6q6',
        text: '¿Qué documento es obligatorio para exportar productos agrícolas dominicanos a EE.UU. bajo el DR-CAFTA?',
        options: [
          'Declaración jurada del exportador',
          'Certificado de Origen DR-CAFTA emitido por el organismo autorizado',
          'Solo la factura comercial con descripción detallada',
          'Permiso del Banco Central de la República Dominicana',
        ],
        correct_index: 1,
        explanation: 'Para acceder a las preferencias arancelarias del DR-CAFTA, las exportaciones deben acompañarse del Certificado de Origen DR-CAFTA, emitido por el Centro de Exportación e Inversión (CEI-RD) u organismo autorizado.',
      },
      {
        id: 'e6q7',
        text: '¿Cuál es el proceso correcto de precintado en una exportación marítima?',
        options: [
          'El exportador sella el contenedor sin supervisión DGA',
          'El inspector DGA supervisa el llenado, verifica el contenido, coloca y registra el precinto con el número en el DUA de exportación',
          'El agente marítimo coloca el precinto al recibir la carga en el terminal',
          'El precinto lo instala el capitán del buque antes de zarpar',
        ],
        correct_index: 1,
        explanation: 'El precinto de exportación debe ser colocado bajo supervisión del inspector DGA, quien verifica el contenido y registra el número del precinto en la DUA de exportación para control.',
      },
      {
        id: 'e6q8',
        text: '¿Qué ocurre si una empresa de zona franca vende mercancía al mercado nacional dominicano sin autorización?',
        options: [
          'Solo debe pagar el ITBIS correspondiente',
          'Incurre en una infracción grave — debe pagar todos los tributos exonerados más multas y puede perder el estatus de zona franca',
          'Puede hacerlo libremente si notifica al CNZFE',
          'Paga el arancel preferencial del DR-CAFTA',
        ],
        correct_index: 1,
        explanation: 'La venta al mercado nacional sin autorización es una infracción al régimen ZF. Implica el pago de todos los tributos exonerados, más penalidades, y puede resultar en la cancelación del beneficio.',
      },
      {
        id: 'e6q9',
        text: 'El Manifiesto de Zona Franca debe presentarse ante la DGA:',
        options: [
          'Solo al cierre del año fiscal',
          'Con cada ingreso o salida de mercancías que supere el umbral establecido por CNZFE',
          'Únicamente cuando la DGA lo solicite expresamente',
          'Solo para exportaciones, no para ingresos a la zona franca',
        ],
        correct_index: 1,
        explanation: 'El operador de ZF debe presentar manifiestos ante DGA por cada movimiento de mercancía (ingreso y salida) que supere los umbrales establecidos en el Reglamento de Zonas Francas.',
      },
      {
        id: 'e6q10',
        text: '¿Qué es el canal de riesgo en exportación y cómo difiere del de importación?',
        options: [
          'Es el mismo sistema con los mismos criterios que importación',
          'En exportación también existe selectividad (Verde, Amarillo, Rojo) pero los criterios son distintos: se enfoca en control de valor, restricciones de exportación y lavado de activos',
          'No existe canal de riesgo en exportaciones, solo en importaciones',
          'El canal de exportación es determinado solo por el agente aduanal',
        ],
        correct_index: 1,
        explanation: 'La selectividad en exportación (Verde/Amarillo/Rojo) existe pero con criterios propios: precio de referencia, restricciones de exportación (bienes protegidos), y alertas de lavado de activos (Ley 155-17).',
      },
    ],
  },
  {
    id: 'eval-7',
    course_id: 'curso-7',
    title: 'Evaluación — Recepción de Transporte Marítimo',
    description: 'Evaluación sobre la gestión del manifiesto de carga marítima y las solicitudes de corrección de datos.',
    passing_score: 80,
    time_limit_minutes: 25,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-07-01',
    questions: [
      {
        id: 'e7q1',
        text: '¿Qué es el manifiesto de carga marítima?',
        options: [
          'La factura comercial de la mercancía transportada',
          'El documento que declara la totalidad de la carga a bordo del buque, presentado por el agente naviero o transportista',
          'El certificado de origen de la mercancía',
          'El contrato entre el importador y el agente aduanal',
        ],
        correct_index: 1,
        explanation: 'El manifiesto de carga es la declaración que presenta el transportista (naviero) con el detalle de toda la carga a bordo del buque, base para el control aduanero de la mercancía que arriba.',
      },
      {
        id: 'e7q2',
        text: 'Al recibir el manifiesto de carga, el funcionario de Recepción debe primero:',
        options: [
          'Registrarlo directamente en el sistema sin más revisión',
          'Validar que la información esté completa y sea consistente antes de registrarlo',
          'Enviarlo al área de Aforo sin revisión previa',
          'Esperar a que el consignatario lo solicite',
        ],
        correct_index: 1,
        explanation: 'La validación de completitud y consistencia del manifiesto es el primer paso antes de su registro formal en el sistema institucional.',
      },
      {
        id: 'e7q3',
        text: '¿Para qué sirve el Conocimiento de Embarque (BL) dentro del manifiesto de carga?',
        options: [
          'Para calcular el arancel de la mercancía',
          'Para identificar cada consignación individual dentro de la carga total declarada por el buque',
          'Para autorizar el levante de la mercancía',
          'Para clasificar la mercancía en el Sistema Armonizado',
        ],
        correct_index: 1,
        explanation: 'El BL identifica cada consignación (embarque individual) dentro de la carga total del buque, vinculando la mercancía a su consignatario correspondiente.',
      },
      {
        id: 'e7q4',
        text: 'Un consignatario solicita corregir su nombre en un BL por un error de digitación del agente naviero. El funcionario de Recepción debe:',
        options: [
          'Aplicar el cambio de inmediato porque el consignatario lo solicita',
          'Validar la solicitud contra la documentación de respaldo antes de aplicar la corrección',
          'Rechazar la solicitud porque el BL no puede corregirse nunca',
          'Remitir el caso directamente a Despacho',
        ],
        correct_index: 1,
        explanation: 'Toda corrección requiere documentación de respaldo (carta del naviero o documento de identidad) que la sustente antes de aplicarse — no basta con la solicitud verbal.',
      },
      {
        id: 'e7q5',
        text: '¿Qué documentación se necesita para corregir el número de chasis (VIN) de un vehículo en el manifiesto?',
        options: [
          'Basta con la declaración verbal del consignatario',
          'El documento original del fabricante o naviero que certifique el VIN correcto',
          'Una fotografía del vehículo',
          'No es posible corregir el VIN una vez manifestado',
        ],
        correct_index: 1,
        explanation: 'La corrección de datos identificativos de vehículos (VIN, chasis, motor) requiere el documento original que certifique el dato correcto, dada su relevancia para el registro del vehículo.',
      },
      {
        id: 'e7q6',
        text: 'El manifiesto presenta una inconsistencia entre la cantidad de bultos declarada y la información del BL. El funcionario debe:',
        options: [
          'Registrar el manifiesto como conforme y continuar',
          'Documentar la inconsistencia y no registrarlo como conforme hasta resolverla',
          'Corregir la cifra a su criterio para agilizar el trámite',
          'Ignorar la diferencia si es menor a 5 bultos',
        ],
        correct_index: 1,
        explanation: 'Cualquier inconsistencia debe documentarse y resolverse antes de registrar el manifiesto como conforme — no existe un margen de tolerancia automático.',
      },
      {
        id: 'e7q7',
        text: '¿Qué condición debe cumplir un manifiesto para continuar al proceso de aforo?',
        options: [
          'Que el consignatario lo apruebe',
          'Estar validado y registrado sin inconsistencias pendientes',
          'Que tenga menos de 24 horas de haber arribado',
          'Que el agente naviero lo firme dos veces',
        ],
        correct_index: 1,
        explanation: 'Solo un manifiesto validado, registrado y sin inconsistencias pendientes puede continuar al siguiente paso del proceso aduanero.',
      },
      {
        id: 'e7q8',
        text: 'Un agente de aduanas solicita corregir el consignatario de una declaración ya vinculada al manifiesto. Corresponde:',
        options: [
          'Aplicar el cambio sin documentación adicional',
          'Verificar la solicitud, requerir la documentación de respaldo y registrar el cambio con trazabilidad',
          'Negar cualquier corrección de consignatario una vez vinculada',
          'Remitir el caso a Zona Franca',
        ],
        correct_index: 1,
        explanation: 'Toda corrección de consignatario requiere verificación y documentación de respaldo (carta de cesión o corrección), registrando el cambio de forma trazable.',
      },
      {
        id: 'e7q9',
        text: '¿Por qué es importante dar seguimiento y cierre formal a una solicitud de corrección?',
        options: [
          'No es realmente necesario, es un trámite administrativo menor',
          'Para dejar trazabilidad del cambio y evitar inconsistencias futuras en el expediente',
          'Solo para efectos estadísticos internos',
          'Porque lo exige el consignatario en todos los casos',
        ],
        correct_index: 1,
        explanation: 'El cierre formal con trazabilidad evita que queden cambios sin registrar, lo que podría generar inconsistencias en etapas posteriores del proceso aduanero.',
      },
      {
        id: 'e7q10',
        text: 'Durante la atención a un consignatario que solicita una corrección, el funcionario debe:',
        options: [
          'Indicarle que vuelva otro día con toda la documentación sin más explicación',
          'Orientar con claridad qué documentación falta y los pasos siguientes del trámite',
          'Aplicar la corrección de inmediato para evitar reclamos',
          'Remitirlo directamente a la Dirección General',
        ],
        correct_index: 1,
        explanation: 'La orientación clara sobre los requisitos y pasos pendientes es parte esencial de la atención al usuario durante una solicitud de corrección.',
      },
    ],
  },
  {
    id: 'eval-8',
    course_id: 'curso-8',
    title: 'Evaluación — Celadores y Seguridad Portuaria',
    description: 'Evaluación sobre control de acceso, verificación de documentación y protocolos ante incidentes en el puerto.',
    passing_score: 80,
    time_limit_minutes: 25,
    max_attempts: 3,
    is_final: true,
    created_at: '2026-07-01',
    questions: [
      {
        id: 'e8q1',
        text: 'Un camionero llega sin la carta de ruta correspondiente pero dice conocer al supervisor. ¿Qué debe hacer el celador?',
        options: [
          'Autorizar el ingreso porque conoce al supervisor',
          'No autorizar el ingreso sin la documentación requerida, independientemente de a quién diga conocer',
          'Dejarlo pasar y notificar después',
          'Pedirle que llame al supervisor desde su teléfono personal',
        ],
        correct_index: 1,
        explanation: 'El control de acceso se basa en la documentación requerida, no en relaciones personales alegadas. Sin carta de ruta válida, no corresponde autorizar el ingreso.',
      },
      {
        id: 'e8q2',
        text: '¿Cuáles son las tres zonas del puerto que debe distinguir el celador?',
        options: [
          'Zona norte, zona sur y zona central',
          'Área pública, área restringida y zona primaria aduanera',
          'Zona de carga, zona de descarga y zona de espera',
          'Terminal 1, terminal 2 y terminal 3',
        ],
        correct_index: 1,
        explanation: 'El área pública, el área restringida y la zona primaria aduanera tienen niveles de control de acceso distintos, y el celador debe aplicar el protocolo correspondiente a cada una.',
      },
      {
        id: 'e8q3',
        text: 'Un vehículo se presenta con la carta de ruta vigente pero sin la licencia de conducir del chofer. El celador debe:',
        options: [
          'Permitir el ingreso porque la carta de ruta es lo principal',
          'Detener el ingreso hasta que se presente la documentación completa del conductor',
          'Permitir el ingreso si el chofer promete traerla luego',
          'Registrar el vehículo como excepción y continuar',
        ],
        correct_index: 1,
        explanation: 'El ingreso requiere documentación completa tanto del vehículo como del conductor. La carta de ruta vigente no sustituye la licencia de conducir.',
      },
      {
        id: 'e8q4',
        text: '¿Qué documentos de identificación son válidos para que un visitante ingrese al puerto?',
        options: [
          'Solo el carnet institucional de la DGA',
          'Carnet institucional, licencia de conducir o pasaporte vigente, según corresponda',
          'Cualquier documento con foto, sin excepción',
          'Basta con dar el nombre completo verbalmente',
        ],
        correct_index: 1,
        explanation: 'El celador debe verificar un documento de identificación oficial y vigente (carnet institucional, licencia o pasaporte) apropiado al tipo de visitante.',
      },
      {
        id: 'e8q5',
        text: 'Se detecta un contenedor con el sello dañado en el área de patio. ¿Cuál es el primer paso del celador?',
        options: [
          'Abrir el contenedor para revisar su contenido',
          'Reportarlo de inmediato según protocolo y documentarlo en el acta de incidente, sin manipular el contenedor',
          'Ignorarlo si no hay indicios visibles de robo',
          'Esperar al siguiente turno para reportarlo',
        ],
        correct_index: 1,
        explanation: 'El celador reporta y documenta el incidente sin manipular el contenedor, preservando la cadena de custodia hasta que el área competente intervenga.',
      },
      {
        id: 'e8q6',
        text: '¿Qué es la cadena de custodia y por qué el celador forma parte de ella?',
        options: [
          'Es un procedimiento exclusivo de la Policía Nacional, no aplica al celador',
          'Es el registro continuo de quién tuvo contacto con una mercancía o evidencia; el celador la inicia al controlar el acceso y debe preservarla sin alterar nada',
          'Es el registro de los turnos de trabajo del personal de seguridad',
          'Es el inventario de mercancía en depósito fiscal',
        ],
        correct_index: 1,
        explanation: 'El celador es parte activa de la cadena de custodia desde el control de acceso, por lo que debe evitar cualquier manipulación que pueda comprometerla.',
      },
      {
        id: 'e8q7',
        text: 'Una persona se presenta como supervisor pero no porta su carnet institucional. El celador debe:',
        options: [
          'Autorizar el acceso porque dice ser supervisor',
          'No autorizar el acceso hasta verificar la identidad por otro medio válido, sin importar el cargo que diga tener',
          'Pedirle que firme una declaración jurada en el momento',
          'Permitir el acceso solo por esta vez',
        ],
        correct_index: 1,
        explanation: 'El cargo alegado no sustituye la verificación de identidad. Sin carnet u otro medio válido de verificación, no corresponde autorizar el acceso.',
      },
      {
        id: 'e8q8',
        text: '¿Qué campos son obligatorios en el libro de registro de entradas y salidas?',
        options: [
          'Solo el nombre de la persona',
          'Hora, nombre, cédula, placa del vehículo y destino dentro del puerto',
          'Solo la hora de entrada',
          'El nombre de la empresa únicamente',
        ],
        correct_index: 1,
        explanation: 'El registro completo (hora, nombre, cédula, placa y destino) es indispensable para mantener trazabilidad de todo movimiento dentro del puerto.',
      },
      {
        id: 'e8q9',
        text: 'Se declara una emergencia en el área restringida. ¿Cuál es el protocolo del celador?',
        options: [
          'Abandonar su puesto sin reportar',
          'Seguir el protocolo de evacuación establecido y reportar de inmediato a operaciones y al supervisor',
          'Esperar instrucciones sin actuar',
          'Cerrar el acceso y no reportar hasta que termine su turno',
        ],
        correct_index: 1,
        explanation: 'Ante una emergencia, el celador debe seguir el protocolo de evacuación y reportar de inmediato, manteniendo la comunicación con operaciones y su supervisor.',
      },
      {
        id: 'e8q10',
        text: '¿Con qué áreas debe coordinar el celador durante una operación sensible, como un expediente de alto riesgo?',
        options: [
          'No necesita coordinar con otras áreas, su función es independiente',
          'Con Aforo y Despacho, manteniendo comunicación en tiempo real según el protocolo establecido',
          'Únicamente con la Dirección General',
          'Solo con el agente naviero',
        ],
        correct_index: 1,
        explanation: 'El celador coordina con Aforo y Despacho en operaciones sensibles, comunicándose en tiempo real para garantizar el control conjunto de la operación.',
      },
    ],
  },
];

/* ─── State for retry tracking (per-session) ───────────────────────────────── */
interface AttemptRecord { evalId: string; lastFailed: number; }

interface EvaluationsProps {
  /** Id de evaluación (ver DEMO_EVALS) para abrirla y comenzarla directamente,
   *  usado por el botón "Evaluación" de cada área en Capacitaciones. */
  initialEvalId?: string;
  /** Se incrementa en cada navigate() de App.tsx — garantiza que el efecto de
   *  auto-inicio se repita aunque se navegue dos veces seguidas a la misma evaluación. */
  navSeq?: number;
}

export default function Evaluations({ initialEvalId, navSeq }: EvaluationsProps) {
  const { isDemo } = useAuth();
  const [view, setView] = useState<View>('list');
  useAntiCopyKeys(view === 'taking');
  const [evals, setEvals] = useState<Evaluation[]>(DEMO_EVALS);
  const [selected, setSelected] = useState<Evaluation | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [wrongPicks, setWrongPicks] = useState<(number | null)[]>([]);
  const [attemptCounts, setAttemptCounts] = useState<number[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [failedAttempts, setFailedAttempts] = useState<AttemptRecord[]>([]);

  useEffect(() => {
    if (isDemo) return;
    supabase.from('evaluations').select('*, course:courses(title)').then(({ data }) => {
      if (data && data.length > 0) setEvals(data as Evaluation[]);
    });
  }, [isDemo]);

  useEffect(() => {
    if (view !== 'taking' || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) { clearInterval(timer); submitEval(); return 0; }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [view, timeLeft]);

  const canRetry = (evalId: string): { ok: boolean; minutesLeft: number } => {
    const record = failedAttempts.find((r) => r.evalId === evalId);
    if (!record) return { ok: true, minutesLeft: 0 };
    const elapsed = Date.now() - record.lastFailed;
    const msIn24h = 24 * 60 * 60 * 1000;
    if (elapsed >= msIn24h) return { ok: true, minutesLeft: 0 };
    const minutesLeft = Math.ceil((msIn24h - elapsed) / (60 * 1000));
    return { ok: false, minutesLeft };
  };

  const startEval = (ev: Evaluation) => {
    const shuffledQuestions = ev.questions.map((q) => {
      const { options, correctIndex } = shuffleWithCorrectIndex(q.options, q.correct_index);
      return { ...q, options, correct_index: correctIndex };
    });
    setSelected({ ...ev, questions: shuffledQuestions });
    setAnswers(new Array(ev.questions.length).fill(null));
    setWrongPicks(new Array(ev.questions.length).fill(null));
    setAttemptCounts(new Array(ev.questions.length).fill(0));
    setCurrentQ(0);
    setScore(0);
    setTimeLeft((ev.time_limit_minutes ?? 30) * 60);
    setView('taking');
  };

  /* ─── Al llegar desde el botón "Evaluación" de un área específica, abre y
     comienza directamente SU examen en vez de mostrar la lista completa. ─── */
  useEffect(() => {
    if (!initialEvalId) return;
    const ev = evals.find((e) => e.id === initialEvalId);
    if (ev) startEval(ev);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo debe repetirse cuando cambia el destino (navSeq), no en cada render
  }, [initialEvalId, navSeq, evals]);

  const pickAnswer = (j: number) => {
    if (!selected) return;
    const q = selected.questions[currentQ];
    if (j === q.correct_index) {
      const newAnswers = [...answers];
      newAnswers[currentQ] = j;
      setAnswers(newAnswers);
      const newWrong = [...wrongPicks];
      newWrong[currentQ] = null;
      setWrongPicks(newWrong);
    } else {
      const newWrong = [...wrongPicks];
      newWrong[currentQ] = j;
      setWrongPicks(newWrong);
      const newCounts = [...attemptCounts];
      newCounts[currentQ] += 1;
      setAttemptCounts(newCounts);
    }
  };

  const maxUnlocked = answers.reduce<number>((acc, a, i) => (a !== null && i === acc ? acc + 1 : acc), 0);

  const submitEval = () => {
    if (!selected) return;
    const correct = selected.questions.filter((q, i) => answers[i] === q.correct_index).length;
    const s = Math.round((correct / selected.questions.length) * 100);
    setScore(s);
    if (s < selected.passing_score) {
      setFailedAttempts((prev) => {
        const next = prev.filter((r) => r.evalId !== selected.id);
        next.push({ evalId: selected.id, lastFailed: Date.now() });
        return next;
      });
    }
    setView('result');
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  /* ── Result view ── */
  if (view === 'result' && selected) {
    const passed = score >= selected.passing_score;
    const correct = selected.questions.filter((q, i) => answers[i] === q.correct_index).length;

    return (
      <div className="p-6 max-w-3xl">
        <div className={`card p-6 border-2 ${passed ? 'border-emerald-300 dark:border-emerald-700/50' : 'border-red-300 dark:border-red-700/50'} mb-5`}>
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold flex-shrink-0 ${passed ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
              {score}%
            </div>
            <div>
              <div className={`text-lg font-bold ${passed ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
                {passed ? 'Evaluación Aprobada' : 'Evaluación No Aprobada'}
              </div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                {correct} de {selected.questions.length} correctas · Mínimo: {selected.passing_score}%
              </div>
              {!passed && (
                <div className="flex items-center gap-1.5 mt-1 text-xs text-amber-600 dark:text-amber-400">
                  <RotateCcw className="w-3 h-3" />
                  Puede repasar el material y volver a intentarlo desde cero cuando quiera
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          {selected.questions.map((q, i) => {
            const userAns = answers[i];
            const isCorrect = userAns === q.correct_index;
            return (
              <div key={q.id} className={`card p-4 border-l-4 ${isCorrect ? 'border-l-emerald-400' : 'border-l-red-400'}`}>
                <div className="flex items-start gap-2 mb-3">
                  {isCorrect
                    ? <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                    : <XCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />}
                  <div className="text-sm font-medium text-slate-800 dark:text-slate-100 flex-1">{i + 1}. {q.text}</div>
                  {attemptCounts[i] > 0 && (
                    <span className="text-2xs text-amber-600 dark:text-amber-400 flex-shrink-0">{attemptCounts[i]} intento{attemptCounts[i] > 1 ? 's' : ''} fallido{attemptCounts[i] > 1 ? 's' : ''}</span>
                  )}
                </div>
                <div className="pl-6 space-y-1">
                  {q.options.map((opt, j) => (
                    <div key={j} className={`text-sm px-3 py-1.5 rounded ${
                      j === q.correct_index ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-300 font-medium'
                      : j === userAns && !isCorrect ? 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300'
                      : 'text-slate-500 dark:text-slate-400'
                    }`}>
                      {j === q.correct_index ? '✓ ' : j === userAns && !isCorrect ? '✗ ' : '   '}{opt}
                    </div>
                  ))}
                </div>
                {q.explanation && (
                  <div className="mt-2 pl-6 text-xs text-slate-500 dark:text-slate-400 italic">{q.explanation}</div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex gap-3">
          <button onClick={() => setView('list')} className="btn-secondary flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <button onClick={() => startEval(selected)} className="btn-primary flex items-center gap-2">
            <RotateCcw className="w-4 h-4" /> Volver a intentar desde cero
          </button>
        </div>
      </div>
    );
  }

  /* ── Taking view ── */
  if (view === 'taking' && selected) {
    const q = selected.questions[currentQ];
    return (
      <div className="p-6 max-w-2xl" onContextMenu={(e) => e.preventDefault()}>
        <div className="card p-4 mb-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-2">
            <span className="font-medium text-slate-700 dark:text-slate-200">{selected.title}</span>
            <span className={`flex items-center gap-1 font-medium ${timeLeft < 300 ? 'text-red-500' : 'text-amber-600 dark:text-amber-400'}`}>
              <Clock className="w-3.5 h-3.5" />
              {formatTime(timeLeft)}
            </span>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-slate-500 dark:text-slate-400">Pregunta {currentQ + 1} de {selected.questions.length}</span>
            <span className="text-xs text-slate-400">·</span>
            <span className="text-xs text-emerald-600 dark:text-emerald-400">
              {answers.filter((a) => a !== null).length} respondidas
            </span>
          </div>
          <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-dga-blue rounded-full transition-all duration-300"
              style={{ width: `${((currentQ + 1) / selected.questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="card p-6">
          <h3
            className="text-base font-semibold text-slate-800 dark:text-slate-100 mb-5 leading-snug select-none"
            onCopy={(e) => e.preventDefault()}
            onContextMenu={(e) => e.preventDefault()}
          >
            {currentQ + 1}. {q.text}
          </h3>
          <div className="space-y-2" onCopy={(e) => e.preventDefault()}>
            {q.options.map((opt, j) => {
              const isChosenCorrect = answers[currentQ] === j;
              const isChosenWrong = wrongPicks[currentQ] === j;
              return (
                <label
                  key={j}
                  className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all select-none ${
                    isChosenCorrect
                      ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20'
                      : isChosenWrong
                        ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                        : 'border-dga-border dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                    isChosenCorrect ? 'border-emerald-500' : isChosenWrong ? 'border-red-500' : 'border-slate-300 dark:border-slate-500'
                  }`}>
                    {isChosenCorrect && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                    {isChosenWrong && <XCircle className="w-4 h-4 text-red-500" />}
                  </div>
                  <input
                    type="radio"
                    className="sr-only"
                    name={`q-${currentQ}`}
                    checked={isChosenCorrect}
                    onChange={() => pickAnswer(j)}
                  />
                  <span className="text-sm text-slate-700 dark:text-slate-300">{opt}</span>
                </label>
              );
            })}
          </div>

          {wrongPicks[currentQ] !== null && answers[currentQ] === null && (
            <div className="flex items-start gap-2 mt-3 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/30 rounded-lg px-3 py-2">
              <XCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                Respuesta incorrecta. Intenta de nuevo — no podrás avanzar hasta seleccionar la opción correcta.
                {q.explanation && <><br /><span className="italic">{q.explanation}</span></>}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100 dark:border-slate-700">
            <button
              disabled={currentQ === 0}
              onClick={() => setCurrentQ(currentQ - 1)}
              className="btn-secondary text-sm disabled:opacity-40"
            >
              Anterior
            </button>
            <div className="flex gap-1.5 flex-wrap justify-center">
              {selected.questions.map((_, i) => (
                <button
                  key={i}
                  disabled={i > maxUnlocked}
                  onClick={() => setCurrentQ(i)}
                  className={`w-7 h-7 rounded text-xs font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                    i === currentQ ? 'bg-dga-blue text-white'
                    : answers[i] !== null ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                    : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-600'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            {currentQ < selected.questions.length - 1 ? (
              <button
                onClick={() => setCurrentQ(currentQ + 1)}
                disabled={answers[currentQ] !== q.correct_index}
                className="btn-primary text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Siguiente
              </button>
            ) : (
              <button
                onClick={submitEval}
                disabled={answers.some((a) => a === null)}
                className="btn-primary text-sm disabled:opacity-50"
              >
                Enviar respuestas
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ── List view ── */
  const courseNames: Record<string, string> = {
    'curso-1': 'Inducción General DGA',
    'curso-2': 'Aforo — Verificación Documental',
    'curso-3': 'Aforo Técnico — Valoración',
    'curso-4': 'Servicio al Contribuyente',
    'curso-5': 'Despacho — Permisos',
    'curso-6': 'Exportación y Zonas Francas',
    'curso-7': 'Recepción de Transporte Marítimo',
    'curso-8': 'Celadores y Seguridad',
  };

  return (
    <div className="p-6">
      <div className="mb-5">
        <h2 className="page-title">Evaluaciones</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Evaluaciones de capacitación · Mínimo aprobatorio: 80% · Puede reiniciar cualquier evaluación desde cero cuando quiera
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {evals.map((ev) => {
          const retry = canRetry(ev.id);
          return (
            <div key={ev.id} className="card p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center flex-shrink-0">
                  <ClipboardList className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                </div>
                <span className="badge badge-red">Final</span>
              </div>
              <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{ev.title}</h4>
              {isDemo && ev.course_id && courseNames[ev.course_id] && (
                <div className="text-xs text-dga-blue dark:text-blue-400 mb-2 font-medium">{courseNames[ev.course_id]}</div>
              )}
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">{ev.description}</p>
              <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{ev.questions.length} preguntas de opción múltiple</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{ev.time_limit_minutes} minutos límite</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Aprobación: {ev.passing_score}% · Se puede repetir desde cero cuando quiera</span>
                </div>
              </div>
              <button
                onClick={() => startEval(ev)}
                className="btn-primary w-full text-sm flex items-center justify-center gap-2"
              >
                {retry.ok ? 'Iniciar Evaluación' : 'Volver a intentar desde cero'} <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
