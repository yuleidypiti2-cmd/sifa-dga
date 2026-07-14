import React, { useEffect, useState } from 'react';
import { FolderOpen, Search, Eye, ArrowLeft, FileText, AlertTriangle, Package, Scale, MessageSquare, Layers, Globe2, Shield } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Breadcrumb, Pagination, SkeletonRow } from '../components/Layout';
import type { SimulatorCase } from '../types';

const diffLabel: Record<string, string> = { beginner: 'Básico', intermediate: 'Intermedio', advanced: 'Avanzado' };
const diffCls: Record<string, string> = { beginner: 'badge-green', intermediate: 'badge-yellow', advanced: 'badge-red' };

const areaIcon: Record<string, React.ElementType> = {
  'Aforo': Package, 'Aforo Técnico': Scale, 'Servicio al Contribuyente': MessageSquare,
  'Despacho': Layers, 'Exportación': Globe2, 'Zonas Francas': Shield,
};

/* Demo expedientes aligned with the 6 DGA areas and Tabla 3 simulations */
const DEMO_CASES: SimulatorCase[] = [
  { id: 'exp-1', case_number: 'EXP-AF-2026-001', declaration_number: '2026-000154', title: 'Discrepancia de unidades — Electrodomésticos', description: 'BL declara 500 unidades, factura y packing list consignan 480. Diferencia de 20 uds sin justificación documental.', importer: 'Distribuidora Nacional S.R.L.', exporter: 'Guangzhou Electronics Co. Ltd.', agent: 'Despachos del Caribe & Asoc.', departure_country: 'China', arrival_date: '2026-06-01', dispatch_type: 'Importación Definitiva', cargo_description: 'Electrodomésticos (neveras, lavadoras) — Partida 8418.10 / 8450.11', declared_value: 45000, currency: 'USD', difficulty: 'beginner', is_active: true, created_at: '2026-06-01', correct_decision: 'Retener para verificación física', explanation: 'Según el Art. 87 del Decreto 1600-00, toda discrepancia entre el BL y la factura es causal de retención obligatoria para verificación física.', case_data: { documents: [{ name: 'Bill of Lading COSCO-2026-7841', status: 'presentado', discrepancy: true, declared: 500, actual: 480, note: 'BL indica 500 uds; factura indica 480 uds — diferencia de 20 unidades.' }, { name: 'Factura Comercial #GZ-2026-4418', status: 'presentado' }, { name: 'Packing List', status: 'presentado', discrepancy: true, note: 'Consistente con factura (480 uds), contradice el BL.' }, { name: 'DUA Declaración Única Aduanera', status: 'presentado' }, { name: 'Certificado de Origen (Formulario A)', status: 'presentado' }], verifications: [{ type: 'Verificación Documental', status: 'alerta', detail: 'Discrepancia crítica: BL 500 vs Factura 480. Diferencia de 20 uds sin enmienda.' }, { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor USD 45,000 consistente con precio unitario de referencia.' }, { type: 'Resultado de Riesgo', status: 'alto', detail: 'Canal ROJO por discrepancia documental. Verificación física obligatoria.' }], options: ['Liberar sin verificación adicional', 'Retener para verificación física', 'Solicitar nueva factura al importador', 'Aplicar multa inmediata'], history: [{ date: '2026-06-01 08:15', action: 'Expediente registrado al arribo del buque MV Pacific Star', user: 'Sistema DGA', type: 'info' }, { date: '2026-06-01 10:45', action: 'Discrepancia detectada entre BL y factura/packing list', user: 'Inspector de Aforo', type: 'warning' }, { date: '2026-06-01 11:10', action: 'Expediente marcado Canal Rojo. Pendiente decisión.', user: 'Inspector de Aforo', type: 'warning' }] }, area: 'Aforo' } as SimulatorCase & { area: string },

  { id: 'exp-2', case_number: 'EXP-AT-2026-001', declaration_number: '2026-000289', title: 'Subfacturación — Repuestos Automotrices', description: 'Valor declarado USD 12,400 es 31.9% inferior al precio de referencia (USD 18,200). Supera el umbral del 15%.', importer: 'Comercial Herrera & Asoc. S.R.L.', exporter: 'Auto Parts International LLC', agent: 'Agencia Montero e Hijos', departure_country: 'Estados Unidos', arrival_date: '2026-06-05', dispatch_type: 'Importación Definitiva', cargo_description: 'Repuestos automotrices (filtros, frenos, alternadores) — Partida 8708.30', declared_value: 12400, currency: 'USD', difficulty: 'intermediate', is_active: true, created_at: '2026-06-05', correct_decision: 'Ajuste de valor en aduana', explanation: 'Conforme al Art. 15 del Acuerdo OMC de Valoración, con diferencia del 31.9% y sin justificación documental confiable, se procede al ajuste del valor en aduana y reliquidación de ITBIS + arancel sobre USD 18,200.', case_data: { documents: [{ name: 'Factura Comercial #API-2026-0089', status: 'presentado', discrepancy: true, declared: 12400, actual: 18200, note: 'Precio declarado USD 12,400 vs precio referencia USD 18,200 (diferencia 31.9%).' }, { name: 'BL #MAEU-2026-3310', status: 'presentado' }, { name: 'Packing List', status: 'presentado' }, { name: 'Cotización del proveedor', status: 'presentado', discrepancy: true, note: 'Cotización no corresponde al catálogo oficial del fabricante.' }], verifications: [{ type: 'Verificación de Valor', status: 'critico', detail: 'Valor declarado 31.9% inferior al precio de referencia. Supera umbral 15% de alerta.' }, { type: 'Verificación Documental', status: 'alerta', detail: 'Cotización del proveedor no verificable en catálogo oficial.' }, { type: 'Resultado de Riesgo', status: 'critico', detail: 'Canal ROJO. Importador tiene 2 alertas previas de valoración en 12 meses.' }], options: ['Aprobar el valor declarado', 'Ajuste de valor en aduana', 'Rechazar la importación', 'Solicitar caución bancaria por la diferencia'], history: [{ date: '2026-06-05 09:45', action: 'Sistema detecta diferencia de valor >15% vs precio de referencia', user: 'Sistema de Gestión de Riesgo', type: 'warning' }, { date: '2026-06-05 10:15', action: 'Derivado a Aforo Técnico para análisis de valoración', user: 'Coordinador de Aforo', type: 'info' }, { date: '2026-06-05 11:45', action: 'Historial: 2 alertas previas de valoración. Caso escalado.', user: 'Aforador Técnico', type: 'error' }] }, area: 'Aforo Técnico' } as SimulatorCase & { area: string },

  { id: 'exp-3', case_number: 'EXP-SC-2026-001', declaration_number: '2026-000412', title: 'Caso de atención a agente aduanal conflictivo', description: 'Agente aduanal exige despacho inmediato de carga de textiles sin completar documentación requerida.', importer: 'Textiles del Caribe SRL', exporter: 'Vietnam Textile Corp.', agent: 'Lic. Ramon Sosa y Asoc.', departure_country: 'Vietnam', arrival_date: '2026-06-08', dispatch_type: 'Importación Definitiva', cargo_description: 'Textiles variados (telas, ropa confeccionada) — Cap. 50-63 SA', declared_value: 28000, currency: 'USD', difficulty: 'beginner', is_active: true, created_at: '2026-06-08', correct_decision: 'Solicitar documentación faltante y escalar si hay presión indebida', explanation: 'El Código de Ética DGA prohíbe el despacho de mercancías sin documentación completa. Ante presión indebida del agente, el servidor debe documentar el hecho y reportarlo a su supervisor inmediato.', case_data: { documents: [{ name: 'Factura Comercial #VTC-2026-1122', status: 'presentado' }, { name: 'BL #EVERGREEN-2026-8845', status: 'presentado' }, { name: 'Certificado de Origen ASEAN', status: 'pendiente', discrepancy: false, note: 'No presentado. Requerido para aplicar tasa preferencial DR-CAFTA.' }, { name: 'Permiso de importación textiles (MICM)', status: 'pendiente', discrepancy: false, note: 'No presentado. Obligatorio para textiles extrazona.' }], verifications: [{ type: 'Verificación Documental', status: 'alerta', detail: 'Faltan: Certificado de Origen y Permiso MICM. Sin estos documentos no procede el despacho.' }, { type: 'Verificación Ética', status: 'alerta', detail: 'Agente ejerce presión para despacho inmediato argumentando pérdidas económicas.' }], options: ['Despachar sin documentación completa', 'Solicitar documentación faltante y escalar', 'Aplicar multa al importador', 'Ignorar la solicitud del agente'], history: [{ date: '2026-06-08 14:00', action: 'Agente se presenta en ventanilla solicitando despacho urgente', user: 'Recepción', type: 'info' }, { date: '2026-06-08 14:15', action: 'Inspector detecta documentos faltantes. Agente reacciona con presión.', user: 'Inspector Servicio', type: 'warning' }, { date: '2026-06-08 14:30', action: 'Situación escalada al supervisor de Servicio al Contribuyente', user: 'Inspector Servicio', type: 'warning' }] }, area: 'Servicio al Contribuyente' } as SimulatorCase & { area: string },

  { id: 'exp-4', case_number: 'EXP-DSP-2026-001', declaration_number: '2026-000533', title: 'Checklist de aprobación completa de despacho', description: 'Carga de alimentos importados para verificación de cumplimiento de todos los requisitos antes del despacho.', importer: 'Alimentos Premium S.A.', exporter: 'Fresh Foods Colombia S.A.S.', agent: 'Agencia Express Aduanal', departure_country: 'Colombia', arrival_date: '2026-06-12', dispatch_type: 'Importación Definitiva', cargo_description: 'Alimentos procesados (enlatados, condimentos) — Cap. 16-21 SA', declared_value: 62000, currency: 'USD', difficulty: 'intermediate', is_active: true, created_at: '2026-06-12', correct_decision: 'Aprobar el despacho con firma de checklist completo', explanation: 'Todos los documentos están completos, el valor está dentro del rango de referencia y los permisos sanitarios están vigentes. El despacho procede previo registro del Acta de Despacho en el sistema.', case_data: { documents: [{ name: 'DUA #533 — Importación Definitiva', status: 'presentado' }, { name: 'Factura Comercial #FFC-2026-3309', status: 'presentado' }, { name: 'BL #HAPAG-2026-5531', status: 'presentado' }, { name: 'Permiso Sanitario MISPAS-2026-0887', status: 'presentado' }, { name: 'Análisis de Laboratorio (INDOCAL)', status: 'presentado' }, { name: 'Certificado Fitosanitario (DOGR)', status: 'presentado' }], verifications: [{ type: 'Verificación Documental', status: 'conforme', detail: 'Todos los documentos presentados y verificados. Sin discrepancias.' }, { type: 'Verificación de Valor', status: 'conforme', detail: 'Valor USD 62,000 dentro del rango de referencia del sistema.' }, { type: 'Verificación Sanitaria', status: 'conforme', detail: 'Permisos MISPAS vigentes. Análisis de laboratorio aprobado.' }, { type: 'Resultado Final', status: 'conforme', detail: 'Canal VERDE. Procede despacho con firma de Acta.' }], options: ['Retener para inspección adicional', 'Aprobar despacho con firma de checklist', 'Derivar a Aforo Técnico', 'Solicitar re-análisis de laboratorio'], history: [{ date: '2026-06-12 09:00', action: 'DUA ingresada. Sistema asigna Canal Verde automáticamente.', user: 'Sistema SIGA', type: 'info' }, { date: '2026-06-12 10:30', action: 'Revisión documental completada. Todos los permisos verificados.', user: 'Inspector de Despacho', type: 'info' }, { date: '2026-06-12 11:00', action: 'Solicitud de despacho elevada para firma del Acta.', user: 'Inspector de Despacho', type: 'info' }] }, area: 'Despacho' } as SimulatorCase & { area: string },

  { id: 'exp-5', case_number: 'EXP-EXP-2026-001', declaration_number: '2026-EX-000178', title: 'Detección de discrepancia de valor en exportación', description: 'Exportación de cacao con valor declarado USD 8,500 por tonelada vs precio internacional de USD 10,200/ton. Posible subfacturación de exportación.', importer: 'N/A — Exportación Definitiva', exporter: 'Cacao Orgánico del Cibao S.A.', agent: 'Exportaciones del Atlántico', departure_country: 'República Dominicana', arrival_date: '2026-06-15', dispatch_type: 'Exportación Definitiva', cargo_description: 'Cacao en grano fermentado y seco — Partida 1801.00', declared_value: 8500, currency: 'USD', difficulty: 'advanced', is_active: true, created_at: '2026-06-15', correct_decision: 'Retener y solicitar documentación de soporte de valor de exportación', explanation: 'La subfacturación de exportaciones puede indicar evasión de divisas o fraude fiscal. El inspector debe retener, documentar y escalar al área de Fiscalización conforme al protocolo de exportación.', case_data: { documents: [{ name: 'DAE — Declaración Aduanera de Exportación', status: 'presentado' }, { name: 'Factura de Exportación #COC-2026-445', status: 'presentado', discrepancy: true, declared: 8500, actual: 10200, note: 'Precio declarado USD 8,500/ton vs precio ICCO (mercado) USD 10,200/ton.' }, { name: 'Certificado de Calidad CONACADO', status: 'presentado' }, { name: 'Contrato de compraventa internacional', status: 'presentado', discrepancy: true, note: 'Contrato no especifica Incoterm. Precio CIF o FOB no diferenciado.' }], verifications: [{ type: 'Verificación de Valor Exportación', status: 'critico', detail: 'Precio declarado 16.7% inferior al precio internacional ICCO. Posible subfacturación.' }, { type: 'Verificación Documental', status: 'alerta', detail: 'Contrato sin Incoterm especificado. No es posible determinar si el valor es FOB o CIF.' }, { type: 'Resultado de Riesgo', status: 'alto', detail: 'Retención recomendada. Escalar a Fiscalización para investigación.' }], options: ['Autorizar la exportación sin ajuste', 'Retener y solicitar documentación de soporte', 'Confiscar la mercancía', 'Aplicar multa inmediata'], history: [{ date: '2026-06-15 07:30', action: 'DAE presentada para exportación. Sistema compara precio vs referencia ICCO.', user: 'Sistema SIGA', type: 'info' }, { date: '2026-06-15 08:00', action: 'Alerta de discrepancia de valor generada automáticamente.', user: 'Sistema de Riesgo', type: 'warning' }, { date: '2026-06-15 09:00', action: 'Inspector de Exportación inicia revisión documental.', user: 'Inspector Exportación', type: 'info' }] }, area: 'Exportación' } as SimulatorCase & { area: string },

  { id: 'exp-6', case_number: 'EXP-ZF-2026-001', declaration_number: '2026-ZF-000067', title: 'Flujo completo zona franca con verificación de sello', description: 'Verificación de salida de mercancía de zona franca industrial hacia terceros países. Sello de la empresa no coincide con registro DGA.', importer: 'Industrial Manufacturing ZF Ltd.', exporter: 'Industrial Manufacturing ZF Ltd.', agent: 'Zona Franca Las Américas', departure_country: 'República Dominicana', arrival_date: '2026-06-18', dispatch_type: 'Salida Zona Franca', cargo_description: 'Prendas de vestir confeccionadas — Cap. 61-62 SA', declared_value: 125000, currency: 'USD', difficulty: 'advanced', is_active: true, created_at: '2026-06-18', correct_decision: 'Retener y verificar integridad del sello con PROZONAS', explanation: 'Conforme al reglamento de zonas francas (Ley 8-90), el sello oficial de la empresa ZF debe coincidir con el registrado en el sistema DGA/PROZONAS. Una discrepancia de sello invalida el beneficio de exención arancelaria y puede indicar triangulación ilegal.', case_data: { documents: [{ name: 'DUA-ZF Salida #ZF-2026-067', status: 'presentado' }, { name: 'Factura de Exportación ZF #IM-2026-1180', status: 'presentado' }, { name: 'Certificado de Origen Zona Franca', status: 'presentado', discrepancy: true, note: 'Sello físico de la empresa en el certificado no coincide con el registrado en sistema PROZONAS.' }, { name: 'Packing List Detallado', status: 'presentado' }, { name: 'Manifiesto de Carga', status: 'presentado' }], verifications: [{ type: 'Verificación de Sello ZF', status: 'critico', detail: 'DISCREPANCIA CRÍTICA: Sello físico no coincide con registro en PROZONAS. Posible falsificación o uso de empresa diferente.' }, { type: 'Verificación Documental', status: 'alerta', detail: 'Certificado de Origen con datos inconsistentes con el registro de producción de la empresa.' }, { type: 'Resultado de Riesgo', status: 'critico', detail: 'Retención inmediata. Notificar a PROZONAS y Fiscalización de Zonas Francas.' }], options: ['Autorizar la salida sin verificación adicional', 'Retener y verificar integridad del sello con PROZONAS', 'Confiscar la mercancía inmediatamente', 'Solicitar nueva documentación'], history: [{ date: '2026-06-18 14:00', action: 'Solicitud de salida ZF presentada en la Aduana Caucedo.', user: 'Agente ZF', type: 'info' }, { date: '2026-06-18 14:30', action: 'Inspector detecta discrepancia en sello de la empresa.', user: 'Inspector ZF', type: 'warning' }, { date: '2026-06-18 14:45', action: 'Consulta a PROZONAS confirma discrepancia de registro.', user: 'Inspector ZF', type: 'error' }] }, area: 'Zonas Francas' } as SimulatorCase & { area: string },
];

export default function Expedientes() {
  const { isDemo } = useAuth();
  const [cases, setCases] = useState<SimulatorCase[]>([]);
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [selected, setSelected] = useState<(SimulatorCase & { area?: string }) | null>(null);
  const [loading, setLoading] = useState(!isDemo);
  const [page, setPage] = useState(1);
  const perPage = 8;

  useEffect(() => {
    if (isDemo) {
      setCases(DEMO_CASES as SimulatorCase[]);
      return;
    }
    supabase.from('simulator_cases').select('*').eq('is_active', true).then(({ data }) => {
      setCases(data && data.length > 0 ? (data as SimulatorCase[]) : (DEMO_CASES as SimulatorCase[]));
      setLoading(false);
    });
  }, [isDemo]);

  const filtered = cases.filter((c) => {
    const q = search.toLowerCase();
    const matchSearch = !search || c.declaration_number.toLowerCase().includes(q) ||
      c.importer.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
    const matchDiff = !difficulty || c.difficulty === difficulty;
    const matchArea = !areaFilter || (c as SimulatorCase & { area?: string }).area === areaFilter;
    return matchSearch && matchDiff && matchArea;
  });

  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={
            selected
              ? [{ label: 'Expedientes', onClick: () => setSelected(null) }, { label: selected.declaration_number }]
              : [{ label: 'Expedientes de Práctica' }]
          } />
          <h1 className="page-title mt-1">
            {selected ? `Expediente ${selected.declaration_number}` : 'Expedientes de Práctica'}
          </h1>
        </div>
        {selected && (
          <button onClick={() => setSelected(null)} className="btn btn-secondary btn-sm gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Volver
          </button>
        )}
      </div>

      <div className="p-5">
        {selected ? (
          <div className="space-y-4 animate-slide-up max-w-4xl">
            {/* Header card */}
            <div className="card overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-dga-blue to-dga-blue-light" />
              <div className="p-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center flex-shrink-0">
                    <FolderOpen className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  </div>
                  <div className="flex-1">
                    <div className="font-mono font-bold text-dga-blue dark:text-blue-400 text-lg">{selected.declaration_number}</div>
                    <div className="text-sm text-slate-600 dark:text-slate-300">{selected.title}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`badge ${diffCls[selected.difficulty]}`}>{diffLabel[selected.difficulty]}</span>
                      <span className="badge badge-yellow">Práctica</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="card p-5">
                <h3 className="section-title pb-2 border-b border-dga-border dark:border-dga-border-dark mb-0">Datos de la Declaración</h3>
                {[
                  { label: 'No. Declaración', value: selected.declaration_number },
                  { label: 'Caso de Práctica', value: selected.case_number },
                  { label: 'Tipo de Despacho', value: selected.dispatch_type },
                  { label: 'Fecha de Llegada', value: selected.arrival_date ?? 'N/A' },
                  { label: 'Valor Declarado', value: selected.declared_value ? `${selected.currency} ${selected.declared_value.toLocaleString()}` : 'N/A' },
                ].map((f) => (
                  <div key={f.label} className="field-row">
                    <div className="field-label">{f.label}</div>
                    <div className="field-value">{f.value}</div>
                  </div>
                ))}
              </div>
              <div className="card p-5">
                <h3 className="section-title pb-2 border-b border-dga-border dark:border-dga-border-dark mb-0">Partes</h3>
                {[
                  { label: 'Importador', value: selected.importer },
                  { label: 'Exportador', value: selected.exporter },
                  { label: 'Agente', value: selected.agent },
                  { label: 'País Origen', value: selected.departure_country },
                  { label: 'Descripción', value: selected.cargo_description ?? 'N/A' },
                ].map((f) => (
                  <div key={f.label} className="field-row">
                    <div className="field-label">{f.label}</div>
                    <div className="field-value">{f.value}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Documents */}
            <div className="card-section">
              <div className="card-header"><span className="section-title">Documentos del Expediente</span></div>
              <table className="tbl">
                <thead>
                  <tr className="tbl-head">
                    <th className="tbl-th">Documento</th>
                    <th className="tbl-th">Estado</th>
                    <th className="tbl-th hidden md:table-cell">Observación</th>
                  </tr>
                </thead>
                <tbody>
                  {(selected.case_data?.documents ?? []).map((doc, i) => (
                    <tr key={i} className="tbl-row">
                      <td className="tbl-td">
                        <div className="flex items-center gap-2">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-medium text-slate-700 dark:text-slate-200">{doc.name}</span>
                        </div>
                      </td>
                      <td className="tbl-td">
                        <span className={`badge ${doc.status === 'presentado' ? 'badge-green' : 'badge-red'}`}>
                          {doc.status === 'presentado' ? 'Presentado' : 'Pendiente'}
                        </span>
                      </td>
                      <td className="tbl-td hidden md:table-cell">
                        {doc.discrepancy ? (
                          <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> Discrepancia detectada
                          </span>
                        ) : <span className="text-2xs text-slate-400">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Area summary cards */}
            <div className="grid grid-cols-3 lg:grid-cols-6 gap-2 mb-1">
              {['Aforo','Aforo Técnico','Servicio al Contribuyente','Despacho','Exportación','Zonas Francas'].map((area) => {
                const Icon = areaIcon[area] ?? FolderOpen;
                const count = cases.filter((c) => (c as SimulatorCase & { area?: string }).area === area).length;
                return (
                  <button key={area} onClick={() => { setAreaFilter(areaFilter === area ? '' : area); setPage(1); }}
                    className={`card p-3 text-center hover:border-dga-blue dark:hover:border-blue-500 transition-colors border-2 ${areaFilter === area ? 'border-dga-blue bg-dga-blue-muted dark:bg-blue-900/20' : 'border-transparent'}`}>
                    <Icon className={`w-4 h-4 mx-auto mb-1 ${areaFilter === area ? 'text-dga-blue dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'}`} />
                    <div className="text-2xs font-medium text-slate-600 dark:text-slate-300 leading-tight truncate">{area}</div>
                    <div className="text-xs font-bold text-dga-blue dark:text-blue-400 mt-0.5">{count}</div>
                  </button>
                );
              })}
            </div>

            <div className="card p-3 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2 flex-1 min-w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <input className="flex-1 text-sm bg-transparent outline-none placeholder-slate-400 text-slate-700 dark:text-slate-200"
                  placeholder="Buscar por declaración, importador..."
                  value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
              </div>
              <select className="form-select max-w-40 text-sm" value={difficulty} onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}>
                <option value="">Todos los niveles</option>
                <option value="beginner">Básico</option>
                <option value="intermediate">Intermedio</option>
                <option value="advanced">Avanzado</option>
              </select>
            </div>

            <div className="card-section">
              <table className="tbl">
                <thead>
                  <tr className="tbl-head">
                    <th className="tbl-th">Expediente</th>
                    <th className="tbl-th hidden md:table-cell">Empresa / País</th>
                    <th className="tbl-th hidden lg:table-cell">Descripción</th>
                    <th className="tbl-th hidden sm:table-cell">Área</th>
                    <th className="tbl-th hidden sm:table-cell">Nivel</th>
                    <th className="tbl-th text-right">Ver</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    Array.from({ length: 4 }).map((_, i) => <SkeletonRow key={i} cols={6} />)
                  ) : paged.length === 0 ? (
                    <tr><td colSpan={6} className="tbl-td py-10 text-center text-slate-400">Sin resultados</td></tr>
                  ) : paged.map((c) => {
                    const cExt = c as SimulatorCase & { area?: string };
                    const AreaIcon = areaIcon[cExt.area ?? ''] ?? FolderOpen;
                    return (
                    <tr key={c.id} className="tbl-row cursor-pointer" onClick={() => setSelected(cExt)}>
                      <td className="tbl-td">
                        <div className="flex items-center gap-2">
                          <FolderOpen className="w-4 h-4 text-amber-500 flex-shrink-0" />
                          <div>
                            <div className="font-semibold text-dga-blue dark:text-blue-400 font-mono text-xs">{c.declaration_number}</div>
                            <div className="text-2xs text-slate-400 dark:text-slate-500">{c.case_number}</div>
                          </div>
                        </div>
                      </td>
                      <td className="tbl-td hidden md:table-cell">
                        <div className="text-sm font-medium text-slate-700 dark:text-slate-200 truncate max-w-36">{c.importer}</div>
                        <div className="text-2xs text-slate-400 dark:text-slate-500">{c.departure_country}</div>
                      </td>
                      <td className="tbl-td hidden lg:table-cell text-xs text-slate-500 dark:text-slate-400 max-w-44">
                        <div className="line-clamp-1">{c.cargo_description}</div>
                      </td>
                      <td className="tbl-td hidden sm:table-cell">
                        <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                          <AreaIcon className="w-3.5 h-3.5 text-slate-400" />
                          <span className="truncate max-w-24">{cExt.area ?? '—'}</span>
                        </div>
                      </td>
                      <td className="tbl-td hidden sm:table-cell">
                        <span className={`badge ${diffCls[c.difficulty]}`}>{diffLabel[c.difficulty]}</span>
                      </td>
                      <td className="tbl-td text-right">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelected(cExt); }}
                          className="btn btn-ghost btn-xs gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver
                        </button>
                      </td>
                    </tr>
                  )})}
                </tbody>
              </table>
              <Pagination page={page} total={filtered.length} perPage={perPage} onChange={setPage} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
