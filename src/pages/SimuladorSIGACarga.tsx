import React, { useState } from 'react';
import {
  ArrowLeft, ChevronRight, ChevronDown, Folder, FolderOpen, Search, X,
  Printer, Boxes, FileText, RotateCcw, CheckCircle, Info, Paperclip, Bell,
} from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { useToast } from '../components/Toast';
import { useAntiCopyKeys } from '../lib/useAntiCopyKeys';

/* ══════════════════════════════════════════════════════════════════════════
   SIMULADOR SIGA — CONSULTA DE ESTADO DE CARGA
   Réplica visual del sistema SIGA real (look clásico tipo ERP: fondo gris,
   barras navy, tablas navy/blanco) — intencionalmente distinto del estilo
   moderno del resto de SIFA para que el practicante reconozca la interfaz
   real. Todo el contenido es de solo lectura/simulado, con datos ficticios.
══════════════════════════════════════════════════════════════════════════ */

const NAVY = '#0b2d55';
const NAVY_DARK = '#071f3d';
const BORDER = '#9aa7b3';
const PANEL_BG = '#eef1f4';
const BODY_BG = '#d7dbe0';
const ROW_ALT = '#f4f6f7';

const GLOW = 'ring-2 ring-offset-1 ring-amber-400 shadow-[0_0_16px_4px_rgba(250,204,21,0.65)] animate-pulse';

/* ─── Datos ficticios del caso guiado ────────────────────────────────────── */
const CASE = {
  administracion: '10150 - ADMINISTRACIÓN PUERTO MULTIMODAL CAUCEDO',
  declaracion: '10150-ICI01-2606-58214',
  nombreImportador: 'Comercializadora Atlántico Norte S.R.L.',
  controlCarga: 'PMC2026-000445-7',
  docEmbarqueMadre: 'MAEU2026778812',
  docEmbarqueHijo: 'MAEU2026778812-01',
  tipoBL: 'Madre',
  fechaLlegada: '25/06/2026',
  puertoLlegada: 'DOCAU - Puerto Multimodal Caucedo',
  naviera: 'Blue Horizon Shipping Lines',
  buque: 'MV Caribbean Trader',
  viaje: 'BHZ-0142E',
};

/* ─── Árbol del "Menú del Explorador" ────────────────────────────────────── */
interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
  isTarget?: boolean;
}

const MENU_TREE: TreeNode[] = [
  {
    id: 'carga-importacion', label: 'Carga de Importación', children: [
      { id: 'manifiesto-internacional', label: 'Manifiesto Internacional' },
      { id: 'manifiesto-general', label: 'Manifiesto General de Carga' },
      { id: 'comparacion', label: 'COMPARACIÓN (Manifiesto...)' },
      { id: 'manifiesto-consolidado', label: 'Manifiesto Consolidado' },
      { id: 'descarga', label: 'Descarga' },
      { id: 'entrada-carga', label: 'Entrada de Carga' },
      { id: 'despacho-carga', label: 'Despacho de Carga' },
      { id: 'transportacion-carga', label: 'Transportación de Carga' },
      {
        id: 'seguimiento-carga', label: 'Seguimiento de Carga', children: [
          { id: 'target-buscar-carga', label: '[wcIG092702] Buscar', isTarget: true },
        ],
      },
      { id: 'carga-abandono', label: 'Carga en Abandono' },
      { id: 'incidencia-carga', label: 'Incidencia en la Carga' },
    ],
  },
  {
    id: 'manejo-exportacion', label: 'Manejo Carga De Exportación', children: [
      { id: 'exp-manifiesto-general', label: 'Manifiesto General de Carga' },
      { id: 'exp-manifiesto-consolidado', label: 'Manifiesto Consolidado' },
      { id: 'exp-entrada-carga', label: 'Entrada de la Carga' },
      { id: 'exp-seguimiento-salida', label: 'Seguimiento de la salida' },
    ],
  },
  {
    id: 'despacho-importacion', label: 'Despacho de Importación', children: [
      { id: 'despacho-general-importacion', label: 'Despacho General de Importación' },
    ],
  },
  {
    id: 'despacho-exportacion', label: 'Despacho de Exportación', children: [
      { id: 'exportacion-general', label: 'Exportación General' },
    ],
  },
  { id: 'vigilancia-puerto', label: 'Vigilancia de Puerto' },
  {
    id: 'recaudacion', label: 'Recaudación', children: [
      { id: 'facturacion', label: 'Facturación' },
      { id: 'pago', label: 'Pago' },
      { id: 'reporte', label: 'Reporte' },
    ],
  },
  { id: 'aprobacion-electronica', label: 'Aprobación electrónica' },
  { id: 'gestion-riesgo', label: 'Gestión de Riesgo' },
];

