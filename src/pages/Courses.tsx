import React, { useState, useEffect } from 'react';
import {
  Clock, ChevronRight, Search, Play, FileText,
  ClipboardList, Award, ArrowLeft, CheckCircle, Star, Lock,
  Layers, Building2, Package, FileCheck, Globe2,
  HelpCircle, Monitor, PlayCircle, ScrollText, BadgeCheck,
  MessageSquare, Scale, Truck, BarChart2, ShieldCheck, ChevronDown, ChevronUp,
  Video, Anchor, Lightbulb, AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/Toast';
import { useInductionStatus } from '../lib/induction';
import type { PageKey } from '../components/Layout';

/* ══════════════════════════════════════════════════════════════════════════════
   TIPOS
══════════════════════════════════════════════════════════════════════════════ */
type SubModuleType = 'teoria' | 'practica' | 'documental' | 'evaluacion' | 'material' | 'verificacion_fisica';
type SubModuleStatus = 'locked' | 'available' | 'in_progress' | 'completed';

interface CheckpointOption { text: string; correct: boolean }

/** Mini-caso de refuerzo insertado tras un grupo de temas del acordeón (no es
 *  una evaluación formal — no bloquea el avance, solo da retroalimentación). */
interface ModuleCheckpoint {
  afterTopicIndex: number; // se inserta justo después de este tema (0-based)
  quien?: string;
  situacion: string;
  opciones: CheckpointOption[];
  explicacion: string;
}

interface InteractiveModuleContent {
  reflections: string[];        // 1:1 con topics — mini-reflexión de 2-3 líneas por tema
  checkpoints: ModuleCheckpoint[]; // ordenados por afterTopicIndex ascendente
}

interface SubModule {
  type: SubModuleType;
  title: string;
  duration: string;
  description: string;
  topics: string[];
  score?: number;           // si es evaluacion y está completada
  interactive?: InteractiveModuleContent; // acordeón + checkpoints en vez de lista estática
}

interface Department {
  id: string;
  title: string;
  area: string;
  icon: React.ElementType;
  areaColor: string;        // Tailwind clases badge
  headerColor: string;      // gradiente del encabezado
  duration_hours: number;
  level: 'Básico' | 'Intermedio' | 'Avanzado';
  description: string;
  objectives: string[];
  subModules: SubModule[];
  // progreso demo: cuántos sub-módulos completados (0-4)
  demoCompleted: number;
  /** Id de la evaluación (Evaluations.tsx → DEMO_EVALS) que corresponde a este
   *  departamento, para que "Evaluación" abra directamente SU examen. */
  evalId?: string;
}

/* ══════════════════════════════════════════════════════════════════════════════
   CONFIG VISUAL POR TIPO DE SUB-MÓDULO
══════════════════════════════════════════════════════════════════════════════ */
const MODULE_META: Record<SubModuleType, {
  label: string;
  icon: React.ElementType;
  badgeClass: string;
  bgClass: string;
  borderClass: string;
  iconClass: string;
  number: number;
}> = {
  teoria: {
    label: 'Módulo Teórico',
    icon: PlayCircle,
    badgeClass: 'badge-blue',
    bgClass: 'bg-blue-50 dark:bg-blue-900/10',
    borderClass: 'border-blue-200 dark:border-blue-700/40',
    iconClass: 'text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30',
    number: 1,
  },
  practica: {
    label: 'Módulo Práctico',
    icon: Monitor,
    badgeClass: 'badge-purple',
    bgClass: 'bg-violet-50 dark:bg-violet-900/10',
    borderClass: 'border-violet-200 dark:border-violet-700/40',
    iconClass: 'text-violet-600 dark:text-violet-400 bg-violet-100 dark:bg-violet-900/30',
    number: 2,
  },
  documental: {
    label: 'Módulo Documental',
    icon: ScrollText,
    badgeClass: 'badge-yellow',
    bgClass: 'bg-amber-50 dark:bg-amber-900/10',
    borderClass: 'border-amber-200 dark:border-amber-700/40',
    iconClass: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/30',
    number: 3,
  },
  evaluacion: {
    label: 'Evaluación y Retroalimentación',
    icon: BadgeCheck,
    badgeClass: 'badge-green',
    bgClass: 'bg-emerald-50 dark:bg-emerald-900/10',
    borderClass: 'border-emerald-200 dark:border-emerald-700/40',
    iconClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-900/30',
    number: 4,
  },
  material: {
    label: 'Material de Estudio',
    icon: FileText,
    badgeClass: 'badge-orange',
    bgClass: 'bg-orange-50 dark:bg-orange-900/10',
    borderClass: 'border-orange-200 dark:border-orange-700/40',
    iconClass: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/30',
    number: 2,
  },
  verificacion_fisica: {
    label: 'Simulador de Verificación Física',
    icon: Package,
    badgeClass: 'badge-blue',
    bgClass: 'bg-sky-50 dark:bg-sky-900/10',
    borderClass: 'border-sky-200 dark:border-sky-700/40',
    iconClass: 'text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-900/30',
    number: 5,
  },
};

/* ══════════════════════════════════════════════════════════════════════════════
   DATOS — 6 DEPARTAMENTOS × 4 SUB-MÓDULOS
══════════════════════════════════════════════════════════════════════════════ */
const DEPARTMENTS: Department[] = [
  /* ─── 1. Recepción de Entrada y Salida de Transporte Marítimo ──────────── */
  {
    id: 'recepcion',
    title: 'Recepción de Entrada y Salida de Transporte Marítimo',
    area: 'Recepción',
    icon: Anchor,
    areaColor: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-300',
    headerColor: 'from-cyan-800 to-cyan-600',
    duration_hours: 8,
    level: 'Básico',
    description: 'En este departamento se recibe el manifiesto de carga, se manejan las correcciones en las declaraciones solicitadas por el consignatario y las correcciones de chasis de vehículos.',
    objectives: [
      'Recibir y validar el manifiesto de carga marítima conforme a los procedimientos de la DGA',
      'Verificar los conocimientos de embarque (BL) e identificar inconsistencias en la información',
      'Registrar y dar seguimiento al manifiesto en el sistema institucional',
      'Gestionar solicitudes de corrección de declaraciones, consignatarios y BL',
      'Gestionar correcciones de datos de vehículos: VIN, número de chasis, motor y demás características identificativas',
    ],
    demoCompleted: 0,
    evalId: 'eval-7',
    subModules: [
      {
        type: 'teoria',
        title: 'Módulo 1 — Gestión del Manifiesto de Carga Marítima',
        duration: '120 min',
        description: 'Capacitar al participante en la recepción, validación y administración del manifiesto de carga marítima, garantizando el cumplimiento de los procedimientos establecidos por la DGA.',
        topics: [
          'Conceptos básicos del manifiesto de carga',
          'Recepción del manifiesto de carga marítima',
          'Validación de la información del manifiesto',
          'Verificación de conocimientos de embarque (BL)',
          'Identificación de inconsistencias en la información',
          'Registro y consulta del manifiesto en el sistema institucional',
          'Estados del manifiesto y seguimiento del trámite',
        ],
      },
      {
        type: 'documental',
        title: 'Módulo 2 — Gestión de Correcciones y Modificaciones al Manifiesto',
        duration: '120 min',
        description: 'Desarrollar las competencias necesarias para gestionar las solicitudes de corrección presentadas por consignatarios, agentes navieros y agentes de aduanas, conforme a la normativa y procedimientos institucionales.',
        topics: [
          'Recepción de solicitudes de corrección',
          'Requisitos y documentación de respaldo',
          'Validación de solicitudes de modificación',
          'Correcciones de declaraciones vinculadas al manifiesto',
          'Correcciones de datos de consignatarios y conocimientos de embarque (BL)',
          'Correcciones de datos de vehículos (VIN, número de chasis, motor y demás características identificativas)',
          'Registro, seguimiento y cierre de las solicitudes de corrección',
          'Atención y orientación al usuario durante el proceso',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Manifiesto y Correcciones',
        duration: '30 min',
        description: '10 casos sobre recepción del manifiesto de carga marítima y gestión de solicitudes de corrección.',
        topics: [
          'Caso 1–3: validación del manifiesto y del BL antes del registro',
          'Caso 4–6: corrección de datos de consignatario, BL y declaraciones vinculadas',
          'Caso 7–8: corrección de datos de vehículos (VIN, chasis, motor)',
          'Caso 9–10: seguimiento, cierre y trazabilidad de una solicitud de corrección',
        ],
      },
    ],
  },

  /* ─── 2. Servicio al Contribuyente ─────────────────────────────────────── */
  {
    id: 'serv',
    title: 'Servicio al Contribuyente',
    area: 'Serv. Contribuyente',
    icon: MessageSquare,
    areaColor: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
    headerColor: 'from-emerald-700 to-emerald-500',
    duration_hours: 8,
    level: 'Básico',
    description: 'Formación en manejo de conflictos e inteligencia emocional para la atención al contribuyente, y en la interpretación clara del estado de una carga y su proceso de despacho, para brindar orientación precisa y canalizar correctamente los casos que lo requieran.',
    objectives: [
      'Aplicar inteligencia emocional y comunicación efectiva en la atención al contribuyente',
      'Manejar clientes difíciles y reclamaciones con profesionalismo',
      'Orientar sobre requisitos y realizar verificación documental básica',
      'Interpretar correctamente el estado de una carga y explicar cada etapa del despacho con claridad',
      'Canalizar correctamente los casos que requieran atención especializada',
    ],
    demoCompleted: 0,
    evalId: 'eval-4',
    subModules: [
      {
        type: 'teoria',
        title: 'Módulo 1 — Manejo de Conflictos',
        duration: '90 min',
        description: 'Desarrollar las habilidades de inteligencia emocional y comunicación efectiva necesarias para atender con profesionalismo situaciones difíciles y reclamaciones de contribuyentes.',
        topics: [
          'Inteligencia emocional enfocada en servicio al cliente',
          'Comunicación efectiva',
          'Manejo de clientes difíciles',
          'Manejo de reclamaciones',
          'Orientación sobre requisitos',
          'Verificación documental',
        ],
        interactive: {
          reflections: [
            'Antes de responder, identifica qué emoción siente el contribuyente. Nombrarla mentalmente evita que reacciones con la misma intensidad.',
            'Valida primero ("entiendo que esto es frustrante") y luego explica ("permítame revisar su expediente"). El orden importa más que las palabras exactas.',
            'Un tono elevado casi nunca es un ataque personal — es frustración por la espera o la incertidumbre. Responde con calma e información concreta.',
            'Toda reclamación merece quedar registrada, aunque no tengas la solución inmediata en ese momento. Nunca minimices la queja.',
            'Cuando el contribuyente no sabe qué le falta, dile el nombre exacto del documento y por qué se requiere — no basta con decir "falta algo".',
            'Antes de decir "todo está en orden", compara al menos el BL, la factura y el packing list. Una inconsistencia pequeña puede bloquear el despacho.',
          ],
          checkpoints: [
            {
              afterTopicIndex: 1,
              quien: 'Agente aduanal',
              situacion: '"¡Llevo 3 días esperando el levante de mi contenedor y nadie me dice nada! ¡Esto es un abuso!"',
              opciones: [
                { text: 'Cálmese, no es para tanto, aquí todos tenemos mucho trabajo.', correct: false },
                { text: 'Entiendo su frustración, la espera es difícil. Permítame revisar el estado exacto de su expediente.', correct: true },
                { text: 'Eso no es mi culpa, hable con el supervisor de Aforo.', correct: false },
              ],
              explicacion: 'Validaste la emoción y pasaste a una acción concreta — justo lo que enseña este bloque: reconocer primero, actuar después.',
            },
            {
              afterTopicIndex: 3,
              quien: 'Importadora',
              situacion: '"Siempre me toca canal rojo, seguro me tienen entre ceja y ceja. ¡Esto es persecución!"',
              opciones: [
                { text: 'Tiene razón, seguramente hay algo personal, voy a preguntar por qué.', correct: false },
                { text: 'El canal se asigna por un sistema automático de gestión de riesgo, no por decisión de una persona. Le explico qué factores influyen si quiere.', correct: true },
                { text: 'Voy a pedir que la cambien a canal verde ahora mismo.', correct: false },
              ],
              explicacion: 'El cambio de selectividad no procede a simple petición: el canal lo asigna el sistema de gestión de riesgo según criterios formales, no una persona.',
            },
            {
              afterTopicIndex: 5,
              quien: 'Importador',
              situacion: 'Un importador insiste en que su expediente está completo, pero notas que la cantidad de bultos de la factura no coincide con el BL.',
              opciones: [
                { text: 'Está todo bien, puede continuar.', correct: false },
                { text: 'Veo una diferencia entre la cantidad de bultos de su factura y su BL. Necesita corregir esa información antes de continuar.', correct: true },
                { text: 'Eso es un problema suyo, resuélvalo con la naviera.', correct: false },
              ],
              explicacion: 'Una inconsistencia documental no se puede pasar por alto: el trámite no avanza hasta que el contribuyente subsane la información.',
            },
          ],
        },
      },
      {
        type: 'practica',
        title: 'Módulo 2 — Interpretación de Estado de Carga',
        duration: '90 min',
        description: 'Desarrollar la capacidad de interpretar correctamente el estado de una carga, explicar cada etapa del despacho de forma clara y canalizar correctamente los casos que requieran atención especializada.',
        topics: [
          'Interpretar correctamente el estado de una carga',
          'Explicar cada etapa del despacho de forma clara',
          'Canalizar correctamente casos que requieran atención especializada',
          'Permisos VUCE pendientes de aprobación',
          'Documentación pendiente de entrega',
          'Documentos rechazados o con inconsistencias',
          'Pago de impuestos pendientes',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Atención al Contribuyente',
        duration: '25 min',
        description: '10 situaciones de atención al contribuyente donde se evalúa el manejo de conflictos y la correcta interpretación del estado de una carga.',
        topics: [
          'Caso 1–5: manejo de reclamaciones y clientes difíciles con inteligencia emocional',
          'Caso 6–8: explicar con claridad el estado de una carga y su etapa de despacho',
          'Caso 9–10: canalización correcta hacia el área especializada que corresponde',
        ],
      },
    ],
  },

  /* ─── 2. Aforo ──────────────────────────────────────────────────────────── */
  {
    id: 'aforo',
    title: 'Aforo',
    area: 'Aforo',
    icon: Scale,
    areaColor: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
    headerColor: 'from-blue-800 to-blue-600',
    duration_hours: 12,
    level: 'Intermedio',
    description: 'Formación para inspectores de aforo en verificación física y documental de expedientes, y en conducta profesional dentro del área. El equipo opera en un ambiente de alta presión y requiere manejo de temperamento y comunicación efectiva además del conocimiento técnico.',
    objectives: [
      'Verificar la consistencia entre BL, factura comercial y DUA',
      'Identificar discrepancias documentales que activen retención',
      'Aplicar acuerdos de libre comercio (DR-CAFTA, CARICOM)',
      'Mantener una conducta profesional dentro del área de trabajo',
      'Gestionar el estrés y comunicarse efectivamente con compañeros y supervisores',
    ],
    demoCompleted: 2,
    evalId: 'eval-2',
    subModules: [
      {
        type: 'teoria',
        title: 'Conducta y Ética Profesional',
        duration: '90 min',
        description: 'El área de Aforo opera con cerca de 20 personas en un espacio compartido de alta intensidad. Este módulo aborda la ética pública, las normas de convivencia, el manejo del temperamento y la comunicación interna.',
        topics: [
          'Ética pública e imparcialidad: decisiones de aforo libres de favoritismos o presiones',
          'Reglamento interno DGA: normas de conducta, presentación y puntualidad',
          'Comunicación en ambientes ruidosos y de alta carga: cómo evitar malentendidos',
          'Manejo del estrés laboral: técnicas prácticas aplicables en el área de aforo',
          'Trabajo en equipo: coordinación entre inspectores para turnos y expedientes urgentes',
          'Conflictos internos: cómo reportarlos y resolverlos sin afectar la operación',
        ],
      },
      {
        type: 'material',
        title: 'Material de Estudio',
        duration: '60 min',
        description: 'Glosario y documentos de referencia del área de Aforo, construido sobre los mismos términos de la Inducción General (SIGA, declaración de mercancías, liquidación, BL, inspector, depósito fiscal, inspección, régimen aduanero, contenedor, factura comercial, packing list). Próximamente se incorporarán aquí los tratados comerciales y leyes aduaneras vigentes para practicar su aplicación en simulaciones.',
        topics: [
          'Glosario aplicado: SIGA, declaración de mercancías, liquidación, régimen aduanero, contenedor',
          'BL (Conocimiento de Embarque): BL Madre vs. BL Hijo y su rol en el aforo',
          'Documentos utilizados en aforo: BL, factura comercial, packing list, certificado de origen, DUA',
          'Rol del inspector y del depósito fiscal dentro del proceso de aforo',
          '(Próximamente) Tratados y acuerdos comerciales — DR-CAFTA, CARICOM y demás normativa aplicable',
          '(Próximamente) Leyes y disposiciones aduaneras de referencia para consulta rápida',
        ],
      },
      {
        type: 'documental',
        title: 'Análisis de Documentos de Aforo',
        duration: '90 min',
        description: 'Ejercicio interactivo: el colaborador interpreta el BL y lo coteja con la factura comercial y el packing list de un expediente, e identifica si hay una discrepancia y en qué documento está. Cada error se marca con una alerta que indica si estuvo en la factura o en otro documento.',
        topics: [
          'BL: verificar número de BL, peso y que el consignatario coincida con la declaración',
          'Factura comercial: el valor de la mercancía, la descripción, el peso y la cantidad deben coincidir con los demás documentos',
          'Packing list: cotejar peso y cantidad de bultos contra el BL y la factura',
          'Detección de discrepancias documentales y su documentación en el expediente',
          'Práctica interactiva con alertas de error que especifican el documento responsable',
        ],
      },
      {
        type: 'practica',
        title: 'Simulados de Casos Documentales',
        duration: '90 min',
        description: 'Simulaciones de tres tipos de caso frecuentes en Aforo: reinspección de un expediente ya cerrado, aplicación de tratados y acuerdos comerciales, y clasificación arancelaria con cálculo de valor.',
        topics: [
          'Aplicación de una disposición sobre un expediente ya cerrado: cuándo corresponde solicitar una reinspección',
          'Aplicación de tratados y acuerdos comerciales (DR-CAFTA, CARICOM) — verificar si la mercancía califica para el trato preferencial',
          'Clasificación arancelaria: ubicar la partida correcta según el Sistema Armonizado',
          'Cálculo de valor: valor CIF, comparación con precios de referencia y detección de subfacturación',
        ],
      },
      {
        type: 'verificacion_fisica',
        title: 'Simulador de Verificación Física',
        duration: '60 min',
        description: 'Simulador interactivo de apertura de contenedor: el colaborador inspecciona cada bulto de la carga y marca si encuentra una irregularidad frente a lo declarado.',
        topics: [
          'Verificación del precinto de seguridad antes de abrir el contenedor',
          'Cotejo de la carga física contra la declaración, bulto por bulto',
          'Identificación de mercancía no amparada o empaque alterado',
          'Levantamiento del resultado de la inspección física',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Aforo y Verificación Documental',
        duration: '30 min',
        description: '10 casos de cruce documental (BL, factura, packing list) y verificación física de expedientes de Aforo.',
        topics: [
          'Caso 1–4: discrepancias entre BL, factura comercial y packing list',
          'Caso 5–7: verificación de canal de riesgo y aplicación de tratados comerciales',
          'Caso 8–10: reconocimiento físico y levantamiento de actas de discrepancia',
        ],
      },
    ],
  },

  /* ─── 3. Aforo Técnico ──────────────────────────────────────────────────── */
  {
    id: 'aforotec',
    title: 'Aforo Técnico',
    area: 'Aforo Técnico',
    icon: BarChart2,
    areaColor: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300',
    headerColor: 'from-indigo-800 to-indigo-600',
    duration_hours: 16,
    level: 'Avanzado',
    description: 'Capacitación avanzada para confirmar que el procedimiento de aforo es correcto: verificar valores, pesos e información que coincida con los documentos y la declaración. Incluye clasificación arancelaria y análisis merceológico.',
    objectives: [
      'Confirmar que los valores declarados coinciden con el valor en aduana real',
      'Verificar el peso y la información merceológica de la mercancía',
      'Clasificar correctamente usando el Sistema Armonizado (SA)',
      'Aplicar los 6 métodos de valoración del Acuerdo OMC',
      'Documentar ajustes de valor con sustento legal',
    ],
    demoCompleted: 0,
    evalId: 'eval-3',
    subModules: [
      {
        type: 'teoria',
        title: 'Valoración Aduanera y Clasificación SA',
        duration: '180 min',
        description: 'Marco conceptual completo: Acuerdo OMC sobre valoración, Sistema Armonizado y análisis merceológico.',
        topics: [
          'Acuerdo OMC sobre Valoración Aduanera: 6 métodos en orden de preferencia',
          'Método 1: Valor de transacción — precio pagado o por pagar + ajustes',
          'Sistema Armonizado: estructura de 10 dígitos y cómo leer la Nomenclatura',
          'Análisis merceológico: características técnicas que determinan la partida',
          'Base de datos de precios de referencia DGA: cómo consultarla',
          'Señales de alerta de subfacturación: precio unitario vs. referencia internacional',
        ],
      },
      {
        type: 'practica',
        title: 'Simulador: Clasificación y Cálculo de Valor',
        duration: '120 min',
        description: 'El colaborador clasifica una mercancía en el SA, calcula el valor CIF y determina si hay subfacturación.',
        topics: [
          'Recibir la descripción técnica de una mercancía (neveras, equipos médicos, textiles)',
          'Navegar la Nomenclatura Arancelaria en el SIGA para encontrar la partida correcta',
          'Calcular el valor CIF: FOB declarado + flete + seguro',
          'Comparar con precios de referencia — ¿hay desviación mayor al 20%?',
          'Generar la notificación formal al importador si se detecta subfacturación',
        ],
      },
      {
        type: 'documental',
        title: 'Documentos de Soporte de Valor',
        duration: '90 min',
        description: 'Revisión de los documentos que sustentan el valor declarado y el análisis merceológico.',
        topics: [
          'Contrato de compraventa: cuándo se solicita y qué debe contener',
          'Swift / comprobante de transferencia: verificar el monto real pagado',
          'Ficha técnica de la mercancía: identificar características para clasificación SA',
          'Reporte de laboratorio: cuándo se requiere y cómo se adjunta al expediente',
          'Informe de precio de referencia: cómo documentarlo correctamente en SIGA',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Verificación Técnica',
        duration: '30 min',
        description: '10 casos técnicos donde el colaborador confirma o corrige la clasificación y el valor declarado.',
        topics: [
          'Caso 1–3: clasificar correctamente partidas SA de mercancías similares',
          'Caso 4–5: detectar subfacturación y aplicar el método OMC correcto',
          'Caso 6–7: diferencia entre peso declarado y peso real — procedimiento',
          'Caso 8–9: mercancía con descripción genérica — análisis merceológico',
          'Caso 10: expediente completo — confirmar procedimiento de aforo conforme',
        ],
      },
    ],
  },

  /* ─── 4. Despacho ──────────────────────────────────────────────────────── */
  {
    id: 'despacho',
    title: 'Despacho',
    area: 'Despacho',
    icon: Truck,
    areaColor: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300',
    headerColor: 'from-amber-700 to-amber-500',
    duration_hours: 12,
    level: 'Intermedio',
    description: 'Capacitación en el proceso de despacho aduanero: desde la verificación de la declaración y el cálculo de tributos hasta la autorización del levante y el retiro de la mercancía del control aduanero.',
    objectives: [
      'Verificar el cumplimiento de los requisitos legales, documentales y tributarios del despacho',
      'Calcular el valor en aduana y su incidencia en los tributos',
      'Validar el pago de impuestos y demás obligaciones antes del despacho',
      'Autorizar el levante verificando la acreditación efectiva del pago y el cumplimiento de permisos',
      'Identificar observaciones y pendientes que impiden el despacho o el levante',
    ],
    demoCompleted: 0,
    evalId: 'eval-5',
    subModules: [
      {
        type: 'teoria',
        title: 'Módulo 1 — Gestión del Despacho Aduanero',
        duration: '120 min',
        description: 'Capacitar al participante en el proceso de despacho aduanero, verificando el cumplimiento de los requisitos legales, documentales y tributarios necesarios para autorizar la entrada o salida de las mercancías.',
        topics: [
          'Concepto y etapas del despacho aduanero',
          'Autorización de entrada y salida de mercancías',
          'Verificación de la declaración aduanera',
          'Valor en aduana y su incidencia en el cálculo de los tributos',
          'Validación del pago de impuestos y demás obligaciones',
          'Revisión de permisos y requisitos especiales (VUCE, certificados e IGRA)',
          'Identificación de incidencias que impiden el despacho',
        ],
      },
      {
        type: 'practica',
        title: 'Módulo 2 — Levante y Control del Despacho',
        duration: '120 min',
        description: 'Desarrollar las competencias necesarias para gestionar la autorización del levante de las mercancías, garantizando que se hayan cumplido todas las obligaciones exigidas por la normativa aduanera.',
        topics: [
          'Concepto de levante de mercancías',
          'Requisitos para la autorización del levante',
          'Verificación de la acreditación efectiva del pago',
          'Validación del cumplimiento de permisos y requisitos regulatorios',
          'Identificación de observaciones y pendientes que impiden el levante',
          'Autorización de retiro de mercancías del control aduanero',
          'Seguimiento y cierre del proceso de despacho',
          'Casos prácticos sobre autorización o rechazo del levante',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Despacho y Permisos',
        duration: '30 min',
        description: '10 casos sobre requisitos de despacho, permisos VUCE y autorización del levante.',
        topics: [
          'Caso 1–4: verificación de requisitos legales, documentales y tributarios',
          'Caso 5–7: permisos VUCE (MIDA, MINSA, IGRA) pendientes o incompletos',
          'Caso 8–10: autorización o rechazo del levante según el expediente',
        ],
      },
    ],
  },

  /* ─── 5. Exportación ────────────────────────────────────────────────────── */
  {
    id: 'exportacion',
    title: 'Exportación',
    area: 'Exportación',
    icon: Globe2,
    areaColor: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300',
    headerColor: 'from-sky-700 to-sky-500',
    duration_hours: 10,
    level: 'Intermedio',
    description: 'Capacitación en el proceso de exportación: tiene las mismas áreas de aforo pero para mercancías de salida. Incluye verificación documental, físico de contenedores de exportación y control de valor.',
    objectives: [
      'Verificar la documentación completa de una exportación definitiva',
      'Detectar señales de subfacturación en exportaciones',
      'Aplicar el procedimiento de precintado y sellado de contenedores',
      'Distinguir las diferencias procedimentales entre importación y exportación',
      'Coordinar con el transportista y el agente marítimo para el embarque',
    ],
    demoCompleted: 0,
    evalId: 'eval-6',
    subModules: [
      {
        type: 'teoria',
        title: 'Procedimiento de Exportación Definitiva',
        duration: '120 min',
        description: 'Marco completo del proceso de exportación: documentación, aforo y diferencias con el proceso de importación.',
        topics: [
          'DUA de exportación: campos específicos y diferencias con la DUA de importación',
          'Documentos requeridos: DEX, factura comercial, packing list, certificado de origen',
          'Canal de riesgo en exportación: criterios DGA para asignación',
          'Verificación de valor en exportación: precios de referencia por commodity',
          'Ley 155-17 (Lavado de Activos): obligaciones del inspector de exportación',
          'Restricciones: productos de exportación prohibida o con límites',
        ],
      },
      {
        type: 'practica',
        title: 'Simulador: Aforo de Exportación en SIGA',
        duration: '90 min',
        description: 'El colaborador realiza el proceso completo de aforo de un contenedor de exportación: verificación documental, física y precintado.',
        topics: [
          'Localizar el expediente de exportación en SIGA por número de DUA',
          'Verificar que la descripción del manifiesto coincide con la factura y la DUA',
          'Registrar el pesaje del contenedor y comparar con el peso declarado',
          'Verificar el certificado de origen y los documentos de embarque',
          'Registrar el resultado del aforo y generar la autorización de embarque',
        ],
      },
      {
        type: 'documental',
        title: 'Documentos de Exportación',
        duration: '75 min',
        description: 'Identificación y análisis de los documentos específicos de la exportación dominicana.',
        topics: [
          'DEX (Declaración de Exportación): estructura y campos críticos',
          'Packing list de exportación: verificar que coincide con el contenido del contenedor',
          'Certificado de origen para exportación: Form A (SGP) y criterios DR-CAFTA',
          'Legalización ante notario y Cámara de Comercio: cuándo es requerida',
          'Sello de exportación: numeración, colocación y registro en SIGA',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Escenarios de Exportación',
        duration: '30 min',
        description: '10 escenarios del proceso de exportación donde el colaborador toma decisiones sobre conformidad y levante de embarque.',
        topics: [
          'Escenario 1–3: discrepancia entre peso declarado y peso real del contenedor',
          'Escenario 4–5: valor FOB declarado muy por debajo del precio de mercado',
          'Escenario 6–7: certificado de origen inválido para aplicar DR-CAFTA',
          'Escenario 8–9: producto con restricción de exportación no declarado',
          'Escenario 10: expediente completo conforme — autorización de embarque',
        ],
      },
    ],
  },

  /* ─── 6. Zona Franca ────────────────────────────────────────────────────── */
  {
    id: 'zonafranca',
    title: 'Zona Franca',
    area: 'Zona Franca',
    icon: ShieldCheck,
    areaColor: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300',
    headerColor: 'from-purple-800 to-purple-600',
    duration_hours: 14,
    level: 'Avanzado',
    description: 'Capacitación en el régimen especial de zona franca: desde la entrada de mercancías hasta su salida. Incluye el marco legal (Ley 8-90), la coordinación con CNZFE y el desarrollo de habilidades de organización y gestión del tiempo, necesarias para un área con alta carga operativa y múltiples tareas simultáneas.',
    objectives: [
      'Controlar la entrada y salida de mercancías en el régimen ZF',
      'Verificar la autenticidad de sellos CNZFE en manifiestos',
      'Aplicar el marco legal: Ley 8-90 y sus modificaciones',
      'Organizar la carga de trabajo y priorizar tareas en jornadas de alta demanda',
      'Coordinar con CNZFE y otras áreas sin interrumpir el flujo operativo',
    ],
    demoCompleted: 0,
    evalId: 'eval-6',
    subModules: [
      {
        type: 'teoria',
        title: 'Organización y Gestión del Trabajo en ZF',
        duration: '90 min',
        description: 'El área de Zona Franca maneja simultáneamente múltiples empresas, ciclos de inventario y coordinaciones externas. Este módulo forma las competencias de organización y distribución de tiempo que el colaborador necesita para responder con eficiencia.',
        topics: [
          'Priorización de tareas: cómo diferenciar lo urgente de lo importante en zona franca',
          'Gestión de expedientes simultáneos: seguimiento sin que nada se pierda',
          'Coordinación con CNZFE: protocolo y canales de comunicación para no interrumpir el flujo',
          'Uso correcto del SIGA para llevar control sin duplicar trabajo manual',
          'Distribución del turno: planificación de la jornada en una área de alta carga',
          'Marco legal ZF (referencia rápida): Ley 8-90, tipos de zonas y rol DGA',
        ],
      },
      {
        type: 'practica',
        title: 'Simulador: Ciclo Completo Zona Franca',
        duration: '120 min',
        description: 'Simulación del ciclo completo de una operación de zona franca en SIGA: desde la entrada de materias primas hasta la salida del producto terminado.',
        topics: [
          'Registrar la entrada de insumos a la zona franca en SIGA',
          'Verificar el sello CNZFE y el número de autorización en el manifiesto',
          'Controlar el inventario de la empresa de zona franca en el sistema',
          'Procesar la solicitud de salida al mercado local (pago de impuestos)',
          'Registrar la exportación directa del producto terminado desde la ZF',
        ],
      },
      {
        type: 'documental',
        title: 'Documentos del Régimen de Zona Franca',
        duration: '90 min',
        description: 'Identificación y análisis de los documentos específicos del régimen de zona franca y cómo verificar su autenticidad.',
        topics: [
          'Sello CNZFE: formato oficial, numeración y cómo verificar su autenticidad física',
          'Manifiesto de zona franca: estructura y cruce con sistema DGA',
          'Autorización de operación CNZFE: qué indica y cuándo vence',
          'Declaración de entrada ZF vs. DUA regular: diferencias clave',
          'Informe de inventario ZF: qué debe contener y con qué frecuencia se presenta',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Casos del Régimen ZF',
        duration: '30 min',
        description: '10 casos del régimen de zona franca donde el colaborador identifica irregularidades y aplica el procedimiento correcto.',
        topics: [
          'Caso 1–3: sello CNZFE en manifiesto — ¿auténtico o falsificado?',
          'Caso 4–5: empresa ZF quiere sacar mercancía al mercado local sin pagar impuestos',
          'Caso 6–7: discrepancia entre inventario declarado e inventario físico',
          'Caso 8–9: exportación desde ZF con documentos incompletos',
          'Caso 10: auditoría conjunta DGA-CNZFE — hallazgos y reporte',
        ],
      },
    ],
  },
  /* ─── 7. Celadores ─────────────────────────────────────────────────────── */
  {
    id: 'celadores',
    title: 'Celadores y Seguridad',
    area: 'Seguridad',
    icon: ShieldCheck,
    areaColor: 'bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300',
    headerColor: 'from-rose-800 to-rose-600',
    duration_hours: 6,
    level: 'Básico',
    description: 'Formación esencial para el personal de seguridad del puerto: procedimientos de control de acceso, identificación de documentos, protocolos ante incidentes y coordinación con las áreas operativas de la DGA.',
    objectives: [
      'Aplicar los procedimientos de control de acceso al área restringida del puerto',
      'Verificar correctamente la identidad y documentación de visitantes y transportistas',
      'Actuar conforme al protocolo ante situaciones de incidente o emergencia',
      'Coordinar con las áreas de Aforo y Despacho durante operaciones sensibles',
      'Mantener el registro de entradas y salidas con precisión',
    ],
    demoCompleted: 0,
    evalId: 'eval-8',
    subModules: [
      {
        type: 'teoria',
        title: 'Procedimientos de Control de Acceso',
        duration: '90 min',
        description: 'Marco operativo del celador en el Puerto Caucedo: qué puede y qué no puede ingresar, quién tiene autorización y cómo verificarlo.',
        topics: [
          'Zonas del puerto: área pública, área restringida y zona primaria aduanera',
          'Tipos de acceso: colaboradores DGA, agentes aduanales, transportistas, visitantes',
          'Documentos de identificación válidos: carnet institucional, licencia de conducir, pasaporte',
          'Vehículos autorizados: documentación requerida para ingreso de camiones y montacargas',
          'Horarios y turnos: protocolos de inicio y fin de guardia',
          'Comunicación con operaciones: cómo coordinar con aforo y despacho en tiempo real',
        ],
      },
      {
        type: 'practica',
        title: 'Simulador: Control de Acceso y Verificación',
        duration: '60 min',
        description: 'Simulación de escenarios de control de acceso donde el celador debe decidir si autoriza o detiene el ingreso y cómo manejar cada situación.',
        topics: [
          'Escenario A: camionero con carta de ruta válida pero sin licencia vigente',
          'Escenario B: visitante con cita confirmada pero sin identificación oficial',
          'Escenario C: agente aduanal intenta ingresar fuera del horario autorizado',
          'Escenario D: contenedor sin sello en buen estado — procedimiento de reporte',
          'Escenario E: persona no identificada intentando acceder a zona restringida',
        ],
      },
      {
        type: 'documental',
        title: 'Registro de Entradas, Salidas e Incidentes',
        duration: '60 min',
        description: 'Cómo llevar correctamente el libro de registro de acceso y cómo documentar un incidente de seguridad para que tenga validez institucional.',
        topics: [
          'Libro de registro: campos obligatorios (hora, nombre, cédula, placa, destino)',
          'Registro digital vs. físico: cuándo aplica cada uno en Puerto Caucedo',
          'Acta de incidente: qué incluir, cómo redactarla y a quién reportar',
          'Cadena de custodia: qué es y por qué el celador es parte de ella',
          'Reporte diario de turno: resumen de novedades para el supervisor',
        ],
      },
      {
        type: 'evaluacion',
        title: 'Evaluación: Casos de Seguridad Portuaria',
        duration: '30 min',
        description: '10 situaciones de control de acceso y seguridad donde el celador debe tomar la decisión correcta y seguir el protocolo.',
        topics: [
          'Caso 1–2: acceso autorizado vs. no autorizado — ¿cómo distingo?',
          'Caso 3–4: vehículo con documentación incompleta — ¿detengo o dejo pasar?',
          'Caso 5–6: incidente menor en el área de patio — pasos a seguir',
          'Caso 7–8: persona que dice ser supervisor pero no tiene carnet — ¿qué hago?',
          'Caso 9–10: emergencia en el área restringida — protocolo de evacuación y reporte',
        ],
      },
    ],
  },
];

/* ══════════════════════════════════════════════════════════════════════════════
   PORTAL DEL CONTRIBUYENTE (sin cambios)
══════════════════════════════════════════════════════════════════════════════ */
const CONTRIBUTOR_MODULES = [
  { id: 'c1', icon: Package, title: 'Procedimientos de Despacho', subtitle: 'Importación y Exportación', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300', duration: '3 horas', topics: ['Flujo completo de importación definitiva paso a paso', 'Canales de selectividad: Verde, Amarillo y Rojo', 'Tiempos de despacho estimados por tipo de mercancía', 'Qué hacer cuando su declaración es detenida'] },
  { id: 'c2', icon: FileCheck, title: 'Documentación Correcta', subtitle: 'Qué documentos se requieren y cómo presentarlos', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', duration: '2 horas', topics: ['Documentos obligatorios: BL, factura comercial, packing list', 'DUA: cómo leerla e interpretarla', 'Permisos VUCE: cuándo son necesarios', 'Errores más comunes en documentación'] },
  { id: 'c3', icon: Globe2, title: 'Normativa DGA Vigente', subtitle: 'Disposiciones y acuerdos relevantes', color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300', duration: '2 horas', topics: ['Ley 3489-53: Régimen Aduanero Dominicano', 'DR-CAFTA: beneficios y requisitos', 'Acuerdo OMC sobre Valoración Aduanera', 'Actualizaciones arancelarias 2026'] },
  { id: 'c4', icon: HelpCircle, title: 'Uso de la Plataforma', subtitle: 'Cómo navegar el portal', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300', duration: '1 hora', topics: ['Acceso con RNC y cédula', 'Consulta de estado de declaraciones', 'Descarga de materiales y normativa', 'Cómo contactar Servicio al Contribuyente'] },
];

/* ══════════════════════════════════════════════════════════════════════════════
   HELPERS
══════════════════════════════════════════════════════════════════════════════ */
function getSubModuleStatus(dept: Department, idx: number): SubModuleStatus {
  if (idx < dept.demoCompleted) return 'completed';
  if (idx === dept.demoCompleted) return 'available';
  return 'locked';
}

const LEVEL_BADGE: Record<string, string> = {
  'Básico': 'badge-green',
  'Intermedio': 'badge-blue',
  'Avanzado': 'badge-red',
};

/* ══════════════════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════════════════ */
interface CoursesProps {
  onNavigate?: (page: PageKey, param?: string) => void;
  /** Id de departamento (ver Department.id en DEPARTMENTS) para abrir su detalle directamente,
   *  usado por los accesos directos de "Áreas" en el sidebar (Simuladores). */
  initialDeptId?: string;
  /** Se incrementa en cada navigate() de App.tsx, incluso si initialDeptId repite el mismo
   *  valor (ej. la misma área dos veces con un "volver" en medio) — garantiza que el efecto
   *  de abajo dispare siempre que el usuario use el sidebar, no solo cuando el id cambia. */
  navSeq?: number;
}

export default function Courses({ onNavigate, initialDeptId, navSeq }: CoursesProps) {
  const { profile } = useAuth();
  const isContributor = profile?.role === 'contributor';
  const { completed: inductionCompleted } = useInductionStatus();
  const [selectedDept, setSelectedDept] = useState<Department | null>(
    () => DEPARTMENTS.find((d) => d.id === initialDeptId) ?? null
  );
  const [search, setSearch] = useState('');
  const { showToast, toast: gateToast } = useToast();

  const openDept = (dept: Department) => {
    if (!isContributor && !inductionCompleted) {
      showToast('Completa y aprueba la Inducción General antes de acceder a esta área', 'error');
      onNavigate?.('induction' as PageKey);
      return;
    }
    setSelectedDept(dept);
  };

  // Courses no se desmonta al cambiar de área desde el sidebar (solo cambia initialDeptId),
  // así que el lazy initializer de useState de arriba no vuelve a correr. Este efecto
  // sincroniza selectedDept cada vez que el sidebar navega aquí (navSeq cambia en cada clic,
  // initialDeptId puede repetirse), sin interferir con la navegación manual (volver a la
  // lista, elegir otra tarjeta) — esas acciones no tocan navSeq.
  useEffect(() => {
    if (initialDeptId) {
      const dept = DEPARTMENTS.find((d) => d.id === initialDeptId);
      if (dept && (isContributor || inductionCompleted)) setSelectedDept(dept);
      else if (dept) {
        showToast('Completa y aprueba la Inducción General antes de acceder a esta área', 'error');
        onNavigate?.('induction' as PageKey);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- navSeq es el trigger intencional, no initialDeptId por sí solo
  }, [navSeq]);

  /* Portal del Contribuyente */
  if (isContributor) return <ContributorPortal />;

  /* Vista de detalle — solo si la Inducción General ya está aprobada */
  if (selectedDept && inductionCompleted) {
    return <DeptDetail dept={selectedDept} onBack={() => setSelectedDept(null)} onNavigate={onNavigate} />;
  }

  /* Lista de departamentos */
  const totalModules = DEPARTMENTS.reduce((s, d) => s + d.subModules.length, 0);
  const completedModules = DEPARTMENTS.reduce((s, d) => s + d.demoCompleted, 0);

  const filtered = DEPARTMENTS.filter(d =>
    !search || d.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      {/* Encabezado */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="page-title">Capacitaciones</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Programa de formación por área operativa — {DEPARTMENTS.length} departamentos · {totalModules} módulos en total
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
            {completedModules}/{totalModules} módulos completados
          </span>
        </div>
      </div>

      {/* Banner Parte A — Inducción (estado real, persistido) */}
      {!isContributor && (
        <button
          onClick={() => onNavigate?.('induction' as PageKey)}
          className={`w-full text-left rounded-xl border-2 p-4 flex items-start gap-3 transition-colors ${
            inductionCompleted
              ? 'border-dga-blue/30 bg-dga-blue-muted dark:bg-blue-900/10 hover:bg-blue-100/60'
              : 'border-amber-300 bg-amber-50 hover:bg-amber-100/60'
          }`}
        >
          <Star className={`w-5 h-5 mt-0.5 flex-shrink-0 ${inductionCompleted ? 'text-dga-blue dark:text-blue-400' : 'text-amber-600'}`} />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <span className={`text-sm font-bold ${inductionCompleted ? 'text-dga-blue dark:text-blue-400' : 'text-amber-700'}`}>
                Parte A — Inducción General DGA
              </span>
              <span className={`badge flex items-center gap-1 ${inductionCompleted ? 'badge-green' : 'badge-yellow'}`}>
                {inductionCompleted ? <CheckCircle className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {inductionCompleted ? 'Completada' : 'Pendiente — requerida'}
              </span>
              <span className="badge badge-gray">Obligatoria para todos</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {inductionCompleted
                ? <>Certificado de Inducción emitido · Estado: <strong className="text-emerald-600 dark:text-emerald-400">Habilitada</strong> para Parte B</>
                : 'Debes completar y aprobar esta inducción antes de acceder a cualquier área especializada (Parte B). Haz clic para comenzar.'}
            </p>
          </div>
        </button>
      )}

      {/* Buscador */}
      <div className="card p-3 flex items-center gap-2">
        <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <input
          className="flex-1 text-sm outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400 bg-transparent"
          placeholder="Buscar departamento..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <span className="text-xs text-slate-400">{filtered.length} departamentos</span>
      </div>

      {/* Título Parte B */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <div className="w-1 h-5 bg-dga-blue rounded-full" />
          <h3 className="font-bold text-slate-700 dark:text-slate-200">
            Parte B — Capacitación por Área Operativa
          </h3>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 ml-3">
          Selecciona tu departamento asignado para ver sus módulos de formación
        </p>
      </div>

      {/* Grid de departamentos */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map(dept => (
          <DeptCard
            key={dept.id}
            dept={dept}
            locked={!isContributor && !inductionCompleted}
            onClick={() => openDept(dept)}
          />
        ))}
      </div>
      {gateToast}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   TARJETA DE DEPARTAMENTO (vista de lista)
══════════════════════════════════════════════════════════════════════════════ */
function DeptCard({ dept, onClick, locked }: { dept: Department; onClick: () => void; locked?: boolean }) {
  const Icon = dept.icon;
  const pct = Math.round((dept.demoCompleted / dept.subModules.length) * 100);

  return (
    <div
      onClick={onClick}
      className={`card overflow-hidden cursor-pointer group hover:shadow-card-md transition-shadow relative ${locked ? 'opacity-60' : ''}`}
    >
      {locked && (
        <div className="absolute top-3 right-3 z-10 badge badge-gray flex items-center gap-1">
          <Lock className="w-3 h-3" /> Bloqueado
        </div>
      )}
      {/* Franja de color */}
      <div className={`h-1.5 bg-gradient-to-r ${dept.headerColor}`} />

      <div className="p-5">
        {/* Icono + área */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2.5">
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${dept.areaColor}`}>
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 group-hover:text-dga-blue transition-colors">
                {dept.title}
              </h4>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`badge text-2xs ${LEVEL_BADGE[dept.level]}`}>{dept.level}</span>
                <span className="text-2xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />{dept.duration_hours}h
                </span>
              </div>
            </div>
          </div>
          {/* Progreso circular mini */}
          <div className="text-right flex-shrink-0">
            <div className="text-lg font-bold text-slate-700 dark:text-slate-200 leading-none">{dept.demoCompleted}/{dept.subModules.length}</div>
            <div className="text-2xs text-slate-400 dark:text-slate-500">módulos</div>
          </div>
        </div>

        {/* Descripción corta */}
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
          {dept.description}
        </p>

        {/* 4 chips de sub-módulo */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {dept.subModules.map((sm, i) => {
            const meta = MODULE_META[sm.type];
            const status = getSubModuleStatus(dept, i);
            const Icon2 = status === 'completed' ? CheckCircle : status === 'locked' ? Lock : meta.icon;
            return (
              <div
                key={sm.type}
                className={`flex items-center gap-1 px-2 py-1 rounded-md text-2xs font-medium border
                  ${status === 'completed'
                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700/40 text-emerald-700 dark:text-emerald-400'
                    : status === 'available'
                    ? `${meta.bgClass} ${meta.borderClass} text-slate-700 dark:text-slate-300`
                    : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                  }`}
              >
                <Icon2 className="w-3 h-3" />
                {meta.label.replace('Módulo ', '').replace(' y Retroalimentación', '')}
              </div>
            );
          })}
        </div>

        {/* Barra de progreso */}
        <div>
          <div className="flex justify-between text-2xs text-slate-400 dark:text-slate-500 mb-1">
            <span>{pct === 0 ? 'Sin iniciar' : pct === 100 ? 'Completado' : 'En progreso'}</span>
            <span>{pct}%</span>
          </div>
          <div className="h-1.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${pct === 100 ? 'bg-emerald-500' : 'bg-dga-blue'}`}
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-4 flex items-center justify-between">
        <span className="text-2xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
          <Layers className="w-3 h-3" /> {dept.subModules.length} módulos · {dept.duration_hours}h
        </span>
        <span className="text-xs text-dga-blue dark:text-blue-400 font-medium flex items-center gap-0.5">
          Abrir <ChevronRight className="w-3.5 h-3.5" />
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   DETALLE DEL DEPARTAMENTO
══════════════════════════════════════════════════════════════════════════════ */
function DeptDetail({ dept, onBack, onNavigate }: { dept: Department; onBack: () => void; onNavigate?: (page: PageKey, param?: string) => void }) {
  const [activeModule, setActiveModule] = useState<number | null>(null);
  const { showToast, toast } = useToast();
  const Icon = dept.icon;
  const pct = Math.round((dept.demoCompleted / dept.subModules.length) * 100);

  const runModuleAction = (type: SubModuleType) => {
    if (dept.id === 'aforo' && type === 'documental') onNavigate?.('simulador-analisis-documental');
    else if (dept.id === 'aforo' && type === 'verificacion_fisica') onNavigate?.('simulador-verificacion-fisica');
    else if (type === 'practica') onNavigate?.('simulador-siga');
    else if (type === 'evaluacion') onNavigate?.('evaluations', dept.evalId);
    else if (type === 'teoria') showToast('Video reproducido (demo) — en producción abrirá el video real');
    else if (type === 'material') showToast('Material de estudio abierto (demo) — próximamente incluirá tratados y leyes descargables');
    else showToast('Visor documental abierto (demo) — en producción mostrará los documentos anotados');
  };

  return (
    <div className="p-6 space-y-5 animate-fade-in">
      {toast}
      {/* Volver */}
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm">
          <ArrowLeft className="w-4 h-4" /> Volver a Capacitaciones
        </button>
      </div>

      {/* Header del departamento */}
      <div className="card overflow-hidden">
        <div className={`bg-gradient-to-r ${dept.headerColor} p-5 text-white`}>
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
              <Icon className="w-7 h-7 text-white" />
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-white/60 text-xs font-medium uppercase tracking-wide">Parte B — Área Operativa</span>
                <span className={`badge text-2xs ${LEVEL_BADGE[dept.level]}`}>{dept.level}</span>
              </div>
              <h2 className="text-xl font-bold text-white mb-1">{dept.title}</h2>
              <p className="text-white/80 text-sm leading-relaxed max-w-2xl">{dept.description}</p>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-3xl font-bold text-white">{pct}%</div>
              <div className="text-white/60 text-xs">completado</div>
            </div>
          </div>
        </div>

        {/* Barra de progreso de los módulos */}
        <div className="px-5 py-3 border-b border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/30">
          <div className="flex items-center gap-3">
            <div className="flex-1 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${dept.subModules.length}, minmax(0, 1fr))` }}>
              {dept.subModules.map((sm, i) => {
                const status = getSubModuleStatus(dept, i);
                return (
                  <div key={sm.type}>
                    <div className={`h-1.5 rounded-full ${
                      status === 'completed' ? 'bg-emerald-500' :
                      status === 'available' ? 'bg-dga-blue' :
                      'bg-slate-200 dark:bg-slate-700'
                    }`} />
                    <div className="text-2xs text-slate-400 dark:text-slate-500 mt-1 truncate">{MODULE_META[sm.type].label.replace('Módulo ', '').replace(' y Retroalimentación', '')}</div>
                  </div>
                );
              })}
            </div>
            <div className="text-xs font-semibold text-slate-600 dark:text-slate-300 flex-shrink-0">
              {dept.demoCompleted}/{dept.subModules.length}
            </div>
          </div>
        </div>

        {/* Objetivos */}
        <div className="p-5">
          <h4 className="section-title mb-3">Objetivos del Departamento</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {dept.objectives.map((obj, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                {obj}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Los 4 sub-módulos */}
      <div>
        <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-3 flex items-center gap-2">
          <Layers className="w-4 h-4 text-dga-blue" />
          Módulos de Formación
          <span className="badge badge-gray font-normal">{dept.duration_hours}h total</span>
        </h3>

        <div className="space-y-3">
          {dept.subModules.map((sm, idx) => {
            const meta = MODULE_META[sm.type];
            const status = getSubModuleStatus(dept, idx);
            const isOpen = activeModule === idx;
            const ModIcon = meta.icon;
            const StatusIcon = status === 'completed' ? CheckCircle : status === 'locked' ? Lock : ModIcon;

            return (
              <div
                key={sm.type}
                className={`card overflow-hidden border-l-4 transition-all ${
                  status === 'locked' ? 'opacity-70 border-l-slate-200 dark:border-l-slate-700' :
                  status === 'completed' ? 'border-l-emerald-500' :
                  status === 'available' || status === 'in_progress' ? 'border-l-dga-blue' :
                  'border-l-slate-200'
                }`}
              >
                {/* Cabecera del módulo */}
                <div
                  role="button"
                  tabIndex={status === 'locked' ? -1 : 0}
                  aria-disabled={status === 'locked'}
                  onClick={() => status !== 'locked' && setActiveModule(isOpen ? null : idx)}
                  onKeyDown={(e) => { if (status !== 'locked' && (e.key === 'Enter' || e.key === ' ')) setActiveModule(isOpen ? null : idx); }}
                  className={`w-full flex items-center gap-4 p-4 text-left ${status === 'locked' ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors'}`}
                >
                  {/* Número + icono */}
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    status === 'completed' ? 'bg-emerald-100 dark:bg-emerald-900/30' :
                    status === 'locked' ? 'bg-slate-100 dark:bg-slate-800' :
                    meta.iconClass.split(' ').slice(1).join(' ')
                  }`}>
                    {status === 'completed'
                      ? <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      : status === 'locked'
                      ? <Lock className="w-5 h-5 text-slate-400" />
                      : <StatusIcon className={`w-5 h-5 ${meta.iconClass.split(' ')[0]}`} />
                    }
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <span className="text-2xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide">
                        Módulo {idx + 1}
                      </span>
                      <span className={`badge text-2xs ${status === 'completed' ? 'badge-green' : status === 'locked' ? 'badge-gray' : meta.badgeClass}`}>
                        {status === 'completed' ? '✓ Completado' : status === 'locked' ? 'Bloqueado' : meta.label}
                      </span>
                      {status === 'available' && (
                        <span className="badge badge-yellow text-2xs">Disponible</span>
                      )}
                    </div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">{sm.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3" /> {sm.duration}
                      <span>·</span>
                      <span>{sm.topics.length} temas</span>
                      {sm.score !== undefined && (
                        <>
                          <span>·</span>
                          <span className="text-emerald-600 dark:text-emerald-400 font-medium">Nota: {sm.score}%</span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Acción */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {status !== 'locked' && (
                      <button
                        onClick={e => { e.stopPropagation(); runModuleAction(sm.type); }}
                        className={`btn btn-sm gap-1.5 hidden sm:flex ${status === 'completed' ? 'btn-ghost text-emerald-600 dark:text-emerald-400' : 'btn-primary'}`}
                      >
                        {status === 'completed'
                          ? <><CheckCircle className="w-3.5 h-3.5" /> Ver</>
                          : <><Play className="w-3.5 h-3.5" /> Iniciar</>
                        }
                      </button>
                    )}
                    {status !== 'locked' && (
                      isOpen
                        ? <ChevronUp className="w-4 h-4 text-slate-400" />
                        : <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                </div>

                {/* Panel expandido */}
                {isOpen && status !== 'locked' && (
                  <div className={`px-5 pb-5 border-t border-slate-100 dark:border-slate-700 ${meta.bgClass}`}>
                    {/* Descripción */}
                    <div className="pt-4 mb-4">
                      <p className="text-sm text-slate-600 dark:text-slate-400">{sm.description}</p>
                    </div>

                    {/* Temas */}
                    {sm.interactive ? (
                      <InteractiveTopicAccordion topics={sm.topics} content={sm.interactive} meta={meta} />
                    ) : (
                      <div className="mb-4">
                        <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">
                          Contenido del módulo
                        </h5>
                        <ul className="space-y-1.5">
                          {sm.topics.map((topic, j) => (
                            <li key={j} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center text-2xs font-bold flex-shrink-0 mt-0.5 ${meta.iconClass}`}>
                                {j + 1}
                              </div>
                              {topic}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Bloque de acción según tipo */}
                    <ModuleActionBlock type={sm.type} status={status} onAction={() => runModuleAction(sm.type)} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Videos de Estudio — estructura visual únicamente, se carga manualmente después */}
      <div className="card p-5">
        <h3 className="section-title mb-3 flex items-center gap-2">
          <Video className="w-4 h-4 text-dga-blue" />
          Videos de Estudio
        </h3>
        <div className="flex flex-col items-center justify-center text-center py-8 text-slate-400 dark:text-slate-500">
          <Video className="w-8 h-8 mb-2 opacity-50" />
          <p className="text-sm">Aún no hay videos disponibles para {dept.title}.</p>
          <p className="text-xs mt-0.5">Se agregarán próximamente materiales audiovisuales de estudio.</p>
        </div>
      </div>

      {/* Certificado al completar */}
      <div className={`card p-5 border-2 ${pct === 100 ? 'border-emerald-300 dark:border-emerald-700/50 bg-emerald-50 dark:bg-emerald-900/10' : 'border-dashed border-slate-200 dark:border-slate-700'}`}>
        <div className="flex items-center gap-4">
          <Award className={`w-10 h-10 flex-shrink-0 ${pct === 100 ? 'text-emerald-500' : 'text-slate-300 dark:text-slate-600'}`} />
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-100 text-sm">
              {pct === 100 ? 'Certificado de Área emitido' : 'Certificado de Área Operativa'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {pct === 100
                ? `Certificado de ${dept.title} disponible en la sección de Certificados.`
                : `Completa los ${dept.subModules.length} módulos y aprueba la evaluación para obtener el certificado de ${dept.title}.`
              }
            </div>
          </div>
          {pct === 100 && (
            <button onClick={() => onNavigate?.('certificates')} className="ml-auto btn btn-primary btn-sm gap-1.5 flex-shrink-0">
              <Award className="w-3.5 h-3.5" /> Ver certificado
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   ACORDEÓN INTERACTIVO DE TEMAS — reemplaza la lista estática de "Contenido del
   módulo" cuando el sub-módulo trae `interactive`. Cada tema es expandible (muestra
   una mini-reflexión de 2-3 líneas) y, tras un grupo de 2-3 temas, se inserta un
   checkpoint "¿Qué harías tú?" de refuerzo (no es examen: cualquier respuesta cuenta
   como completada, con retroalimentación de correcto/incorrecto). Un tema se marca
   con check verde solo cuando fue expandido Y su checkpoint de grupo fue respondido.
══════════════════════════════════════════════════════════════════════════════ */
function InteractiveTopicAccordion({
  topics, content, meta,
}: {
  topics: string[];
  content: InteractiveModuleContent;
  meta: (typeof MODULE_META)[SubModuleType];
}) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [viewed, setViewed] = useState<Set<number>>(new Set());
  const [checkpointChoice, setCheckpointChoice] = useState<Record<number, number>>({});

  const groupOf = (i: number) => {
    const g = content.checkpoints.findIndex((cp) => cp.afterTopicIndex >= i);
    return g === -1 ? content.checkpoints.length - 1 : g;
  };

  const toggleTopic = (i: number) => {
    setOpenIdx((cur) => (cur === i ? null : i));
    setViewed((prev) => new Set(prev).add(i));
  };

  const isComplete = (i: number) => viewed.has(i) && groupOf(i) in checkpointChoice;
  const completedCount = topics.filter((_, i) => isComplete(i)).length;
  const pct = topics.length ? Math.round((completedCount / topics.length) * 100) : 0;

  return (
    <div className="mb-4">
      <div className="flex items-center justify-between mb-1.5">
        <h5 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
          Contenido del módulo
        </h5>
        <span className="text-2xs font-semibold text-slate-500 dark:text-slate-400">{completedCount}/{topics.length} reforzados</span>
      </div>
      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden mb-3">
        <div className="h-full rounded-full bg-emerald-500 transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>

      <div className="space-y-2">
        {topics.map((topic, i) => {
          const open = openIdx === i;
          const complete = isComplete(i);
          const cpHere = content.checkpoints.find((cp) => cp.afterTopicIndex === i);
          const cpGroupIdx = cpHere ? content.checkpoints.indexOf(cpHere) : -1;

          return (
            <React.Fragment key={i}>
              <div className={`rounded-lg border overflow-hidden transition-colors ${
                complete
                  ? 'border-emerald-300 dark:border-emerald-700/50 bg-emerald-50/60 dark:bg-emerald-900/10'
                  : 'border-slate-200 dark:border-slate-700 bg-white/60 dark:bg-slate-800/30'
              }`}>
                <button
                  onClick={() => toggleTopic(i)}
                  className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left"
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-2xs font-bold flex-shrink-0 ${
                    complete ? 'bg-emerald-500 text-white' : meta.iconClass
                  }`}>
                    {complete ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                  </div>
                  <span className="flex-1 text-sm text-slate-700 dark:text-slate-300">{topic}</span>
                  {open ? <ChevronUp className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />}
                </button>
                {open && (
                  <div className="px-3 pb-3 pt-0.5">
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed border-l-2 border-slate-200 dark:border-slate-600 pl-2.5">
                      {content.reflections[i]}
                    </p>
                  </div>
                )}
              </div>

              {cpHere && (
                <CheckpointCard
                  checkpoint={cpHere}
                  chosen={checkpointChoice[cpGroupIdx] ?? null}
                  onAnswer={(optIdx) => setCheckpointChoice((prev) => ({ ...prev, [cpGroupIdx]: optIdx }))}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

function CheckpointCard({
  checkpoint, chosen, onAnswer,
}: {
  checkpoint: ModuleCheckpoint;
  chosen: number | null;
  onAnswer: (optIdx: number) => void;
}) {
  const answered = chosen !== null;
  return (
    <div className="rounded-lg border border-dga-blue/30 dark:border-blue-700/40 bg-dga-blue-muted dark:bg-blue-900/10 p-3.5 ml-1">
      <div className="flex items-center gap-1.5 text-2xs font-bold text-dga-blue dark:text-blue-400 uppercase tracking-wide mb-1.5">
        <Lightbulb className="w-3.5 h-3.5" /> ¿Qué harías tú?
      </div>
      {checkpoint.quien && (
        <div className="text-2xs text-slate-400 dark:text-slate-500 mb-0.5">{checkpoint.quien}</div>
      )}
      <p className="text-sm text-slate-700 dark:text-slate-200 italic mb-2.5">{checkpoint.situacion}</p>
      <div className="space-y-1.5">
        {checkpoint.opciones.map((op, i) => (
          <button
            key={i}
            disabled={answered}
            onClick={() => onAnswer(i)}
            className={`w-full text-left text-xs px-2.5 py-2 rounded-md border transition-colors disabled:cursor-not-allowed ${
              chosen === i
                ? (op.correct ? 'border-emerald-400 bg-emerald-100 text-emerald-800 font-medium dark:bg-emerald-900/30 dark:text-emerald-300' : 'border-red-400 bg-red-100 text-red-800 font-medium dark:bg-red-900/30 dark:text-red-300')
                : answered && op.correct
                ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/10 dark:text-emerald-400'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
            }`}
          >
            "{op.text}"
          </button>
        ))}
      </div>
      {answered && (
        <div className={`mt-2 p-2 rounded-md text-xs flex items-start gap-1.5 ${
          checkpoint.opciones[chosen].correct
            ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-900/10 dark:text-emerald-400'
            : 'bg-red-50 text-red-800 dark:bg-red-900/10 dark:text-red-400'
        }`}>
          {checkpoint.opciones[chosen].correct
            ? <CheckCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
            : <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />}
          <span>{checkpoint.explicacion}</span>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   BLOQUE DE ACCIÓN POR TIPO DE MÓDULO
══════════════════════════════════════════════════════════════════════════════ */
function ModuleActionBlock({
  type, status, onAction,
}: {
  type: SubModuleType; status: SubModuleStatus; onAction: () => void;
}) {
  const isDone = status === 'completed';
  return (
    <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/50 dark:border-slate-700/50">
      {type === 'teoria' && (
        <>
          <button onClick={onAction} className="btn btn-primary btn-sm gap-1.5">
            <PlayCircle className="w-3.5 h-3.5" /> {isDone ? 'Repetir video' : 'Ver video'}
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5" /> Material de lectura incluido
          </span>
        </>
      )}
      {type === 'practica' && (
        <>
          <button onClick={onAction} className="btn btn-primary btn-sm gap-1.5">
            <Monitor className="w-3.5 h-3.5" /> {isDone ? 'Repetir simulación' : 'Iniciar simulación SIGA'}
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">Simulador interactivo paso a paso</span>
        </>
      )}
      {type === 'documental' && (
        <>
          <button onClick={onAction} className="btn btn-primary btn-sm gap-1.5">
            <ScrollText className="w-3.5 h-3.5" /> {isDone ? 'Revisar documentos' : 'Abrir visor documental'}
          </button>
          <span className="text-xs text-slate-500 dark:text-slate-400">Documentos anotados con puntos de atención</span>
        </>
      )}
      {type === 'evaluacion' && (
        <>
          <button onClick={onAction} className="btn btn-primary btn-sm gap-1.5">
            <ClipboardList className="w-3.5 h-3.5" /> {isDone ? 'Ver resultados' : 'Iniciar evaluación'}
          </button>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span>10 preguntas</span>
            <span>·</span>
            <span>Mínimo 70% para aprobar</span>
            <span>·</span>
            <span>30 minutos</span>
          </div>
        </>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   PORTAL DEL CONTRIBUYENTE
══════════════════════════════════════════════════════════════════════════════ */
function ContributorPortal() {
  const [started, setStarted] = useState<Set<string>>(new Set());
  const { showToast, toast } = useToast();

  const startModule = (id: string, title: string) => {
    if (started.has(id)) {
      showToast(`Continuando "${title}" (demo)`);
      return;
    }
    setStarted((prev) => new Set([...prev, id]));
    showToast(`Módulo "${title}" iniciado — contenido completo disponible en la versión de producción`);
  };

  return (
    <div className="p-6">
      {toast}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          <Building2 className="w-5 h-5 text-dga-blue" />
          <h2 className="page-title">Portal del Contribuyente</h2>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Módulos de orientación para importadores y exportadores en el Puerto Multimodal Caucedo
        </p>
      </div>
      <div className="rounded-xl bg-dga-blue-muted dark:bg-blue-900/10 border border-dga-blue/20 p-4 mb-6 flex items-start gap-3">
        <Building2 className="w-5 h-5 text-dga-blue mt-0.5 flex-shrink-0" />
        <div>
          <div className="text-sm font-semibold text-dga-blue mb-0.5">Acceso gratuito como Contribuyente DGA</div>
          <div className="text-xs text-slate-600 dark:text-slate-400">
            Complete estos módulos para reducir errores en su documentación, agilizar sus despachos y conocer sus derechos ante la DGA.
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CONTRIBUTOR_MODULES.map((mod) => {
          const Icon = mod.icon;
          const isStarted = started.has(mod.id);
          return (
            <div
              key={mod.id}
              onClick={() => startModule(mod.id, mod.title)}
              className="card overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="h-1.5 bg-gradient-to-r from-dga-blue to-dga-blue-light" />
              <div className="p-5">
                <div className="flex items-start gap-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${mod.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 group-hover:text-dga-blue transition-colors">{mod.title}</h4>
                      {isStarted && <span className="badge badge-blue text-2xs">En progreso</span>}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{mod.subtitle}</p>
                  </div>
                </div>
                <ul className="space-y-1.5 mb-4">
                  {mod.topics.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <div className="w-1.5 h-1.5 rounded-full bg-dga-blue mt-1.5 flex-shrink-0" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-700">
                  <span className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <Clock className="w-3.5 h-3.5" /> {mod.duration}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); startModule(mod.id, mod.title); }}
                    className="btn btn-primary btn-sm gap-1.5"
                  >
                    <Play className="w-3 h-3" /> {isStarted ? 'Continuar' : 'Iniciar'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
