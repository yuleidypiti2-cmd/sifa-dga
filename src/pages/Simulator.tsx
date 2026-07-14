import React, { useEffect, useMemo, useState } from 'react';
import {
  Search, ChevronRight, FolderOpen, FileText, Shield,
  CheckCircle, AlertTriangle, XCircle, ArrowLeft,
  Download, Monitor, BarChart2, MessageSquare, Flag,
  AlertCircle, Eye, RefreshCw, Filter, Printer,
  ClipboardCheck, Scale, Package, ShieldAlert,
  Calendar, Hash, Building2, Globe2, Layers, Clock
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Breadcrumb, Pagination, SkeletonRow } from '../components/Layout';
import { useToast } from '../components/Toast';
import { useAntiCopyKeys } from '../lib/useAntiCopyKeys';
import { shuffleArray } from '../lib/shuffleOptions';
import type { SimulatorCase, SimulatorDocument, SimulatorVerification, SimulatorHistoryEvent } from '../types';

type Step = 'search' | 'results' | 'expediente';
type Tab = 'general' | 'documents' | 'certificates' | 'verifications' | 'history' | 'observations' | 'result';

type Area = 'Aforo' | 'Aforo Técnico' | 'Servicio al Contribuyente' | 'Despacho' | 'Exportación' | 'Zonas Francas';