const TOP_TABS = [
  'Carga de Importación', 'Manejo Carga De Exportación', 'Despacho de Importación',
  'Despacho de Exportación', 'Vigilancia de Puerto', 'Recaudación',
  'Aprobación electrónica', 'Gestión de Riesgo',
];

/* ─── Marco visual tipo ERP clásico ──────────────────────────────────────── */
function SigaWindow({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{ background: BODY_BG, border: `1px solid ${BORDER}` }}
      className="rounded-sm overflow-hidden select-none"
      onContextMenu={(e) => e.preventDefault()}
      onCopy={(e) => e.preventDefault()}
    >
      <div style={{ background: NAVY_DARK }} className="px-3 py-1.5 flex items-center gap-2 text-white">
        <div className="w-5 h-5 rounded bg-white/15 flex items-center justify-center text-2xs font-bold">DGA</div>
        <span className="text-2xs font-bold tracking-wide">SIGA — Sistema Integrado de Gestión Aduanera</span>
        <span className="ml-auto bg-emerald-500 text-white px-2 py-0.5 rounded text-2xs font-semibold">● Conectado</span>
      </div>
      {children}
    </div>
  );
}

function TopTabsBar({ active }: { active: string }) {
  return (
    <div style={{ background: NAVY }} className="flex flex-wrap text-2xs">
      {TOP_TABS.map((tab) => (
        <div
          key={tab}
          style={
            tab === active
              ? { background: PANEL_BG, color: NAVY }
              : { background: 'transparent', color: 'rgba(255,255,255,0.75)' }
          }
          className="px-3 py-1.5 font-semibold border-r border-white/10 whitespace-nowrap cursor-default"
        >
          {tab}
        </div>
      ))}
    </div>
  );
}

function SigaBreadcrumb({ path }: { path: string[] }) {
  return (
    <div
      style={{ background: '#e2e6e9', borderBottom: `1px solid ${BORDER}`, color: NAVY }}
      className="px-3 py-1.5 text-2xs font-mono flex items-center gap-1"
    >
      {path.map((p, i) => (
        <React.Fragment key={i}>
          {i > 0 && <ChevronRight className="w-3 h-3 opacity-60" />}
          <span className={i === path.length - 1 ? 'font-bold' : ''}>{p}</span>
        </React.Fragment>
      ))}
    </div>
  );
}