const AREAS: { key: Area; icon: React.ElementType; color: string; bg: string }[] = [
  { key: 'Aforo',                    icon: Package,     color: 'text-blue-700 dark:text-blue-300',   bg: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700' },
  { key: 'Aforo Técnico',            icon: Scale,       color: 'text-violet-700 dark:text-violet-300', bg: 'bg-violet-50 dark:bg-violet-900/20 border-violet-200 dark:border-violet-700' },
  { key: 'Servicio al Contribuyente',icon: MessageSquare,color: 'text-emerald-700 dark:text-emerald-300', bg: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-700' },
  { key: 'Despacho',                 icon: Layers,      color: 'text-amber-700 dark:text-amber-300',  bg: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-700' },
  { key: 'Exportación',              icon: Globe2,      color: 'text-cyan-700 dark:text-cyan-300',    bg: 'bg-cyan-50 dark:bg-cyan-900/20 border-cyan-200 dark:border-cyan-700' },
  { key: 'Zonas Francas',            icon: Shield,      color: 'text-rose-700 dark:text-rose-300',    bg: 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-700' },
];

const MOCK_CASES: SimulatorCase[] = [
  /* ── 1. AFORO ─────────────────────────────────────────────────────────── */
  {
    id: 'mock-1', case_number: 'CASO-AF-001', difficulty: 'beginner',
    is_active: true, created_at: '2026-06-01T08:00:00Z',
    declaration_number: '2026-000154',
    title: 'Discrepancia de Unidades — Electrodomésticos',
    description: 'El Bill of Lading declara 500 unidades pero la factura comercial y el packing list consignan 480 unidades. Existe una diferencia de 20 unidades sin justificación documental.',
    importer: 'Distribuidora Nacional S.R.L.',
    exporter: 'Guangzhou Electronics Manufacturing Co. Ltd.',
    agent: 'Despachos del Caribe & Asociados',
    departure_country: 'China',
    arrival_date: '2026-06-01',
    dispatch_type: 'Importación Definitiva',
    cargo_description: 'Electrodomésticos varios (neveras, lavadoras y microondas) — Partida 8418.10 / 8450.11 / 8516.50',
    declared_value: 45000, currency: 'USD',
    correct_decision: 'Retener para verificación física',
    explanation: 'Según el Art. 87 del Reglamento de Aplicación del Código Aduanero (Decreto 1600-00), toda discrepancia entre el Bill of Lading y la factura comercial constituye causal de retención obligatoria para verificación física. Liberar sin verificar expone a la DGA a responsabilidad por mercancía no declarada, que puede configurar contrabando bajo el Art. 172 de la Ley 3489-53. El aforador debe retener el despacho, documentar la discrepancia y proceder al conteo físico supervisado.',
    case_data: {
      documents: [
        { name: 'Bill of Lading (BL) — COSCO SHIP', status: 'presentado', discrepancy: true, declared: 500, actual: 480, note: 'BL indica 500 uds; factura y packing list indican 480 uds — diferencia de 20 unidades sin justificación.' },
        { name: 'Factura Comercial #GZ-2026-4418', status: 'presentado' },
        { name: 'Packing List detallado', status: 'presentado', discrepancy: true, note: 'Consistente con factura (480 uds), contradice el BL.' },
        { name: 'Certificado de Origen (Formulario A)', status: 'presentado' },
        { name: 'Declaración Única Aduanera (DUA)', status: 'presentado' },
        { name: 'Seguro de Carga (CIF)', status: 'presentado' },
      ],
      verifications: [
        { type: 'Verificación Documental', status: 'alerta', detail: 'Discrepancia crítica: BL #COSCO-2026-7841 declara 500 unidades; Factura Comercial y Packing List declaran 480 unidades. Diferencia de 20 uds (4%) sin enmienda ni nota aclaratoria.' },
        { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor USD 45,000 es consistente con el precio unitario de referencia (USD 93.75/unidad). La valoración sobre 480 uds es razonable según precios de mercado.' },
        { type: 'Verificación de Declaración', status: 'alerta', detail: 'DUA refleja 480 unidades en concordancia con la factura, pero BL consigna 500. El agente aduanal no presentó enmienda del BL ni carta del naviero.' },
        { type: 'Resultado de Riesgo', status: 'alto', detail: 'Canal ROJO asignado por discrepancia documental entre documentos de embarque. Verificación física obligatoria según protocolo de aforo de la DGA.' },
      ],
      options: [
        'Liberar la mercancía sin verificación adicional',
        'Retener para verificación física',
        'Solicitar al importador nueva factura corregida',
        'Aplicar multa inmediata por subfacturación',
      ],
      history: [
        { date: '2026-06-01 08:15', action: 'Expediente registrado en el sistema DGA al arribo del buque MV Pacific Star', user: 'Sistema DGA', type: 'info' },
        { date: '2026-06-01 09:30', action: 'Documentos presentados en ventanilla. DUA #154 ingresada al sistema.', user: 'Recepción Documentaria', type: 'info' },
        { date: '2026-06-01 10:00', action: 'Asignado a inspector para revisión documental preliminar', user: 'Coordinador de Aforo', type: 'info' },
        { date: '2026-06-01 10:45', action: 'Discrepancia detectada entre BL (500 uds) y factura/packing list (480 uds)', user: 'Inspector de Aforo', type: 'warning' },
        { date: '2026-06-01 11:10', action: 'Expediente marcado Canal Rojo. Pendiente decisión supervisora.', user: 'Inspector de Aforo', type: 'warning' },
      ],
    },
  },

  /* ── 2. AFORO TÉCNICO ─────────────────────────────────────────────────── */
  {
    id: 'mock-2', case_number: 'CASO-AT-001', difficulty: 'intermediate',
    is_active: true, created_at: '2026-06-05T09:00:00Z',
    declaration_number: '2026-000289',
    title: 'Subfacturación — Repuestos Automotrices',
    description: 'Valor declarado USD 12,400 es un 31.9% inferior al precio de referencia del sistema (USD 18,200). La diferencia supera el umbral de alerta del 15% establecido por la DGA.',
    importer: 'Comercial Herrera & Asociados S.R.L.',
    exporter: 'Auto Parts International LLC',
    agent: 'Agencia Aduanal Montero e Hijos',
    departure_country: 'Estados Unidos',
    arrival_date: '2026-06-05',
    dispatch_type: 'Importación Definitiva',
    cargo_description: 'Repuestos automotrices originales (filtros, frenos, alternadores) — Partida 8708.30 / 8421.23 / 8511.50',
    declared_value: 12400, currency: 'USD',
    correct_decision: 'Ajuste de valor en aduana',
    explanation: 'Conforme al Art. 15 del Acuerdo sobre Valoración en Aduana de la OMC (incorporado por la Ley 226-06) y el Art. 44 del Reglamento 1600-00, cuando el valor declarado es significativamente inferior al precio de referencia y el importador no puede justificar la diferencia con documentación adicional confiable, el Aforador Técnico debe aplicar métodos alternativos de valoración. En este caso, con una diferencia del 31.9%, se procede al ajuste del valor en aduana y reliquidación de impuestos (ITBIS + arancel) sobre el valor ajustado de USD 18,200.',
    case_data: {
      documents: [
        { name: 'Factura Comercial #API-2026-0089', status: 'presentado', discrepancy: true, declared: 12400, actual: 18200, note: 'Precio declarado USD 12,400 vs precio referencia del sistema USD 18,200 (diferencia 31.9%).' },
        { name: 'Bill of Lading #MAEU-2026-3310', status: 'presentado' },
        { name: 'Packing List', status: 'presentado' },
        { name: 'Cotización del proveedor', status: 'presentado', discrepancy: true, note: 'Cotización presentada no corresponde a catálogo oficial del proveedor; precios no verificables en portal del fabricante.' },
        { name: 'Declaración Única Aduanera (DUA)', status: 'presentado' },
      ],
      verifications: [
        { type: 'Verificación de Valor', status: 'critico', detail: 'Valor declarado USD 12,400 es 31.9% inferior al precio de referencia del sistema (USD 18,200). Supera el umbral de alerta del 15%. Se activó protocolo de valoración aduanera.' },
        { type: 'Verificación Documental', status: 'alerta', detail: 'Cotización del proveedor no corresponde a precios publicados en el catálogo oficial de Auto Parts International LLC disponible en línea.' },
        { type: 'Verificación de Declaración', status: 'alerta', detail: 'El importador ha declarado dos veces importaciones similares de este proveedor en los últimos 6 meses, ambas con valores significativamente por debajo del precio de mercado.' },
        { type: 'Resultado de Riesgo', status: 'critico', detail: 'Canal ROJO por subfacturación significativa. Historial del importador registra 2 alertas previas de valoración en los últimos 12 meses.' },
      ],
      options: [
        'Aprobar el valor declarado sin ajuste',
        'Ajuste de valor en aduana',
        'Rechazar la importación definitivamente',
        'Solicitar caución bancaria por la diferencia',
      ],
      history: [
        { date: '2026-06-05 09:00', action: 'Expediente registrado. DUA #289 ingresada por el agente Montero e Hijos.', user: 'Sistema DGA', type: 'info' },
        { date: '2026-06-05 09:45', action: 'Pre-análisis automatizado detecta diferencia de valor >15% vs precio de referencia', user: 'Sistema de Gestión de Riesgo', type: 'warning' },
        { date: '2026-06-05 10:15', action: 'Expediente derivado a Aforo Técnico para análisis de valoración', user: 'Coordinador de Aforo', type: 'info' },
        { date: '2026-06-05 11:00', action: 'Aforador Técnico inicia revisión de documentación de valor. Cotización no verificable.', user: 'Aforador Técnico', type: 'warning' },
        { date: '2026-06-05 11:45', action: 'Se consulta historial: 2 alertas previas de valoración en 12 meses. Caso escalado.', user: 'Aforador Técnico', type: 'error' },
      ],
    },
  },

  /* ── 3. SERVICIO AL CONTRIBUYENTE ─────────────────────────────────────── */
  {
    id: 'mock-3', case_number: 'CASO-SC-001', difficulty: 'beginner',
    is_active: true, created_at: '2026-06-10T11:00:00Z',
    declaration_number: '2026-000412',
    title: 'Declaración Detenida — Certificado Fitosanitario Faltante',
    description: 'El agente aduanal Ramírez & Cía consulta por una declaración de alimentos frescos detenida hace 3 días. El sistema indica que falta el certificado fitosanitario emitido por el Ministerio de Agricultura.',
    importer: 'Alimentos Frescos del Caribe S.A.',
    exporter: 'Costa Rica Natural Export S.A.',
    agent: 'Ramírez & Cía Agentes Aduanales',
    departure_country: 'Costa Rica',
    arrival_date: '2026-06-07',
    dispatch_type: 'Importación Definitiva',
    cargo_description: 'Frutas y hortalizas frescas (piña, melón, papaya) — Partida 0804.30 / 0807.19 / 0807.20',
    declared_value: 8500, currency: 'USD',
    correct_decision: 'Notificar al agente sobre documento faltante con protocolo formal',
    explanation: 'Según el Art. 32 del Código Aduanero (Ley 3489-53 modificada) y el procedimiento de Servicio al Contribuyente de la DGA, toda notificación sobre documentación faltante debe realizarse mediante comunicación escrita formal, consignando: número de declaración, documento específico requerido, fundamento legal, plazo de presentación (10 días hábiles) y consecuencias del incumplimiento. La Resolución 03-2018 del MIDA establece la obligatoriedad del certificado fitosanitario para frutas y hortalizas. Una comunicación verbal carece de validez legal y no inicia el conteo del plazo reglamentario.',
    case_data: {
      documents: [
        { name: 'Bill of Lading #CSAV-2026-1104', status: 'presentado' },
        { name: 'Factura Comercial #CRN-2026-0412', status: 'presentado' },
        { name: 'Declaración Única Aduanera (DUA)', status: 'presentado' },
        { name: 'Certificado Fitosanitario — MIDA/Agricultura', status: 'no presentado', discrepancy: true, note: 'Documento obligatorio para importación de frutas y hortalizas frescas. Requerido por Resolución 03-2018 del MIDA.' },
        { name: 'Permiso VUCE — Ministerio de Salud', status: 'presentado' },
        { name: 'Packing List refrigerado', status: 'presentado' },
      ],
      verifications: [
        { type: 'Verificación Documental', status: 'alerta', detail: 'Falta el Certificado Fitosanitario del Ministerio de Agricultura (MIDA), documento obligatorio para importación de frutas y hortalizas frescas según Resolución 03-2018.' },
        { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor declarado USD 8,500 es consistente con precios de mercado para las frutas descritas. Sin alertas de valoración.' },
        { type: 'Verificación de Declaración', status: 'conforme', detail: 'DUA completa y correctamente elaborada. Partidas arancelarias correctas. Único impedimento es la documentación fitosanitaria faltante.' },
        { type: 'Resultado de Riesgo', status: 'medio', detail: 'Canal AMARILLO. Impedimento de carácter documental. Sin indicadores de fraude. Detenida por cumplimiento sanitario.' },
      ],
      options: [
        'Liberar la mercancía sin el certificado por tratarse de alimentos perecederos',
        'Notificar al agente sobre documento faltante con protocolo formal',
        'Rechazar la declaración definitivamente',
        'Informar verbalmente al agente en ventanilla',
      ],
      history: [
        { date: '2026-06-07 14:00', action: 'Arribo de la mercancía. DUA #412 ingresada al sistema por Ramírez & Cía.', user: 'Sistema DGA', type: 'info' },
        { date: '2026-06-07 15:30', action: 'Revisión documental automática: falta Certificado Fitosanitario MIDA.', user: 'Sistema de Validación', type: 'warning' },
        { date: '2026-06-07 16:00', action: 'Declaración detenida en estado "Documentación Incompleta".', user: 'Sistema DGA', type: 'warning' },
        { date: '2026-06-10 09:15', action: 'Agente Ramírez & Cía se presenta en ventanilla de Servicio al Contribuyente solicitando estado de la declaración.', user: 'Ventanilla SC-03', type: 'info' },
        { date: '2026-06-10 11:00', action: 'Caso asignado a representante de Servicio al Contribuyente para gestión.', user: 'Coordinador SC', type: 'info' },
      ],
    },
  },

  /* ── 4. DESPACHO ──────────────────────────────────────────────────────── */
  {
    id: 'mock-4', case_number: 'CASO-DS-001', difficulty: 'intermediate',
    is_active: true, created_at: '2026-06-12T08:30:00Z',
    declaration_number: '2026-000533',
    title: 'Permisos VUCE Faltantes — Semillas Agrícolas',
    description: 'Importación de semillas de maíz híbrido para uso agrícola. Tiene BL original y factura, pero faltan el permiso VUCE del Ministerio de Agricultura y el certificado IGRA obligatorios para material de propagación vegetal.',
    importer: 'Agropecuaria Los Alcarrizos S.A.',
    exporter: 'Pioneer Seeds North America Inc.',
    agent: 'Logística Agro Dominicana S.R.L.',
    departure_country: 'Estados Unidos',
    arrival_date: '2026-06-12',
    dispatch_type: 'Importación Definitiva',
    cargo_description: 'Semillas de maíz híbrido para siembra (Pioneer 30F35) — Partida 1005.10.00',
    declared_value: 18500, currency: 'USD',
    correct_decision: 'Detener despacho hasta completar permisos VUCE',
    explanation: 'La Resolución 007-2015 del Ministerio de Agricultura, conjuntamente con la Ley 289 de Sanidad Vegetal y el Art. 65 de la Ley 3489-53, establecen que la importación de material de propagación vegetal (semillas certificadas) requiere obligatoriamente el permiso fitosanitario VUCE y el certificado IGRA previo al despacho, sin excepción. No existe figura legal de "despacho provisional" para esta categoría. Liberar bajo caución no está previsto en la normativa para mercancías con requisitos sanitarios. El inspector de Despacho debe detener el proceso y notificar formalmente al importador para que gestione los permisos ante las instituciones competentes.',
    case_data: {
      documents: [
        { name: 'Bill of Lading Original #MSCU-2026-5533', status: 'presentado' },
        { name: 'Factura Comercial #PSN-2026-1188', status: 'presentado' },
        { name: 'Certificado Fitosanitario Internacional (IPPC)', status: 'presentado' },
        { name: 'Declaración Única Aduanera (DUA)', status: 'presentado' },
        { name: 'Permiso VUCE — Ministerio de Agricultura', status: 'no presentado', discrepancy: true, note: 'Obligatorio para importación de semillas certificadas. Resolución 007-2015 del MIDA.' },
        { name: 'Certificado IGRA (Registro Fitosanitario)', status: 'no presentado', discrepancy: true, note: 'Certificado de inscripción en el Inventario General de Registros Agropecuarios. Obligatorio según Ley 289.' },
      ],
      verifications: [
        { type: 'Verificación Documental', status: 'critico', detail: 'Faltan 2 de 6 documentos obligatorios: Permiso VUCE-Agricultura y Certificado IGRA. Ambos son requisitos sine qua non para importación de semillas certificadas según Ley 289 y Resolución 007-2015.' },
        { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor declarado USD 18,500 es consistente con precio de referencia para semillas híbridas certificadas Pioneer 30F35 (≈USD 185/kg). Sin alertas de valoración.' },
        { type: 'Verificación de Declaración', status: 'alerta', detail: 'Partida arancelaria 1005.10.00 correcta. DUA bien elaborada. Sin embargo, los requisitos de los permisos VUCE e IGRA están anotados como pendientes en el sistema.' },
        { type: 'Resultado de Riesgo', status: 'alto', detail: 'Canal ROJO por documentación obligatoria faltante. Material de propagación vegetal representa riesgo fitosanitario sin los controles del MIDA e IGRA.' },
      ],
      options: [
        'Proceder con el despacho con los documentos disponibles',
        'Detener despacho hasta completar permisos VUCE',
        'Liberar bajo caución bancaria equivalente al valor de los impuestos',
        'Otorgar al importador 30 días para presentar los permisos faltantes',
      ],
      history: [
        { date: '2026-06-12 08:30', action: 'Llegada del contenedor refrigerado. DUA #533 ingresada por Logística Agro Dominicana.', user: 'Sistema DGA', type: 'info' },
        { date: '2026-06-12 09:00', action: 'Validación automática: permisos VUCE e IGRA ausentes del expediente.', user: 'Sistema de Validación', type: 'warning' },
        { date: '2026-06-12 09:30', action: 'Inspector de Despacho asignado para revisión del expediente', user: 'Coordinador de Despacho', type: 'info' },
        { date: '2026-06-12 10:15', action: 'Verificación confirma que la partida 1005.10.00 requiere permisos no presentados.', user: 'Inspector de Despacho', type: 'error' },
        { date: '2026-06-12 10:30', action: 'El importador solicita autorización verbal para retirar la mercancía mientras gestiona los permisos.', user: 'Ventanilla Despacho', type: 'warning' },
      ],
    },
  },

  /* ── 5. EXPORTACIÓN ───────────────────────────────────────────────────── */
  {
    id: 'mock-5', case_number: 'CASO-EX-001', difficulty: 'advanced',
    is_active: true, created_at: '2026-06-15T10:00:00Z',
    declaration_number: '2026-000618',
    title: 'Subfacturación de Exportación — Cacao en Grano',
    description: 'Exportador declara cacao orgánico en grano a USD 45,000 (USD 3,000/TM). El precio de referencia de la bolsa de Nueva York es USD 67,000 (USD 4,467/TM), una diferencia del 32.8% que activa el protocolo de subfacturación de exportaciones.',
    importer: 'Swiss Chocolate Group AG',
    exporter: 'Cacao Orgánico del Caribe S.A.',
    agent: 'Agencia Aduanal Export-RD',
    departure_country: 'República Dominicana',
    arrival_date: '2026-06-15',
    dispatch_type: 'Exportación Definitiva',
    cargo_description: 'Cacao en grano orgánico fermentado y secado, tipo exportación, 15 TM — Partida 1801.00.10',
    declared_value: 45000, currency: 'USD',
    correct_decision: 'Retener por posible subfacturación de exportación',
    explanation: 'La subfacturación en exportaciones es una práctica ilegal según los Arts. 7 y 72 de la Ley 3489-53 y la Ley 155-17 sobre Lavado de Activos y Financiamiento del Terrorismo, que tipifica la evasión de divisas como actividad ilícita. El precio internacional del cacao en bolsa de Nueva York (ICE) es público y verificable. Una diferencia del 32.8% activa el protocolo de retención según la Circular DGA-2021-018. La DGA debe retener la declaración de exportación y coordinar con el Banco Central (control de cambios) y el CEI-RD para verificar el precio real de la transacción y los contratos de venta.',
    case_data: {
      documents: [
        { name: 'Declaración de Exportación #618', status: 'presentado' },
        { name: 'Factura Comercial #COC-2026-0618', status: 'presentado', discrepancy: true, declared: 45000, actual: 67000, note: 'Precio declarado USD 3,000/TM vs precio bolsa NYSE-ICE USD 4,467/TM. Diferencia: 32.8%.' },
        { name: 'Certificado de Origen — CEI-RD', status: 'presentado' },
        { name: 'Certificado Orgánico (USDA/EU)', status: 'presentado' },
        { name: 'Análisis de Calidad — INDOCAL', status: 'presentado' },
        { name: 'Conocimiento de Embarque (BL)', status: 'presentado' },
      ],
      verifications: [
        { type: 'Verificación de Valor', status: 'critico', detail: 'Precio declarado USD 3,000/TM es 32.8% inferior al precio de referencia ICE Futures (USD 4,467/TM al 15-Jun-2026). Diferencia total: USD 22,000 en 15 TM.' },
        { type: 'Verificación Documental', status: 'alerta', detail: 'Factura comercial presenta precio atípicamente bajo respecto al mercado internacional. El exportador no presentó contrato de compraventa ni carta de crédito.' },
        { type: 'Verificación de Declaración', status: 'alerta', detail: 'Partida 1801.00.10 correcta para cacao orgánico. Sin embargo, el precio declarado no refleja la prima orgánica habitual (+15-20% sobre precio convencional).' },
        { type: 'Resultado de Riesgo', status: 'critico', detail: 'Canal ROJO por subfacturación de exportación. Activado protocolo Circular DGA-2021-018. Requiere coordinación con Banco Central y CEI-RD.' },
      ],
      options: [
        'Autorizar la exportación al valor declarado sin observaciones',
        'Retener por posible subfacturación de exportación',
        'Aplicar arancel de exportación adicional del 20% sobre la diferencia',
        'Solicitar al exportador nueva factura corregida en 48 horas',
      ],
      history: [
        { date: '2026-06-15 10:00', action: 'Declaración de exportación #618 ingresada por Agencia Export-RD.', user: 'Sistema DGA', type: 'info' },
        { date: '2026-06-15 10:30', action: 'Sistema de valoración detecta precio por debajo del umbral de referencia (32.8%).', user: 'Sistema de Gestión de Riesgo', type: 'warning' },
        { date: '2026-06-15 11:00', action: 'Inspector de Exportaciones asignado para análisis de valoración.', user: 'Coordinador de Exportaciones', type: 'info' },
        { date: '2026-06-15 11:45', action: 'Consulta de precio ICE Futures confirma diferencia significativa. Exportador no presenta contrato de venta.', user: 'Inspector de Exportaciones', type: 'error' },
        { date: '2026-06-15 12:15', action: 'Caso escalado a supervisor. Iniciado protocolo de subfacturación Circular DGA-2021-018.', user: 'Inspector de Exportaciones', type: 'error' },
      ],
    },
  },

  /* ── 6. ZONAS FRANCAS ─────────────────────────────────────────────────── */
  {
    id: 'mock-6', case_number: 'CASO-ZF-001', difficulty: 'intermediate',
    is_active: true, created_at: '2026-06-18T07:45:00Z',
    declaration_number: '2026-000724',
    title: 'Discrepancia de Sello — Contenedor Zona Franca',
    description: 'Contenedor TCKU3456789 intentando ingresar a zona franca. El sello físico registrado en el portón es #ZF-2026-8821 pero el sistema de control de la DGA registra el sello #ZF-2026-8819. Diferencia de dos dígitos que indica posible apertura no autorizada.',
    importer: 'Textiles Global Zone S.A. (Operador ZF)',
    exporter: 'Far East Fabric Corp. Ltd.',
    agent: 'Zona Franca Itabo — Departamento Aduanal',
    departure_country: 'Taiwán',
    arrival_date: '2026-06-18',
    dispatch_type: 'Ingreso a Zona Franca',
    cargo_description: 'Telas sintéticas y accesorios para confección — Partida 5407.61 / 6217.10',
    declared_value: 89750, currency: 'USD',
    correct_decision: 'Detener entrada — discrepancia de sello',
    explanation: 'La Resolución 01-2019 del CNZFE (Consejo Nacional de Zonas Francas de Exportación) y el Art. 21 del Reglamento de Zonas Francas establecen que cualquier discrepancia entre el sello físico del contenedor y el registrado en el sistema constituye una alerta de seguridad de nivel CRÍTICO. La violación de sello puede indicar apertura no autorizada durante el tránsito, posible sustitución o extracción de mercancía, o introducción de mercancía ilegal. El procedimiento es: (1) detener la entrada, (2) documentar fotográficamente la discrepancia, (3) notificar a la Dirección de Seguridad Aduanal y al operador de la zona franca, (4) iniciar investigación conjunta antes de cualquier acción. No se puede "registrar la diferencia y continuar" ya que esto anularía la cadena de custodia.',
    case_data: {
      documents: [
        { name: 'Manifiesto de Carga — Zona Franca', status: 'presentado' },
        { name: 'Declaración de Ingreso ZF #724', status: 'presentado', discrepancy: true, note: 'Declaración consigna sello #ZF-2026-8819; sello físico en contenedor es #ZF-2026-8821. Diferencia de 2 dígitos.' },
        { name: 'Factura del Proveedor #FEFC-2026-0041', status: 'presentado' },
        { name: 'Autorización Operador ZF — CNZFE', status: 'presentado' },
        { name: 'Lista de Contenido (Packing List)', status: 'presentado' },
        { name: 'Certificado de Origen Taiwan', status: 'presentado' },
      ],
      verifications: [
        { type: 'Verificación Documental', status: 'critico', detail: 'DISCREPANCIA CRÍTICA DE SELLO: Sistema registra #ZF-2026-8819; sello físico en contenedor es #ZF-2026-8821. Diferencia de 2 dígitos. Posible violación de la cadena de custodia durante el tránsito.' },
        { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor declarado USD 89,750 es consistente con precios de mercado para telas sintéticas de esta especificación. Sin alertas de valoración.' },
        { type: 'Comparación de Carga', status: 'critico', detail: 'No es posible verificar integridad de la carga sin abrir el contenedor. La discrepancia de sello invalida la presunción de integridad del cargamento.' },
        { type: 'Resultado de Riesgo', status: 'critico', detail: 'ALERTA MÁXIMA. Discrepancia de sello activa Protocolo de Seguridad Nivel 1 según Resolución CNZFE 01-2019. Requiere investigación inmediata de Seguridad Aduanal.' },
      ],
      options: [
        'Permitir entrada y registrar la discrepancia en el sistema',
        'Detener entrada — discrepancia de sello',
        'Solicitar nuevo sello al operador de la zona franca',
        'Contactar al transportista para aclaración verbal antes de decidir',
      ],
      history: [
        { date: '2026-06-18 07:45', action: 'Contenedor TCKU3456789 llega al portón de entrada Zona Franca Itabo.', user: 'Control de Portón ZF', type: 'info' },
        { date: '2026-06-18 07:50', action: 'Escáner de sello registra #ZF-2026-8821 en contenedor físico.', user: 'Sistema de Control Portón', type: 'info' },
        { date: '2026-06-18 07:51', action: 'ALERTA: Sistema DGA registra sello esperado #ZF-2026-8819. Discrepancia detectada automáticamente.', user: 'Sistema de Gestión de Riesgo', type: 'error' },
        { date: '2026-06-18 07:55', action: 'Contenedor retenido en área de espera del portón. Inspector aduanal notificado.', user: 'Control de Portón ZF', type: 'warning' },
        { date: '2026-06-18 08:10', action: 'Inspector aduanal presente en portón. Verificación visual confirma discrepancia. Caso abierto.', user: 'Inspector Zonas Francas', type: 'error' },
      ],
    },
  },
];

const MOCK_DECLARATIONS = [
  { declaration: '2026-000154', importer: 'Distribuidora Nacional S.R.L.',      date: '2026-06-01', status: 'Retenida',        risk: 'Alto',  channel: 'Rojo',     value: 'USD 45,000',  country: 'China',           type: 'Importación Definitiva', area: 'Aforo' as Area },
  { declaration: '2026-000289', importer: 'Comercial Herrera & Asociados S.R.L.',date: '2026-06-05', status: 'En Verificación', risk: 'Alto',  channel: 'Rojo',     value: 'USD 12,400',  country: 'Estados Unidos',  type: 'Importación Definitiva', area: 'Aforo Técnico' as Area },
  { declaration: '2026-000412', importer: 'Alimentos Frescos del Caribe S.A.',  date: '2026-06-07', status: 'Detenida',        risk: 'Medio', channel: 'Amarillo', value: 'USD 8,500',   country: 'Costa Rica',      type: 'Importación Definitiva', area: 'Servicio al Contribuyente' as Area },
  { declaration: '2026-000533', importer: 'Agropecuaria Los Alcarrizos S.A.',   date: '2026-06-12', status: 'Retenida',        risk: 'Alto',  channel: 'Rojo',     value: 'USD 18,500',  country: 'Estados Unidos',  type: 'Importación Definitiva', area: 'Despacho' as Area },
  { declaration: '2026-000618', importer: 'Cacao Orgánico del Caribe S.A.',     date: '2026-06-15', status: 'Retenida',        risk: 'Alto',  channel: 'Rojo',     value: 'USD 45,000',  country: 'Rep. Dominicana', type: 'Exportación Definitiva', area: 'Exportación' as Area },
  { declaration: '2026-000724', importer: 'Textiles Global Zone S.A.',           date: '2026-06-18', status: 'Detenida',        risk: 'Alto',  channel: 'Rojo',     value: 'USD 89,750',  country: 'Taiwán',          type: 'Ingreso a Zona Franca',  area: 'Zonas Francas' as Area },
];

export default function Simulator() {
  const [step, setStep] = useState<Step>('search');
  useAntiCopyKeys(step === 'expediente');
  const [cases, setCases] = useState<SimulatorCase[]>([]);
  const [selected, setSelected] = useState<SimulatorCase | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('general');
  const [loading, setLoading] = useState(false);
  const [resultRows, setResultRows] = useState(MOCK_DECLARATIONS);
  const [currentPage, setCurrentPage] = useState(1);
  const perPage = 10;

  // Search fields
  const [fechaInicio, setFechaInicio] = useState('2026-06-01');
  const [fechaFin, setFechaFin] = useState('2026-06-30');
  const [numDeclaracion, setNumDeclaracion] = useState('');
  const [importador, setImportador] = useState('');
  const [estado, setEstado] = useState('');
  const [tipo, setTipo] = useState('');

  // Area selector
  const [selectedArea, setSelectedArea] = useState<Area | null>(null);

  // Decision state
  const [chosenDecision, setChosenDecision] = useState<string | null>(null);
  const [wrongPick, setWrongPick] = useState<string | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [observations, setObservations] = useState('');

  const { showToast, toast } = useToast();

  useEffect(() => {
    supabase.from('simulator_cases').select('*').eq('is_active', true).then(({ data }) => {
      if (data && data.length > 0) setCases(data as SimulatorCase[]);
    });
  }, []);

  const handleSearch = () => {
    setLoading(true);
    setTimeout(() => {
      let rows = MOCK_DECLARATIONS;
      if (selectedArea) rows = rows.filter((r) => r.area === selectedArea);
      if (numDeclaracion) rows = rows.filter((r) => r.declaration.includes(numDeclaracion));
      if (importador) rows = rows.filter((r) => r.importer.toLowerCase().includes(importador.toLowerCase()));
      if (estado) rows = rows.filter((r) => r.status === estado);
      if (tipo) rows = rows.filter((r) => r.type === tipo);
      setResultRows(rows);
      setCurrentPage(1);
      setLoading(false);
      setStep('results');
    }, 600);
  };

  const handleClear = () => {
    setFechaInicio('2026-06-01');
    setFechaFin('2026-06-30');
    setNumDeclaracion('');
    setImportador('');
    setEstado('');
    setTipo('');
    setSelectedArea(null);
  };

  const openExpediente = (decl: typeof MOCK_DECLARATIONS[0]) => {
    const match =
      MOCK_CASES.find((c) => c.declaration_number === decl.declaration) ??
      cases.find((c) =>
        c.declaration_number.includes(decl.declaration.split('-')[1]) ||
        c.importer.toLowerCase().includes(decl.importer.toLowerCase().split(' ')[0])
      ) ??
      cases[0];
    if (match) {
      setSelected(match);
      setActiveTab('general');
      setChosenDecision(null);
      setWrongPick(null);
      setShowResult(false);
      setObservations('');
      setStep('expediente');
    }
  };

  const paged = resultRows.slice((currentPage - 1) * perPage, currentPage * perPage);

  const breadcrumbs = [
    { label: 'Simulador de Aforo Físico', onClick: step !== 'search' ? () => setStep('search') : undefined },
    ...(step === 'results' ? [{ label: 'Buscar Informes' }] : []),
    ...(step === 'expediente' && selected ? [
      { label: 'Resultados', onClick: () => setStep('results') },
      { label: selected.declaration_number },
    ] : []),
  ];

  return (
    <div className="animate-fade-in">
      {toast}
      {/* Page header */}
      <div className="page-header no-print">
        <div>
          <Breadcrumb items={breadcrumbs} />
          <h1 className="page-title mt-1">
            {step === 'search' ? 'Buscar Informes' : step === 'results' ? 'Resultados de Búsqueda' : `Expediente ${selected?.declaration_number ?? ''}`}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {step !== 'search' && (
            <button onClick={() => setStep('search')} className="btn btn-secondary btn-sm gap-1.5">
              <ArrowLeft className="w-3.5 h-3.5" /> Nueva búsqueda
            </button>
          )}
          {step === 'results' && (
            <>
              <button onClick={() => window.print()} className="btn btn-ghost btn-sm gap-1.5">
                <Printer className="w-3.5 h-3.5" /> Imprimir
              </button>
              <button onClick={() => showToast('Resultados exportados (demo)')} className="btn btn-ghost btn-sm gap-1.5">
                <Download className="w-3.5 h-3.5" /> Exportar
              </button>
            </>
          )}
        </div>
      </div>

      <div className="p-5">
        {step === 'search' && (
          <div className="max-w-3xl space-y-4">
            <AreaSelector selected={selectedArea} onSelect={setSelectedArea} />
            <SearchForm
              fechaInicio={fechaInicio} setFechaInicio={setFechaInicio}
              fechaFin={fechaFin} setFechaFin={setFechaFin}
              numDeclaracion={numDeclaracion} setNumDeclaracion={setNumDeclaracion}
              importador={importador} setImportador={setImportador}
              estado={estado} setEstado={setEstado}
              tipo={tipo} setTipo={setTipo}
              onSearch={handleSearch} onClear={handleClear} loading={loading}
              selectedArea={selectedArea}
            />
          </div>
        )}

        {step === 'results' && (
          <ResultsTable
            rows={paged} total={resultRows.length} page={currentPage}
            perPage={perPage} onPage={setCurrentPage}
            loading={loading} onOpen={openExpediente}
          />
        )}

        {step === 'expediente' && selected && (
          <ExpedienteView
            c={selected} activeTab={activeTab} setActiveTab={setActiveTab}
            chosenDecision={chosenDecision} setChosenDecision={setChosenDecision}
            wrongPick={wrongPick} setWrongPick={setWrongPick}
            showResult={showResult} onSubmitDecision={() => setShowResult(true)}
            observations={observations} setObservations={setObservations}
          />
        )}
      </div>
    </div>
  );
}

/* ─── Area Selector ─────────────────────────────────────────────────────── */
function AreaSelector({ selected, onSelect }: { selected: Area | null; onSelect: (a: Area | null) => void }) {
  return (
    <div className="card p-4 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-dga-blue" />
          <span className="section-title">Seleccione un Área</span>
        </div>
        {selected && (
          <button
            onClick={() => onSelect(null)}
            className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            Limpiar selección
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {AREAS.map(({ key, icon: Icon, color, bg }) => {
          const isActive = selected === key;
          return (
            <button
              key={key}
              onClick={() => onSelect(isActive ? null : key)}
              className={`flex items-center gap-2.5 p-3 rounded-lg border-2 text-left transition-all duration-150 ${
                isActive
                  ? `${bg} border-current ${color} shadow-sm`
                  : 'border-dga-border dark:border-dga-border-dark hover:border-slate-300 dark:hover:border-slate-600 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? color : 'text-slate-400'}`} />
              <span className="text-xs font-medium leading-tight">{key}</span>
              {isActive && (
                <CheckCircle className={`w-3.5 h-3.5 ml-auto flex-shrink-0 ${color}`} />
              )}
            </button>
          );
        })}
      </div>
      {!selected && (
        <p className="text-xs text-slate-400 dark:text-slate-500">
          Seleccione un área para filtrar las declaraciones. Puede también buscar sin filtro de área.
        </p>
      )}
    </div>
  );
}

/* ─── Search Form ───────────────────────────────────────────────────────── */
function SearchForm({
  fechaInicio, setFechaInicio, fechaFin, setFechaFin,
  numDeclaracion, setNumDeclaracion, importador, setImportador,
  estado, setEstado, tipo, setTipo, onSearch, onClear, loading, selectedArea,
}: {
  fechaInicio: string; setFechaInicio: (v: string) => void;
  fechaFin: string; setFechaFin: (v: string) => void;
  numDeclaracion: string; setNumDeclaracion: (v: string) => void;
  importador: string; setImportador: (v: string) => void;
  estado: string; setEstado: (v: string) => void;
  tipo: string; setTipo: (v: string) => void;
  onSearch: () => void; onClear: () => void; loading: boolean;
  selectedArea: Area | null;
}) {
  const handleKey = (e: React.KeyboardEvent) => { if (e.key === 'Enter') onSearch(); };

  return (
    <div className="space-y-4">
      {/* Header banner */}
      <div className={`card border-l-4 p-4 flex items-start gap-3 ${selectedArea ? 'border-l-emerald-500' : 'border-l-dga-blue'}`}>
        <Monitor className={`w-5 h-5 mt-0.5 flex-shrink-0 ${selectedArea ? 'text-emerald-600 dark:text-emerald-400' : 'text-dga-blue'}`} />
        <div>
          <div className="text-sm font-semibold text-slate-800 dark:text-slate-100">
            Simulador de Inspección Aduanal
            {selectedArea && (
              <span className="ml-2 badge badge-green">{selectedArea}</span>
            )}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {selectedArea
              ? `Mostrando declaraciones del área de ${selectedArea}. Ingrese criterios adicionales para refinar la búsqueda.`
              : 'Practique el flujo de trabajo real del sistema DGA con expedientes ficticios de entrenamiento. Ingrese los criterios de búsqueda para localizar declaraciones.'
            }
          </div>
        </div>
      </div>

      {/* Main search panel */}
      <div className="card">
        <div className="card-header">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-dga-blue" />
            <span className="section-title">Buscar Informe</span>
          </div>
        </div>

        <div className="p-5">
          {/* Row 1: dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="form-group">
              <label className="form-label">Fecha Inicial</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input type="date" className="form-input pl-9" value={fechaInicio}
                  onChange={(e) => setFechaInicio(e.target.value)} onKeyDown={handleKey} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Fecha Final</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input type="date" className="form-input pl-9" value={fechaFin}
                  onChange={(e) => setFechaFin(e.target.value)} onKeyDown={handleKey} />
              </div>
            </div>
          </div>

          {/* Row 2: declaration + importer */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
            <div className="form-group">
              <label className="form-label">Número Declaración</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input type="text" className="form-input pl-9" placeholder="Ej. 2026-000154"
                  value={numDeclaracion} onChange={(e) => setNumDeclaracion(e.target.value)} onKeyDown={handleKey} />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Importador</label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
                <input type="text" className="form-input pl-9" placeholder="Nombre del importador"
                  value={importador} onChange={(e) => setImportador(e.target.value)} onKeyDown={handleKey} />
              </div>
            </div>
          </div>

          {/* Row 3: estado + tipo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Estado</label>
              <select className="form-select" value={estado} onChange={(e) => setEstado(e.target.value)}>
                <option value="">Todos los estados</option>
                <option>Pendiente</option>
                <option>En Verificación</option>
                <option>Conforme</option>
                <option>Retenida</option>
                <option>Liberada</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Tipo</label>
              <select className="form-select" value={tipo} onChange={(e) => setTipo(e.target.value)}>
                <option value="">Todos los tipos</option>
                <option>Importación Definitiva</option>
                <option>Importación Temporal</option>
                <option>Exportación</option>
                <option>Tránsito</option>
              </select>
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-5 pb-5 flex items-center gap-3">
          <button onClick={onSearch} disabled={loading} className="btn btn-primary gap-2">
            {loading ? (
              <svg className="animate-spin-slow w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : <Search className="w-4 h-4" />}
            Buscar
          </button>
          <button onClick={onClear} className="btn btn-secondary gap-2">
            <RefreshCw className="w-4 h-4" /> Limpiar
          </button>
        </div>
      </div>

      {/* Info cards */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: Monitor, label: 'Casos disponibles', value: String(selectedArea ? MOCK_DECLARATIONS.filter(r => r.area === selectedArea).length : MOCK_DECLARATIONS.length), color: 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' },
          { icon: CheckCircle, label: 'Completados', value: '0', color: 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' },
          { icon: BarChart2, label: 'Promedio', value: '—', color: 'bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300' },
        ].map((s) => (
          <div key={s.label} className="card p-3 flex items-center gap-3">
            <div className={`w-8 h-8 rounded flex items-center justify-center flex-shrink-0 ${s.color}`}>
              <s.icon className="w-4 h-4" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-800 dark:text-slate-100">{s.value}</div>
              <div className="text-2xs text-slate-500 dark:text-slate-400 leading-tight">{s.label}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─── Results Table ─────────────────────────────────────────────────────── */
const statusCls: Record<string, string> = {
  Pendiente: 'badge-yellow',
  'En Verificación': 'badge-blue',
  Conforme: 'badge-green',
  Retenida: 'badge-red',
  Liberada: 'badge-gray',
};
const riskCls: Record<string, string> = {
  Alto: 'risk-alto',
  Medio: 'risk-medio',
  Bajo: 'risk-bajo',
};
const channelCls: Record<string, string> = {
  Verde: 'badge-green',
  Amarillo: 'badge-yellow',
  Rojo: 'badge-red',
  Azul: 'badge-blue',
};

function ResultsTable({
  rows, total, page, perPage, onPage, loading, onOpen,
}: {
  rows: typeof MOCK_DECLARATIONS;
  total: number; page: number; perPage: number; onPage: (p: number) => void;
  loading: boolean;
  onOpen: (r: typeof MOCK_DECLARATIONS[0]) => void;
}) {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          <span className="font-semibold text-slate-800 dark:text-slate-100">{total}</span> declaraciones encontradas
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-slate-500 dark:text-slate-400">Canal:</span>
          {['Verde', 'Amarillo', 'Rojo'].map((c) => (
            <span key={c} className={`badge ${channelCls[c]}`}>{c}</span>
          ))}
        </div>
      </div>

      <div className="card-section">
        <table className="tbl">
          <thead>
            <tr className="tbl-head">
              <th className="tbl-th">Declaración</th>
              <th className="tbl-th">Importador</th>
              <th className="tbl-th hidden md:table-cell">Fecha</th>
              <th className="tbl-th hidden lg:table-cell">Tipo</th>
              <th className="tbl-th hidden sm:table-cell">Canal</th>
              <th className="tbl-th">Estado</th>
              <th className="tbl-th">Riesgo</th>
              <th className="tbl-th text-right">Acción</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} cols={8} />)
            ) : rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="tbl-td py-10 text-center text-slate-400">
                  No se encontraron declaraciones con los filtros aplicados.
                </td>
              </tr>
            ) : rows.map((r, i) => (
              <tr key={i} className="tbl-row cursor-pointer" onClick={() => onOpen(r)}>
                <td className="tbl-td">
                  <div className="flex items-center gap-2">
                    <FolderOpen className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                    <div>
                      <div className="font-semibold text-dga-blue dark:text-blue-400 font-mono text-xs">{r.declaration}</div>
                      <div className="text-2xs text-slate-400 dark:text-slate-500">{r.country}</div>
                    </div>
                  </div>
                </td>
                <td className="tbl-td">
                  <div className="font-medium text-slate-700 dark:text-slate-200">{r.importer}</div>
                  <div className="text-2xs text-slate-400 dark:text-slate-500">{r.value}</div>
                </td>
                <td className="tbl-td hidden md:table-cell text-slate-600 dark:text-slate-300 text-xs">{r.date}</td>
                <td className="tbl-td hidden lg:table-cell">
                  <span className="text-xs text-slate-500 dark:text-slate-400">{r.type}</span>
                </td>
                <td className="tbl-td hidden sm:table-cell">
                  <span className={`badge ${channelCls[r.channel] ?? 'badge-gray'}`}>{r.channel}</span>
                </td>
                <td className="tbl-td">
                  <span className={`badge ${statusCls[r.status] ?? 'badge-gray'}`}>{r.status}</span>
                </td>
                <td className="tbl-td">
                  <span className={`badge ${riskCls[r.risk] ?? 'badge-gray'}`}>{r.risk}</span>
                </td>
                <td className="tbl-td text-right">
                  <button
                    onClick={(e) => { e.stopPropagation(); onOpen(r); }}
                    className="btn btn-primary btn-sm gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> Abrir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <Pagination page={page} total={total} perPage={perPage} onChange={onPage} />
      </div>
    </div>
  );
}

/* ─── Expediente View ───────────────────────────────────────────────────── */
const TABS: { key: Tab; label: string; icon: React.ElementType }[] = [
  { key: 'general', label: 'Datos Generales', icon: FileText },
  { key: 'documents', label: 'Declaración', icon: ClipboardCheck },
  { key: 'certificates', label: 'Documentos', icon: Shield },
  { key: 'verifications', label: 'Verificaciones', icon: Scale },
  { key: 'history', label: 'Historial', icon: Clock },
  { key: 'observations', label: 'Observaciones', icon: MessageSquare },
  { key: 'result', label: 'Resultado', icon: Flag },
];

function ExpedienteView({
  c, activeTab, setActiveTab, chosenDecision, setChosenDecision,
  wrongPick, setWrongPick,
  showResult, onSubmitDecision, observations, setObservations,
}: {
  c: SimulatorCase; activeTab: Tab; setActiveTab: (t: Tab) => void;
  chosenDecision: string | null; setChosenDecision: (v: string) => void;
  wrongPick: string | null; setWrongPick: (v: string | null) => void;
  showResult: boolean; onSubmitDecision: () => void;
  observations: string; setObservations: (v: string) => void;
}) {
  const docs: SimulatorDocument[] = c.case_data?.documents ?? [];
  const verifs: SimulatorVerification[] = c.case_data?.verifications ?? [];
  // eslint-disable-next-line react-hooks/exhaustive-deps -- reshuffle solo al cambiar de caso, no en cada render
  const options: string[] = useMemo(() => shuffleArray(c.case_data?.options ?? []), [c.id]);
  const isCorrect = chosenDecision === c.correct_decision;

  const overallRisk = verifs.some((v) => v.status === 'critico' || v.status === 'alto') ? 'Alto'
    : verifs.some((v) => v.status === 'alerta' || v.status === 'medio') ? 'Medio' : 'Bajo';

  return (
    <div className="space-y-4 animate-fade-in" onContextMenu={(e) => e.preventDefault()}>
      {/* Expediente header card */}
      <div className="card overflow-hidden">
        <div className="h-1 bg-gradient-to-r from-dga-blue via-dga-blue-light to-blue-400" />
        <div className="p-4 flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-dga-blue-muted dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
              <FolderOpen className="w-5 h-5 text-dga-blue dark:text-blue-400" />
            </div>
            <div>
              <div className="font-mono font-bold text-dga-blue dark:text-blue-400 text-lg">{c.declaration_number}</div>
              <div className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">{c.title}</div>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <span className="badge badge-yellow">En Verificación</span>
                <span className={`badge ${overallRisk === 'Alto' ? 'risk-alto' : overallRisk === 'Medio' ? 'risk-medio' : 'risk-bajo'}`}>
                  Riesgo {overallRisk}
                </span>
                <span className="badge badge-gray">{c.dispatch_type}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 no-print">
            <button onClick={() => window.print()} className="btn btn-ghost btn-sm gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Imprimir
            </button>
            <button onClick={() => setActiveTab('result')} className="btn btn-primary btn-sm gap-1.5">
              <Flag className="w-3.5 h-3.5" /> Registrar Resultado
            </button>
          </div>
        </div>

        {/* Quick info bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-0 border-t border-dga-border dark:border-dga-border-dark divide-x divide-dga-border dark:divide-dga-border-dark">
          {[
            { label: 'Importador', value: c.importer, icon: Building2 },
            { label: 'País Origen', value: c.departure_country, icon: Globe2 },
            { label: 'Valor Declarado', value: c.declared_value ? `${c.currency} ${c.declared_value.toLocaleString()}` : 'N/A', icon: Scale },
            { label: 'Fecha Llegada', value: c.arrival_date ?? 'N/A', icon: Calendar },
          ].map((f) => (
            <div key={f.label} className="px-4 py-3 flex items-center gap-2">
              <f.icon className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
              <div className="min-w-0">
                <div className="text-2xs text-slate-400 dark:text-slate-500 uppercase tracking-wide">{f.label}</div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">{f.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="card-section">
        <div className="tabs">
          {TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button key={t.key} onClick={() => setActiveTab(t.key)}
                className={activeTab === t.key ? 'tab-active' : 'tab'}>
                <Icon className="w-3.5 h-3.5 mr-1.5 inline-block" />
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="p-5 animate-fade-in" key={activeTab}>
          {activeTab === 'general' && <TabGeneral c={c} />}
          {activeTab === 'documents' && <TabDeclaracion c={c} />}
          {activeTab === 'certificates' && <TabDocuments docs={docs} />}
          {activeTab === 'verifications' && <TabVerifications verifs={verifs} />}
          {activeTab === 'history' && <TabHistory history={c.case_data?.history} />}
          {activeTab === 'observations' && (
            <TabObservations observations={observations} setObservations={setObservations} onContinue={() => setActiveTab('result')} />
          )}
          {activeTab === 'result' && (
            <TabResult
              c={c} options={options} chosenDecision={chosenDecision}
              setChosenDecision={setChosenDecision}
              wrongPick={wrongPick} setWrongPick={setWrongPick}
              showResult={showResult}
              onSubmit={onSubmitDecision} isCorrect={isCorrect}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Tab: Datos Generales ──────────────────────────────────────────────── */
function TabGeneral({ c }: { c: SimulatorCase }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div>
        <h3 className="section-title pb-2 border-b border-dga-border dark:border-dga-border-dark mb-0">
          Información de la Declaración
        </h3>
        <div>
          {[
            { label: 'Número de Declaración', value: c.declaration_number },
            { label: 'Número de Caso', value: c.case_number },
            { label: 'Tipo de Despacho', value: c.dispatch_type },
            { label: 'Estado', value: 'En Verificación' },
            { label: 'Fecha de Llegada', value: c.arrival_date ?? 'N/A' },
            { label: 'Moneda', value: c.currency },
          ].map((f) => (
            <div key={f.label} className="field-row">
              <div className="field-label">{f.label}</div>
              <div className="field-value">{f.value}</div>
            </div>
          ))}
        </div>
      </div>
      <div>
        <h3 className="section-title pb-2 border-b border-dga-border dark:border-dga-border-dark mb-0">
          Partes Involucradas
        </h3>
        <div>
          {[
            { label: 'Importador', value: c.importer },
            { label: 'Exportador', value: c.exporter },
            { label: 'Agente Aduanal', value: c.agent },
            { label: 'País de Origen', value: c.departure_country },
            { label: 'Valor Declarado', value: c.declared_value ? `${c.currency} ${c.declared_value.toLocaleString('es-DO')}` : 'N/A' },
            { label: 'Descripción de Carga', value: c.cargo_description ?? 'N/A' },
          ].map((f) => (
            <div key={f.label} className="field-row">
              <div className="field-label">{f.label}</div>
              <div className="field-value">{f.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ─── Tab: Declaración DUA ──────────────────────────────────────────────── */
function TabDeclaracion({ c }: { c: SimulatorCase }) {
  const items = [
    { item: '001', description: c.cargo_description ?? 'Mercancía General', partida: '8471.30', qty: '120 UND', unitValue: 'USD 375.00', total: `USD ${(c.declared_value ?? 0).toLocaleString()}`, origin: c.departure_country },
  ];
  return (
    <div className="space-y-5">
      <div className="alert alert-info">
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <div>
          <strong>Declaración Única de Aduana (DUA)</strong> — Número: <span className="font-mono font-bold">{c.declaration_number}</span>
        </div>
      </div>
      <div>
        <h4 className="section-title mb-3">Ítems Declarados</h4>
        <table className="tbl">
          <thead>
            <tr className="tbl-head">
              <th className="tbl-th">Ítem</th>
              <th className="tbl-th">Descripción</th>
              <th className="tbl-th">Partida</th>
              <th className="tbl-th hidden md:table-cell">Cantidad</th>
              <th className="tbl-th hidden lg:table-cell">Valor Unit.</th>
              <th className="tbl-th">Total</th>
              <th className="tbl-th hidden sm:table-cell">Origen</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it) => (
              <tr key={it.item} className="tbl-row">
                <td className="tbl-td font-mono text-xs">{it.item}</td>
                <td className="tbl-td max-w-xs">
                  <div className="truncate">{it.description}</div>
                </td>
                <td className="tbl-td font-mono text-xs text-dga-blue dark:text-blue-400">{it.partida}</td>
                <td className="tbl-td hidden md:table-cell text-xs">{it.qty}</td>
                <td className="tbl-td hidden lg:table-cell text-xs">{it.unitValue}</td>
                <td className="tbl-td font-semibold text-xs">{it.total}</td>
                <td className="tbl-td hidden sm:table-cell text-xs">{it.origin}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Tab: Documentos ───────────────────────────────────────────────────── */
function TabDocuments({ docs }: { docs: SimulatorDocument[] }) {
  return (
    <div className="space-y-4">
      <h4 className="section-title">Documentos Presentados</h4>
      <table className="tbl">
        <thead>
          <tr className="tbl-head">
            <th className="tbl-th">Documento</th>
            <th className="tbl-th">Estado</th>
            <th className="tbl-th hidden md:table-cell">Observación</th>
            <th className="tbl-th text-right">Acción</th>
          </tr>
        </thead>
        <tbody>
          {docs.map((doc, i) => (
            <tr key={i} className="tbl-row">
              <td className="tbl-td">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-slate-400 flex-shrink-0" />
                  <span className="font-medium text-slate-700 dark:text-slate-200">{doc.name}</span>
                </div>
              </td>
              <td className="tbl-td">
                <span className={`badge ${doc.status === 'presentado' ? 'badge-green' : 'badge-red'}`}>
                  {doc.status === 'presentado' ? 'Presentado' : 'No presentado'}
                </span>
              </td>
              <td className="tbl-td hidden md:table-cell">
                {doc.discrepancy ? (
                  <div className="flex items-center gap-1.5 text-xs text-amber-700 dark:text-amber-400">
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    {doc.note ?? `Declarado: ${doc.declared?.toLocaleString()} | Real: ${doc.actual?.toLocaleString()}`}
                  </div>
                ) : (
                  <span className="text-xs text-slate-400">—</span>
                )}
              </td>
              <td className="tbl-td text-right">
                <button className="btn btn-ghost btn-xs gap-1">
                  <Eye className="w-3 h-3" /> Ver
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Tab: Verificaciones ───────────────────────────────────────────────── */
const verifIcons: Record<string, React.ElementType> = {
  'Verificación de Declaración': ClipboardCheck,
  'Verificación Documental': FileText,
  'Verificación de Valor': Scale,
  'Comparación de Carga': Package,
  'Resultado de Riesgo': ShieldAlert,
};

function TabVerifications({ verifs }: { verifs: SimulatorVerification[] }) {
  const cls = (s: string) => s === 'conforme' ? 'verif-ok' : (s === 'alto' || s === 'critico') ? 'verif-critical' : 'verif-alert';
  const badgeCls = (s: string) => s === 'conforme' ? 'badge-green' : (s === 'alto' || s === 'critico') ? 'badge-red' : 'badge-yellow';
  const label = (s: string) => ({ conforme: 'Conforme', alerta: 'Alerta', critico: 'Crítico', alto: 'Riesgo Alto', medio: 'Riesgo Medio' }[s] ?? s);
  const IconComp = (v: SimulatorVerification) => {
    const Icon = verifIcons[v.type] ?? Shield;
    const color = v.status === 'conforme' ? 'text-emerald-600 dark:text-emerald-400'
      : (v.status === 'alto' || v.status === 'critico') ? 'text-red-600 dark:text-red-400'
      : 'text-amber-600 dark:text-amber-400';
    return <Icon className={`w-5 h-5 ${color}`} />;
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <h4 className="section-title">Módulos de Verificación</h4>
        <span className="text-xs text-slate-500 dark:text-slate-400">{verifs.filter((v) => v.status === 'conforme').length}/{verifs.length} conformes</span>
      </div>
      {verifs.map((v, i) => (
        <div key={i} className={cls(v.status)}>
          <div className="flex-shrink-0 mt-0.5">{IconComp(v)}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{v.type}</span>
              <span className={`badge ${badgeCls(v.status)}`}>{label(v.status)}</span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{v.detail}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Tab: Historial ────────────────────────────────────────────────────── */
function TabHistory({ history }: { history?: SimulatorHistoryEvent[] }) {
  const events: SimulatorHistoryEvent[] = history ?? [
    { date: '—', action: 'Sin historial disponible para este caso.', user: 'Sistema', type: 'info' },
  ];
  const typeColor: Record<string, string> = { info: 'bg-blue-400', warning: 'bg-amber-400', error: 'bg-red-400' };

  return (
    <div className="space-y-0">
      <h4 className="section-title mb-4">Historial de Acciones</h4>
      {events.map((ev, i) => (
        <div key={i} className="timeline-item">
          {i < events.length - 1 && <div className="timeline-line" />}
          <div className={`timeline-dot ${typeColor[ev.type] ?? 'bg-slate-400'}`} />
          <div className="flex-1 pb-4">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <span className="text-sm text-slate-700 dark:text-slate-200">{ev.action}</span>
              <span className="text-2xs text-slate-400 dark:text-slate-500 font-mono flex-shrink-0">{ev.date}</span>
            </div>
            <div className="text-2xs text-slate-400 dark:text-slate-500 mt-0.5">{ev.user}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ─── Tab: Observaciones ────────────────────────────────────────────────── */
function TabObservations({
  observations, setObservations, onContinue,
}: { observations: string; setObservations: (v: string) => void; onContinue: () => void }) {
  return (
    <div className="max-w-2xl space-y-4">
      <h4 className="section-title mb-1">Observaciones del Inspector</h4>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Registre sus observaciones técnicas sobre las verificaciones realizadas en este expediente.
      </p>
      <div className="form-group">
        <label className="form-label">Observaciones técnicas</label>
        <textarea
          className="form-input h-36 resize-none"
          placeholder="Detalle las inconsistencias detectadas, justificación de la decisión a tomar..."
          value={observations}
          onChange={(e) => setObservations(e.target.value)}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Inspector responsable</label>
        <input className="form-input" placeholder="Nombre del inspector" defaultValue="Inspector en Entrenamiento" />
      </div>
      <button onClick={onContinue} className="btn btn-primary gap-2">
        Continuar al Resultado Final <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}

/* ─── Tab: Resultado ────────────────────────────────────────────────────── */
function TabResult({
  c, options, setChosenDecision, wrongPick, setWrongPick, showResult, onSubmit, isCorrect,
}: {
  c: SimulatorCase; options: string[];
  chosenDecision: string | null; setChosenDecision: (v: string) => void;
  wrongPick: string | null; setWrongPick: (v: string | null) => void;
  showResult: boolean; onSubmit: () => void; isCorrect: boolean;
}) {
  const pick = (opt: string) => {
    if (opt === c.correct_decision) {
      setWrongPick(null);
      setChosenDecision(opt);
      onSubmit();
    } else {
      setWrongPick(opt);
    }
  };

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <h4 className="section-title mb-1">Resultado Final del Expediente</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Basándose en las verificaciones realizadas, seleccione la acción correcta.
        </p>
      </div>

      {/* Situation summary */}
      <div className="alert alert-warn select-none" onCopy={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
        <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
        <div>
          <div className="font-semibold mb-0.5">Situación detectada</div>
          <div>{c.description}</div>
        </div>
      </div>

      {/* Options */}
      {!showResult && (
        <div className="space-y-2" onCopy={(e) => e.preventDefault()}>
          <label className="form-label">Seleccione la acción correcta — no podrá avanzar hasta acertar:</label>
          {options.map((opt) => {
            const isWrong = wrongPick === opt;
            return (
              <label
                key={opt}
                className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all duration-150 select-none ${
                  isWrong
                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20'
                    : 'border-dga-border dark:border-dga-border-dark hover:border-slate-300 dark:hover:border-slate-600'
                }`}
                onClick={() => pick(opt)}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                  isWrong ? 'border-red-500' : 'border-slate-300 dark:border-slate-600'
                }`}>
                  {isWrong && <XCircle className="w-4 h-4 text-red-500 -m-1" />}
                </div>
                <span className="text-sm text-slate-700 dark:text-slate-200">{opt}</span>
              </label>
            );
          })}
          {wrongPick && (
            <div className="flex items-start gap-2 text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700/30 rounded-lg px-3 py-2">
              <XCircle className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
              <span>
                Decisión incorrecta. Revise las verificaciones y seleccione otra opción.
                {c.explanation && <><br /><span className="italic">{c.explanation}</span></>}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Result feedback */}
      {showResult && (
        <div className={`rounded-lg border-2 p-5 animate-slide-up ${isCorrect ? 'border-emerald-300 dark:border-emerald-700 bg-emerald-50 dark:bg-emerald-900/15' : 'border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/15'}`}>
          <div className="flex items-start gap-3">
            {isCorrect
              ? <CheckCircle className="w-6 h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
              : <XCircle className="w-6 h-6 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
            }
            <div>
              <div className={`text-base font-bold mb-2 ${isCorrect ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
                {isCorrect ? 'Decisión Correcta' : 'Decisión Incorrecta'}
              </div>
              {!isCorrect && (
                <div className="text-sm mb-3 text-red-700 dark:text-red-300">
                  La respuesta correcta era: <strong>{c.correct_decision}</strong>
                </div>
              )}
              <div className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <strong>Fundamento legal:</strong> {c.explanation}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