/* ─── Árbol del explorador (recursivo) ───────────────────────────────────── */
function TreeExplorer({
  nodes, depth = 0, expanded, onToggle, onLeafClick,
}: {
  nodes: TreeNode[]; depth?: number;
  expanded: Set<string>; onToggle: (id: string) => void;
  onLeafClick: (node: TreeNode) => void;
}) {
  return (
    <div>
      {nodes.map((node) => {
        const hasChildren = !!node.children?.length;
        const isOpen = expanded.has(node.id);
        return (
          <div key={node.id}>
            <div
              onClick={() => (hasChildren ? onToggle(node.id) : onLeafClick(node))}
              style={{ paddingLeft: 10 + depth * 16, color: NAVY }}
              className={`flex items-center gap-1.5 py-1 text-xs cursor-pointer hover:bg-blue-50 rounded-sm ${
                node.isTarget ? GLOW : ''
              }`}
            >
              {hasChildren ? (
                isOpen ? <FolderOpen className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" /> : <Folder className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
              ) : (
                <FileText className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#5b6b7e' }} />
              )}
              <span className={node.isTarget ? 'font-bold' : ''}>{node.label}</span>
            </div>
            {hasChildren && isOpen && (
              <TreeExplorer nodes={node.children!} depth={depth + 1} expanded={expanded} onToggle={onToggle} onLeafClick={onLeafClick} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Tabla genérica estilo SIGA ─────────────────────────────────────────── */
function SigaTable({
  columns, rows, onRowClick, onRowDoubleClick, selectedIndex, glowRowIndex,
}: {
  columns: string[]; rows: string[][];
  onRowClick?: (i: number) => void; onRowDoubleClick?: (i: number) => void;
  selectedIndex?: number; glowRowIndex?: number;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-2xs border-collapse">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} style={{ background: NAVY, borderColor: NAVY }} className="text-white text-left px-2 py-1.5 font-semibold border whitespace-nowrap">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={i}
              onClick={() => onRowClick?.(i)}
              onDoubleClick={() => onRowDoubleClick?.(i)}
              style={{ background: selectedIndex === i ? '#cfe2ff' : i % 2 === 0 ? '#ffffff' : ROW_ALT }}
              className={`cursor-pointer ${glowRowIndex === i ? GLOW : ''}`}
            >
              {r.map((cell, j) => (
                <td key={j} style={{ borderColor: '#c7ccd1', color: '#1a2b3c' }} className="px-2 py-1.5 border whitespace-nowrap">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Campo de solo lectura (para paneles de detalle) ────────────────────── */
interface FieldDef { label: string; value: string; full?: boolean; trailing?: React.ReactNode; custom?: React.ReactNode; }

function FieldsGrid({ fields }: { fields: FieldDef[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {fields.map((f, i) => (
        <div key={i} className={f.full ? 'sm:col-span-2' : ''}>
          {f.custom ?? (
            <div className="flex flex-col gap-0.5">
              <label style={{ color: NAVY }} className="text-2xs font-bold uppercase tracking-wide">{f.label}</label>
              <div className="flex items-center gap-2">
                <div style={{ background: '#e5e8eb', border: `1px solid ${BORDER}`, color: '#1a2b3c' }} className="flex-1 text-xs px-2 py-1.5 rounded-sm truncate">
                  {f.value}
                </div>
                {f.trailing}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

/* ─── Input editable (para la pantalla de búsqueda) ──────────────────────── */
function SigaInput({
  label, value, onChange, readOnly, trailing, glow,
}: {
  label: string; value: string; onChange?: (v: string) => void; readOnly?: boolean;
  trailing?: React.ReactNode; glow?: boolean;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <label style={{ color: NAVY }} className="text-2xs font-bold uppercase tracking-wide">{label}</label>
      <div className="flex items-center gap-1">
        <input
          value={value}
          readOnly={readOnly}
          onChange={(e) => onChange?.(e.target.value)}
          style={{ background: readOnly ? '#e5e8eb' : '#fff', border: `1px solid ${BORDER}`, color: '#1a2b3c' }}
          className="w-full text-xs px-2 py-1.5 rounded-sm"
        />
        {trailing && <div className={glow ? `rounded ${GLOW}` : ''}>{trailing}</div>}
      </div>
    </div>
  );
}

function SigaBtn({
  children, onClick, glow, variant = 'default',
}: { children: React.ReactNode; onClick?: () => void; glow?: boolean; variant?: 'default' | 'primary' }) {
  return (
    <button
      onClick={onClick}
      style={
        variant === 'primary'
          ? { background: NAVY, color: '#fff', border: `1px solid ${NAVY_DARK}` }
          : { background: '#e5e8eb', color: '#1a2b3c', border: `1px solid ${BORDER}` }
      }
      className={`text-2xs font-semibold px-3 py-1.5 rounded-sm hover:brightness-95 transition-all ${glow ? GLOW : ''}`}
    >
      {children}
    </button>
  );
}

/* ─── Sección colapsable (Detalle Información) ───────────────────────────── */
function CollapsibleSection({
  title, defaultOpen, children,
}: { title: string; defaultOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpen] = useState(!!defaultOpen);
  return (
    <div style={{ border: `1px solid ${BORDER}` }} className="rounded-sm overflow-hidden bg-white">
      <button
        onClick={() => setOpen((o) => !o)}
        style={{ background: NAVY }}
        className="w-full flex items-center justify-between px-3 py-2 text-white text-xs font-semibold"
      >
        <span>{title}</span>
        {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
      </button>
      {open && <div className="p-3">{children}</div>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   PANTALLAS
══════════════════════════════════════════════════════════════════════════ */
type Screen = 'menu' | 'buscar' | 'detalleEstado' | 'detalleInfo';

export default function SimuladorSIGACarga({ onBack }: { onBack: () => void }) {
  useAntiCopyKeys(true);
  const { showToast, toast } = useToast();
  const [screen, setScreen] = useState<Screen>('menu');
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['carga-importacion', 'seguimiento-carga']));

  const [declaracionSeleccionada, setDeclaracionSeleccionada] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalQuery, setModalQuery] = useState('');
  const [modalSearched, setModalSearched] = useState(false);
  const [modalRowSelected, setModalRowSelected] = useState(false);
  const [resultsShown, setResultsShown] = useState(false);

  const wrongStep = () => showToast('Paso incorrecto — revisa el flujo', 'error');

  const toggleExpand = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const onLeafClick = (node: TreeNode) => {
    if (node.id === 'target-buscar-carga') {
      setScreen('buscar');
    } else {
      wrongStep();
    }
  };

  const openModal = () => setModalOpen(true);
  const closeModal = () => { setModalOpen(false); setModalSearched(false); setModalRowSelected(false); };
  const searchModal = () => setModalSearched(true);
  const elegirDoc = () => {
    if (!modalRowSelected) { wrongStep(); return; }
    setDeclaracionSeleccionada(CASE.declaracion);
    closeModal();
  };

  const buscarPrincipal = () => {
    if (!declaracionSeleccionada) { wrongStep(); return; }
    setResultsShown(true);
  };

  const irDetalleEstado = () => setScreen('detalleEstado');
  const irDetalleInfo = () => setScreen('detalleInfo');

  const resetAll = () => {
    setScreen('menu');
    setExpanded(new Set(['carga-importacion', 'seguimiento-carga']));
    setDeclaracionSeleccionada(null);
    setModalOpen(false);
    setModalQuery('');
    setModalSearched(false);
    setModalRowSelected(false);
    setResultsShown(false);
  };

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header no-print">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Simuladores
          </button>
          <Breadcrumb items={[{ label: 'Simuladores', onClick: onBack }, { label: 'Simulador SIGA' }, { label: 'Consulta de Estado de Carga' }]} />
          <h1 className="page-title mt-1">Simulador SIGA — Consulta de Estado de Carga</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Navegue el menú real de SIGA hasta llegar al estado de la carga y su historial de aprobaciones.
          </p>
        </div>
      </div>

      <div className="p-5 max-w-5xl mx-auto">
        {screen === 'menu' && (
          <div className="space-y-3">
            <div className="alert alert-info flex items-start gap-2">
              <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                Ubique <strong>Carga de Importación → Seguimiento de Carga → [wcIG092702] Buscar</strong> en el árbol
                (resaltado en amarillo) para iniciar la consulta.
              </div>
            </div>
            <SigaWindow>
              <TopTabsBar active="Carga de Importación" />
              <SigaBreadcrumb path={['Menú del Explorador']} />
              <div className="flex" style={{ minHeight: 420 }}>
                <div style={{ background: '#fff', borderRight: `1px solid ${BORDER}`, width: 320 }} className="py-2 overflow-y-auto">
                  <TreeExplorer nodes={MENU_TREE} expanded={expanded} onToggle={toggleExpand} onLeafClick={onLeafClick} />
                </div>
                <div style={{ background: PANEL_BG }} className="flex-1 flex items-center justify-center p-6">
                  <p className="text-xs text-center max-w-xs" style={{ color: '#5b6b7e' }}>
                    Seleccione una opción del árbol del explorador para comenzar la consulta de estado de carga.
                  </p>
                </div>
              </div>
            </SigaWindow>
          </div>
        )}

        {screen === 'buscar' && (
          <div className="space-y-3">
            <SigaWindow>
              <TopTabsBar active="Carga de Importación" />
              <SigaBreadcrumb path={['Carga de Importación', 'Seguimiento de Carga', '[wcIG092702] Buscar Información Estado de Carga']} />
              <div style={{ background: PANEL_BG }} className="p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  <SigaInput label="No. Control de Carga" value="" />
                  <SigaInput
                    label="Declaración de Importación"
                    value={declaracionSeleccionada ?? ''}
                    readOnly
                    glow={!declaracionSeleccionada}
                    trailing={
                      <button onClick={openModal} aria-label="Buscar documento comercial" style={{ background: NAVY, color: '#fff' }} className="p-1.5 rounded-sm flex-shrink-0">
                        <Search className="w-3.5 h-3.5" />
                      </button>
                    }
                  />
                  <SigaInput label="No. Doc. de Embarque" value="" />
                  <SigaInput label="No. Doc. de Embarque Hijo" value="" />
                  <SigaInput label="No. de Contenedor" value="" />
                  <SigaInput label="Año" value="2026" readOnly />
                  <div className="sm:col-span-2 lg:col-span-3">
                    <SigaInput label="Administración" value={CASE.administracion} readOnly />
                  </div>
                </div>
                <div className="flex justify-end">
                  <SigaBtn variant="primary" onClick={buscarPrincipal} glow={!!declaracionSeleccionada && !resultsShown}>
                    Buscar
                  </SigaBtn>
                </div>

                {resultsShown && (
                  <div className="pt-2 border-t" style={{ borderColor: BORDER }}>
                    <div style={{ color: NAVY }} className="text-2xs font-bold uppercase tracking-wide mb-1.5">
                      Resultados — doble clic para abrir el detalle
                    </div>
                    <SigaTable
                      columns={['Seq', 'Administración', 'No. Control de Carga', 'No. Doc Embarque', 'No. Doc. de Embarque Hijo', 'Tipo BL', 'Fecha de Llegada', 'Código de Puerto Llegada', 'Empresa Transportista']}
                      rows={[[
                        '1', '10150', CASE.controlCarga, CASE.docEmbarqueMadre, CASE.docEmbarqueHijo,
                        CASE.tipoBL, CASE.fechaLlegada, CASE.puertoLlegada, CASE.naviera,
                      ]]}
                      onRowDoubleClick={irDetalleEstado}
                      glowRowIndex={0}
                    />
                  </div>
                )}
              </div>
            </SigaWindow>

            {modalOpen && (
              <DocComercialModal
                query={modalQuery} setQuery={setModalQuery}
                searched={modalSearched} onSearch={searchModal}
                rowSelected={modalRowSelected} onSelectRow={() => setModalRowSelected(true)}
                onElegir={elegirDoc} onClose={closeModal}
              />
            )}
          </div>
        )}

        {screen === 'detalleEstado' && (
          <DetalleEstadoScreen onDetalleInfo={irDetalleInfo} onWrongStep={wrongStep} />
        )}

        {screen === 'detalleInfo' && (
          <DetalleInformacionScreen onReset={resetAll} />
        )}
      </div>
    </div>
  );
}

/* ─── Modal: Buscar Documento Comercial ──────────────────────────────────── */
function DocComercialModal({
  query, setQuery, searched, onSearch, rowSelected, onSelectRow, onElegir, onClose,
}: {
  query: string; setQuery: (v: string) => void;
  searched: boolean; onSearch: () => void;
  rowSelected: boolean; onSelectRow: () => void;
  onElegir: () => void; onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black/40 z-[90] flex items-center justify-center p-4" onClick={onClose}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: BODY_BG, border: `1px solid ${BORDER}` }}
        className="w-full max-w-2xl rounded-sm overflow-hidden shadow-modal"
      >
        <div style={{ background: NAVY_DARK }} className="px-3 py-2 flex items-center justify-between text-white">
          <span className="text-xs font-bold">Buscar Documento Comercial</span>
          <button onClick={onClose}><X className="w-4 h-4" /></button>
        </div>
        <div style={{ background: PANEL_BG }} className="p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <SigaInput label="Tipo Formulario de Referencia" value="Declaración de Importación" readOnly />
            <SigaInput label="No. Formulario de Referencia" value={query} onChange={setQuery} />
          </div>
          <div className="flex items-center gap-2">
            <SigaBtn variant="primary" onClick={onSearch} glow={!searched}>Buscar</SigaBtn>
            <SigaBtn onClick={onElegir} glow={searched && rowSelected}>Elegir</SigaBtn>
            <SigaBtn onClick={onClose}>Cerrar</SigaBtn>
          </div>
          {searched && (
            <SigaTable
              columns={['Sec', 'No. Formulario de Referencia', 'Versión', 'Estado', 'Nombre de Import', 'Tipo de Documento']}
              rows={[['1', CASE.declaracion, '1', 'Aprobado', CASE.nombreImportador, 'Declaración de Importación']]}
              onRowClick={onSelectRow}
              selectedIndex={rowSelected ? 0 : undefined}
              glowRowIndex={!rowSelected ? 0 : undefined}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Pantalla: Detalle Estado de Despacho ───────────────────────────────── */
function DetalleEstadoScreen({ onDetalleInfo, onWrongStep }: { onDetalleInfo: () => void; onWrongStep: () => void }) {
  const infoFields: FieldDef[] = [
    { label: 'No. Control de Carga', value: CASE.controlCarga },
    { label: 'Nacionalidad de Medio Transporte', value: 'Panamá' },
    { label: 'Doc. Embarque Madre/Hijo', value: `${CASE.docEmbarqueMadre} / ${CASE.docEmbarqueHijo}` },
    { label: 'Agente', value: '1-30-08452-2 — Agencia Aduanal Triple Puerto SRL' },
    { label: 'Empresa Transportista', value: CASE.naviera },
    { label: 'Puerto de Descarga', value: '10150 - Puerto Multimodal Caucedo' },
    { label: 'Nombre de Transporte', value: CASE.buque },
    { label: 'Cantidad de Empaque', value: '480 Cajas' },
    { label: 'Puerto de Desembarque', value: '10150 - Puerto Multimodal Caucedo' },
    { label: 'Administración', value: CASE.administracion },
    { label: 'Estado', value: 'Declaración de Importación Inspeccionando' },
    { label: 'Fecha de Llegada', value: CASE.fechaLlegada },
    { label: 'Tipo BL', value: CASE.tipoBL },
    { label: 'Despacho', value: 'En Proceso' },
    { label: 'Viaje', value: CASE.viaje },
    { label: 'Cantidad de Contenedor', value: '2' },
    {
      label: 'Motivo de Retención', value: 'Verificación Documental Aleatoria', full: true,
      trailing: <SigaBtn onClick={onWrongStep}>Detalle</SigaBtn>,
    },
    { label: 'Mercancía', value: 'Confecciones textiles diversas (camisetas y pantalones de algodón), 480 cajas', full: true },
    { label: 'Volumen', value: '68.20 M3' },
    { label: 'Peso Bruto', value: '12,450.00 KG' },
  ];

  const historyRows = [
    ['Manifiesto Madre', 'SOL-2026-01142', 'Completo', CASE.docEmbarqueMadre, '24/06/2026 08:15', '480', '00:04:12', 'Patio Caucedo A-12', '480', 'CAJAS', '12,450.00 KG'],
    ['Manifiesto Consolidado', 'SOL-2026-01147', 'Completo', CASE.docEmbarqueHijo, '24/06/2026 09:40', '480', '00:02:35', 'Patio Caucedo A-12', '480', 'CAJAS', '12,450.00 KG'],
    ['Entrada de Carga', 'SOL-2026-01159', 'Confirmación de Descarga', CASE.controlCarga, '25/06/2026 06:20', '480', '00:18:03', 'Muelle 3 - Caucedo', '480', 'CAJAS', '12,450.00 KG'],
    ['Declaración de Importación', 'SOL-2026-01178', 'Inspeccionada', CASE.declaracion, '26/06/2026 11:05', '480', '00:32:47', 'Zona Inspección B', '480', 'CAJAS', '12,450.00 KG'],
  ];

  return (
    <SigaWindow>
      <TopTabsBar active="Carga de Importación" />
      <SigaBreadcrumb path={['Carga de Importación', 'Seguimiento de Carga', '[wcIG092703] Detalle Estado de Despacho']} />
      <div style={{ background: PANEL_BG }} className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <SigaBtn onClick={onWrongStep}><Printer className="w-3 h-3 inline mr-1" />Imprimir</SigaBtn>
          <SigaBtn onClick={onWrongStep}>Cerrar</SigaBtn>
          <SigaBtn onClick={onWrongStep}><Boxes className="w-3 h-3 inline mr-1" />Inventario</SigaBtn>
          <SigaBtn variant="primary" onClick={onDetalleInfo} glow>Detalle Información</SigaBtn>
        </div>

        <div style={{ border: `1px solid ${BORDER}` }} className="rounded-sm overflow-hidden bg-white">
          <div style={{ background: NAVY }} className="px-3 py-2 text-white text-xs font-semibold">
            Información Estado de Carga
          </div>
          <div className="p-3">
            <FieldsGrid fields={infoFields} />
          </div>
        </div>

        <div>
          <div style={{ color: NAVY }} className="text-2xs font-bold uppercase tracking-wide mb-1.5">
            Historial de proceso
          </div>
          <SigaTable
            columns={['Proceso', 'No. de Solicitud', 'Estado del Proceso', 'No. de Referencia', 'Fecha y Hora de Proceso', 'Solicitud de la cantidad', 'Duración', 'Localización', 'Cantidad enstock', 'Unidad', 'Peso']}
            rows={historyRows}
          />
        </div>
      </div>
    </SigaWindow>
  );
}

/* ─── Pantalla: Detalle Información Declaración de Importación ──────────── */
function DetalleInformacionScreen({ onReset }: { onReset: () => void }) {
  const sections: { title: string; defaultOpen?: boolean; fields: FieldDef[]; table?: { columns: string[]; rows: string[][] }; attachments?: string[] }[] = [
    {
      title: 'Declaración', defaultOpen: true,
      fields: [
        { label: 'Fecha de Declaración', value: '26/06/2026' },
        { label: 'Tipo de Despacho', value: 'Normal' },
        { label: 'Administración', value: CASE.administracion, full: true },
        {
          label: 'Declaration No.', value: CASE.declaracion,
          trailing: (
            <div className="flex items-center gap-1.5">
              <input type="checkbox" checked readOnly className="w-3.5 h-3.5" />
              <SigaBtn>Generar</SigaBtn>
            </div>
          ),
        },
        { label: 'Doc. de Embarque', value: CASE.docEmbarqueMadre },
        { label: 'Depósito de Destino', value: 'Almacén Fiscal Caucedo Norte' },
        { label: 'Puerto de Entrada', value: '10150 - Puerto Multimodal Caucedo' },
        { label: 'País de Origen', value: 'China' },
        { label: 'Empresa Transportista', value: CASE.naviera },
        { label: 'No. de Viaje/Vuelo', value: CASE.viaje },
        { label: 'Nacionalidad de Transportación', value: 'Panamá' },
        { label: 'Medio de Transporte', value: 'Marítimo' },
        { label: 'Fecha de Entrada', value: '25/06/2026' },
        { label: 'Fecha de Llegada', value: CASE.fechaLlegada },
      ],
    },
    {
      title: 'Importador',
      fields: [
        { label: 'Nombre', value: CASE.nombreImportador, full: true },
        { label: 'Documento (RNC)', value: '1-01-77341-5' },
        { label: 'Dirección', value: 'Av. Winston Churchill #482, Santo Domingo' },
        { label: 'Teléfono', value: '809-555-0142' },
        { label: 'E-Mail', value: 'importaciones@atlanticonorte.com.do' },
        { label: 'Fax', value: '809-555-0143' },
        { label: 'Certificados', value: 'Operador Económico Autorizado (OEA) — Vigente', full: true },
      ],
    },
    {
      title: 'Agente de Aduanas',
      fields: [
        { label: 'Nombre de Empresa', value: 'Agencia Aduanal Triple Puerto SRL', full: true },
        { label: 'Licencia', value: 'LIC-AA-2019-0342' },
        { label: 'Nombre (con cédula)', value: 'Marisol Peña Duarte — 001-1234567-8' },
        { label: 'Documento', value: '1-30-08452-2' },
        { label: 'Certificados', value: 'Agente Autorizado DGA — Vigente' },
      ],
    },
    {
      title: 'Solicitante',
      fields: [
        { label: 'Nombre', value: CASE.nombreImportador, full: true },
        { label: 'Documento', value: '1-01-77341-5' },
        { label: 'Certificados', value: 'N/A' },
      ],
    },
    {
      title: 'Proveedor',
      fields: [
        { label: 'Nombre', value: 'Guangdong Fortune Textiles Co. Ltd.', full: true },
        { label: 'Nacionalidad', value: 'China' },
        { label: 'Documento', value: 'CN-4403-887215' },
      ],
      table: {
        columns: ['Nombre', 'Código de Nacionalidad', 'Nacionalidad', 'OEA'],
        rows: [['Guangdong Fortune Textiles Co. Ltd.', 'CN', 'China', 'No']],
      },
    },
    {
      title: 'Régimen Aduanero y Acuerdo',
      fields: [
        { label: 'Régimen', value: '[1] DESPACHO A CONSUMO', full: true },
        { label: 'Tipo de Disposición', value: 'Definitiva' },
        { label: 'Acuerdo', value: 'N/A' },
        { label: 'Disposición', value: 'Libre Circulación' },
      ],
    },
    {
      title: 'Detalle (Mercancía)',
      fields: [
        { label: 'Unidad', value: 'Cajas' },
        { label: 'Cantidad', value: '480' },
        { label: 'FOB Unitario', value: 'USD 24.50' },
        { label: 'Peso', value: '25.94 KG (por caja)' },
        { label: 'Secuencia', value: '1' },
        { label: 'Certificado de Origen', value: 'No aplica' },
        { label: 'Grado de Alcohol', value: 'N/A' },
        { label: 'País de Origen', value: 'China' },
        { label: 'Precio al por Menor', value: 'N/A' },
        { label: 'Orgánica', value: 'No' },
        { label: 'Serie', value: 'N/A' },
        { label: 'Tipo de Vehículo', value: 'N/A' },
        { label: 'No. de Motor', value: 'N/A' },
        { label: 'Chasis de Vehículo', value: 'N/A' },
        { label: 'Vehículo CC', value: 'N/A' },
        { label: 'Cantidad por Presentación', value: '24 unidades/caja' },
        { label: 'Descripción', value: 'Confecciones textiles diversas (camisetas y pantalones de algodón)', full: true },
        { label: 'Remark', value: 'Mercancía sujeta a verificación documental aleatoria', full: true },
        { label: 'Disposición', value: 'Libre Circulación' },
      ],
      table: {
        columns: ['Código S.A.', 'Producto', 'Marca', 'Modelo', 'Estado', 'Año', 'Valor FOB', 'Unidad', 'Cantidad', 'País de Origen'],
        rows: [
          ['6109.10.00', 'Camisetas de algodón', 'NorthWear', 'N/A', 'Nuevo', '2026', 'USD 6,860.00', 'Cajas', '280', 'China'],
          ['6203.42.00', 'Pantalones de algodón', 'NorthWear', 'N/A', 'Nuevo', '2026', 'USD 4,900.00', 'Cajas', '200', 'China'],
        ],
      },
    },
    {
      title: 'Contenedor',
      fields: [
        { label: 'Tipo de Contenedor', value: "40' HC" },
        { label: 'No. de Contenedor', value: 'TCLU4821096' },
        { label: 'Sello', value: 'SL-88420193' },
        { label: 'No. de Chasis', value: 'N/A' },
      ],
      table: {
        columns: ['Tipo', 'No.', 'Sello', 'Chasis'],
        rows: [
          ["40' HC", 'TCLU4821096', 'SL-88420193', 'N/A'],
          ["40' HC", 'MSCU7734810', 'SL-88420207', 'N/A'],
        ],
      },
    },
    {
      title: 'Documento',
      fields: [
        { label: 'Tipo', value: 'Factura Comercial' },
        { label: 'Emitido por', value: 'Guangdong Fortune Textiles Co. Ltd.' },
        { label: 'No. de Referencia', value: 'INV-2026-33871' },
        { label: 'E-Mail', value: 'sales@gdfortunetextiles.cn' },
        { label: 'Teléfono', value: '+86-20-6655-8842' },
      ],
      table: {
        columns: ['Tipo', 'No. Referencia', 'Emitido por'],
        rows: [
          ['Factura Comercial', 'INV-2026-33871', 'Guangdong Fortune Textiles Co. Ltd.'],
          ['Conocimiento de Embarque', CASE.docEmbarqueMadre, CASE.naviera],
          ['Autorización de Ventanilla', 'AUT-VU-2026-01942', 'VUCE República Dominicana'],
        ],
      },
    },
    {
      title: 'Valor (US$)',
      fields: [
        { label: 'Tasa de Cambio', value: '58.65' },
        { label: 'Valor FOB Total', value: 'USD 11,760.00' },
        { label: 'Flete', value: 'USD 1,850.00' },
        { label: 'Seguros', value: 'USD 210.00' },
        { label: 'Otro', value: 'USD 0.00' },
        { label: 'Valor CIF Total', value: 'USD 13,820.00 / RD$ 810,843.00' },
        { label: 'No. de Factura', value: 'INV-2026-33871', trailing: <SigaBtn>Liquidation</SigaBtn> },
      ],
    },
    {
      title: 'Peso de Mercancía',
      fields: [
        { label: 'Peso Bruto (KG)', value: '12,450.00' },
        { label: 'Neto (KG)', value: '11,980.00' },
      ],
    },
    {
      title: 'Observación',
      fields: [
        {
          label: 'Descripción',
          value: 'Declaramos en base a la información proporcionada por el importador que la mercancía corresponde a confecciones textiles de uso civil, sin fines militares ni de doble uso.',
          full: true,
        },
      ],
      attachments: ['DOE-BL-ORIGINAL.pdf', 'FACTURA-COMERCIAL-33871.pdf', 'CERTIFICADO-OEA.pdf'],
    },
    {
      title: 'Datos Complementarios',
      fields: [
        { label: 'No. de DVA', value: 'DVA-2026-004471' },
        { label: 'No. de Factura', value: 'INV-2026-33871' },
        { label: 'No. de Resolución', value: 'N/A' },
      ],
    },
    {
      title: 'Resultado de S/C',
      fields: [
        { label: 'S/C', value: 'Pantalla de Inspección' },
        { label: 'Lugar de Inspección', value: 'Zona Inspección B — Puerto Multimodal Caucedo' },
        { label: 'Fecha de Inspección', value: '26/06/2026' },
      ],
    },
    {
      title: 'Estado',
      fields: [
        { label: 'Estado Flujo de Trabajo', value: 'Inspeccionado' },
        { label: 'Fecha y Hora de Proceso', value: '26/06/2026 11:37' },
        { label: 'Versión de Declaración', value: '1' },
      ],
    },
  ];

  return (
    <SigaWindow>
      <SigaBreadcrumb path={['Despacho de Importación', 'Despacho General de Importación', 'Declaración', '[wcIC010103] Detalle Información Declaración de Importación']} />
      <div style={{ background: PANEL_BG }} className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <SigaBtn><Printer className="w-3 h-3 inline mr-1" />Imprimir</SigaBtn>
          <SigaBtn>Cerrar</SigaBtn>
          <SigaBtn><Bell className="w-3 h-3 inline mr-1" />Notificación</SigaBtn>
        </div>

        {sections.map((s) => (
          <CollapsibleSection key={s.title} title={s.title} defaultOpen={s.defaultOpen}>
            <FieldsGrid fields={s.fields} />
            {s.table && (
              <div className="mt-3">
                <SigaTable columns={s.table.columns} rows={s.table.rows} />
              </div>
            )}
            {s.attachments && (
              <div className="mt-3 space-y-1.5">
                <div style={{ color: NAVY }} className="text-2xs font-bold uppercase tracking-wide">Archivo Adjuntado</div>
                {s.attachments.map((a) => (
                  <div key={a} className="flex items-center gap-2 text-xs" style={{ color: '#1a2b3c' }}>
                    <Paperclip className="w-3.5 h-3.5 flex-shrink-0" style={{ color: '#5b6b7e' }} />
                    {a}
                  </div>
                ))}
              </div>
            )}
          </CollapsibleSection>
        ))}

        <div className="alert alert-success flex items-start gap-2 mt-2">
          <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Consulta completada</div>
            <div className="text-sm mt-0.5">Revisaste el estado de la carga y sus aprobaciones.</div>
          </div>
        </div>
        <div className="flex justify-end pt-1">
          <button onClick={onReset} className="btn btn-secondary btn-sm gap-1.5">
            <RotateCcw className="w-3.5 h-3.5" /> Reiniciar simulación
          </button>
        </div>
      </div>
    </SigaWindow>
  );
}
