import { useEffect, useState } from 'react';
import {
  Search, FileText, Download,
  Gavel, Shield, FileCheck, BookOpen, BookMarked, Video, HelpCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { Breadcrumb, Pagination } from '../components/Layout';
import { useToast } from '../components/Toast';
import type { LibraryItem } from '../types';

const CATEGORIES = [
  { key: 'all', label: 'Todos' },
  { key: 'law', label: 'Leyes', icon: Gavel },
  { key: 'regulation', label: 'Normativas', icon: Shield },
  { key: 'resolution', label: 'Resoluciones', icon: FileCheck },
  { key: 'procedure', label: 'Procedimientos', icon: BookOpen },
  { key: 'guide', label: 'Guías', icon: BookMarked },
  { key: 'manual', label: 'Manuales', icon: FileText },
  { key: 'video', label: 'Videos', icon: Video },
  { key: 'other', label: 'Otros', icon: HelpCircle },
];

const DEMO: LibraryItem[] = [
  { id: '1',  title: 'Ley No. 3489 – Régimen de Aduanas', description: 'Ley que establece el régimen jurídico para las aduanas de la República Dominicana y sus disposiciones generales.', category: 'law', file_type: 'PDF', tags: ['aduanas', 'régimen', 'legislación'], is_published: true, created_at: '2024-01-15', file_size_kb: 520 },
  { id: '2',  title: 'Arancel Aduanero Nacional 2026', description: 'Nomenclatura arancelaria y derechos aplicables a las mercancías importadas y exportadas desde/hacia República Dominicana.', category: 'regulation', file_type: 'PDF', tags: ['arancel', 'nomenclatura', 'SA'], is_published: true, created_at: '2026-01-01', file_size_kb: 8240 },
  { id: '3',  title: 'Resolución DGA-2026-012 – Procedimiento de Aforo', description: 'Establece el procedimiento actualizado para el aforo documental y físico de mercancías en los recintos aduaneros.', category: 'resolution', file_type: 'PDF', tags: ['aforo', 'procedimiento', '2026'], is_published: true, created_at: '2026-03-01', file_size_kb: 190 },
  { id: '4',  title: 'Manual de Valoración Aduanera', description: 'Guía práctica para la aplicación del Acuerdo sobre Valoración de la OMC en operaciones aduaneras dominicanas. Detalla los 6 métodos de valoración según el Acuerdo de Marrakech.', category: 'manual', file_type: 'PDF', tags: ['valoración', 'OMC', 'método 1'], is_published: true, created_at: '2024-01-20', file_size_kb: 1250 },
  { id: '5',  title: 'Procedimiento de Despacho Inmediato', description: 'Describe el proceso para el despacho inmediato de mercancías perecederas, animales vivos y cargas urgentes.', category: 'procedure', file_type: 'PDF', tags: ['despacho', 'urgente', 'perecedero'], is_published: true, created_at: '2024-02-28', file_size_kb: 340 },
  { id: '6',  title: 'Guía del Contribuyente – Importaciones', description: 'Guía simplificada para contribuyentes sobre el proceso completo de importación en la República Dominicana.', category: 'guide', file_type: 'PDF', tags: ['contribuyente', 'importación', 'guía'], is_published: true, created_at: '2024-03-15', file_size_kb: 870 },
  { id: '7',  title: 'Video Tutorial – Sistema SIGA 3.0', description: 'Tutorial audiovisual completo sobre el uso del Sistema Integrado de Gestión Aduanera versión 3.0.', category: 'video', file_type: 'MP4', tags: ['SIGA', 'tutorial', 'sistema', '3.0'], is_published: true, created_at: '2026-03-10', file_size_kb: 0 },
  { id: '8',  title: 'Normativa de Zonas Francas Industriales (Ley 8-90)', description: 'Marco normativo aplicable a las operaciones, controles y beneficios de las zonas francas industriales de exportación dominicanas.', category: 'regulation', file_type: 'PDF', tags: ['zonas francas', 'exportación', 'ley 8-90'], is_published: true, created_at: '2024-02-05', file_size_kb: 640 },
  { id: '9',  title: 'Circular DGA-2026-045 – Actualización Aranceles', description: 'Disposición sobre la actualización de tasas arancelarias para productos de tecnología a partir del 1ro de julio 2026.', category: 'resolution', file_type: 'PDF', tags: ['arancel', 'circular', '2026', 'tecnología'], is_published: true, created_at: '2026-06-25', file_size_kb: 95 },
  { id: '10', title: 'Manual de Gestión de Riesgo Aduanal', description: 'Procedimientos internos para la gestión y análisis de riesgo en la selección y verificación de declaraciones.', category: 'manual', file_type: 'PDF', tags: ['riesgo', 'gestión', 'selectividad'], is_published: true, created_at: '2025-06-01', file_size_kb: 2100 },
  /* Documentos adicionales del Programa de Formación Integral DGA */
  { id: '11', title: 'Ley 155-17 – Lavado de Activos y Financiamiento al Terrorismo', description: 'Ley dominicana sobre lavado de activos, financiamiento del terrorismo y proliferación de armas. De cumplimiento obligatorio para todas las operaciones aduaneras que superen USD 10,000.', category: 'law', file_type: 'PDF', tags: ['antilavado', 'cumplimiento', 'LAFAT', 'ley 155-17'], is_published: true, created_at: '2017-08-01', file_size_kb: 380 },
  { id: '12', title: 'DR-CAFTA – Tratado de Libre Comercio con EE.UU.', description: 'Texto consolidado del Acuerdo de Libre Comercio entre la República Dominicana, Centroamérica y los Estados Unidos. Incluye reglas de origen, cronogramas de desgravación arancelaria y disposiciones especiales para textiles.', category: 'law', file_type: 'PDF', tags: ['DR-CAFTA', 'TLC', 'EE.UU.', 'libre comercio', 'reglas de origen'], is_published: true, created_at: '2007-03-01', file_size_kb: 4200 },
  { id: '13', title: 'Acuerdo de Valoración OMC – Texto completo', description: 'Acuerdo sobre Valoración en Aduana de la Organización Mundial del Comercio (Acuerdo de Marrakech). Establece los 6 métodos de valoración y el principio de valor de transacción.', category: 'law', file_type: 'PDF', tags: ['OMC', 'valoración', 'valor de transacción', 'Marrakech'], is_published: true, created_at: '1994-01-01', file_size_kb: 680 },
  { id: '14', title: 'Código de Conducta del Servidor Público Aduanero', description: 'Documento institucional que regula la conducta ética, la integridad y las responsabilidades del personal de la DGA en el ejercicio de sus funciones.', category: 'guide', file_type: 'PDF', tags: ['ética', 'conducta', 'integridad', 'servidor público'], is_published: true, created_at: '2025-01-15', file_size_kb: 210 },
  { id: '15', title: 'Guía de Procedimientos – Exportación y Zonas Francas', description: 'Manual operativo para los inspectores del área de Exportación y Zonas Francas. Incluye flujo completo de verificación, control de sellos y formularios requeridos.', category: 'guide', file_type: 'PDF', tags: ['exportación', 'zonas francas', 'procedimiento', 'sello'], is_published: true, created_at: '2025-09-01', file_size_kb: 890 },
  { id: '16', title: 'Programa de Formación Integral DGA — Informe de Diseño', description: 'Documento de diseño del Programa de Formación Integral para el Puerto Multimodal Caucedo 2026. Incluye diagnóstico de necesidades, estructura curricular, metodología y cronograma de implementación.', category: 'manual', file_type: 'PDF', tags: ['formación', 'programa', 'inducción', 'plataforma', 'diagnóstico'], is_published: true, created_at: '2026-04-01', file_size_kb: 1680 },
  { id: '17', title: 'Recorrido Virtual — Mapa interactivo Puerto Caucedo', description: 'Material multimedia con el mapa interactivo del Puerto Multimodal Caucedo: terminales, áreas de aforo, almacenes, zonas restringidas y oficinas de la DGA.', category: 'video', file_type: 'MP4', tags: ['puerto', 'Caucedo', 'recorrido', 'virtual', 'mapa'], is_published: true, created_at: '2026-05-01', file_size_kb: 0 },
  { id: '18', title: 'Ley 107-13 – Derechos y Deberes del Ciudadano ante la Administración', description: 'Regula los derechos de los ciudadanos y contribuyentes ante la Administración Pública dominicana. Aplicable al personal de la DGA en su atención al público y resolución de quejas.', category: 'law', file_type: 'PDF', tags: ['ley 107-13', 'derechos', 'administración pública', 'transparencia'], is_published: true, created_at: '2013-08-06', file_size_kb: 290 },
];

const catIcons: Record<string, React.ElementType> = {
  law: Gavel, regulation: Shield, resolution: FileCheck,
  procedure: BookOpen, guide: BookMarked, manual: FileText, video: Video, other: HelpCircle,
};
const catLabel: Record<string, string> = {
  law: 'Ley', regulation: 'Normativa', resolution: 'Resolución', procedure: 'Procedimiento',
  guide: 'Guía', manual: 'Manual', video: 'Video', other: 'Otro',
};

export default function Library() {
  const [items, setItems] = useState<LibraryItem[]>(DEMO);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [page, setPage] = useState(1);
  const { showToast, toast } = useToast();
  const perPage = 8;

  useEffect(() => {
    supabase.from('library_items').select('*').eq('is_published', true).then(({ data }) => {
      if (data && data.length > 0) setItems(data as LibraryItem[]);
    });
  }, []);

  const filtered = items.filter((item) => {
    const matchSearch = !search || item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.description?.toLowerCase().includes(search.toLowerCase()) ||
      item.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
    const matchCat = category === 'all' || item.category === category;
    return matchSearch && matchCat;
  });

  const paged = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="animate-fade-in">
      {toast}
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Biblioteca de Recursos' }]} />
          <h1 className="page-title mt-1">Biblioteca de Recursos</h1>
        </div>
      </div>

      <div className="p-5">
        <div className="flex gap-5">
          {/* Sidebar categories */}
          <div className="hidden lg:block w-44 flex-shrink-0">
            <div className="card p-2 sticky top-4">
              <div className="text-2xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wide mb-2 px-2">Categorías</div>
              {CATEGORIES.map((cat) => {
                const count = cat.key === 'all' ? items.length : items.filter((i) => i.category === cat.key).length;
                return (
                  <button key={cat.key} onClick={() => { setCategory(cat.key); setPage(1); }}
                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm transition-colors ${
                      category === cat.key
                        ? 'bg-dga-blue-muted dark:bg-blue-900/20 text-dga-blue dark:text-blue-400 font-medium'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}>
                    <span className="flex-1 text-left">{cat.label}</span>
                    <span className="text-2xs text-slate-400 dark:text-slate-500">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 space-y-4">
            {/* Search bar */}
            <div className="card p-3 flex items-center gap-3">
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <input className="flex-1 text-sm bg-transparent outline-none text-slate-700 dark:text-slate-200 placeholder-slate-400"
                placeholder="Buscar documentos, leyes, normativas..."
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
              {search && <button onClick={() => setSearch('')} className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">✕</button>}
            </div>

            {/* Mobile category pills */}
            <div className="lg:hidden flex gap-2 overflow-x-auto pb-1">
              {CATEGORIES.map((cat) => (
                <button key={cat.key} onClick={() => { setCategory(cat.key); setPage(1); }}
                  className={`flex-shrink-0 btn btn-sm ${category === cat.key ? 'btn-primary' : 'btn-secondary'}`}>
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              {filtered.length} documento{filtered.length !== 1 ? 's' : ''}
            </div>

            <div className="card-section">
              <table className="tbl">
                <thead>
                  <tr className="tbl-head">
                    <th className="tbl-th">Documento</th>
                    <th className="tbl-th hidden md:table-cell">Categoría</th>
                    <th className="tbl-th hidden lg:table-cell">Etiquetas</th>
                    <th className="tbl-th hidden sm:table-cell">Formato</th>
                    <th className="tbl-th text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {paged.length === 0 ? (
                    <tr><td colSpan={5} className="tbl-td py-10 text-center text-slate-400">Sin resultados</td></tr>
                  ) : paged.map((item) => {
                    const Icon = catIcons[item.category] ?? FileText;
                    return (
                      <tr key={item.id} className="tbl-row">
                        <td className="tbl-td">
                          <div className="flex items-start gap-3">
                            <div className="w-8 h-8 rounded bg-dga-blue-muted dark:bg-blue-900/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                              <Icon className="w-4 h-4 text-dga-blue dark:text-blue-400" />
                            </div>
                            <div>
                              <div className="font-medium text-slate-800 dark:text-slate-100 text-sm">{item.title}</div>
                              <div className="text-2xs text-slate-400 dark:text-slate-500 line-clamp-1 mt-0.5">{item.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="tbl-td hidden md:table-cell">
                          <span className="badge badge-blue">{catLabel[item.category] ?? item.category}</span>
                        </td>
                        <td className="tbl-td hidden lg:table-cell">
                          <div className="flex flex-wrap gap-1">
                            {item.tags.slice(0, 2).map((tag) => (
                              <span key={tag} className="badge badge-gray">{tag}</span>
                            ))}
                          </div>
                        </td>
                        <td className="tbl-td hidden sm:table-cell font-mono text-2xs text-slate-400 dark:text-slate-500">
                          {item.file_type ?? '—'}
                          {item.file_size_kb ? ` · ${item.file_size_kb > 1024 ? `${(item.file_size_kb / 1024).toFixed(1)} MB` : `${item.file_size_kb} KB`}` : ''}
                        </td>
                        <td className="tbl-td text-right">
                          <button
                            onClick={() => showToast(
                              item.file_type === 'MP4'
                                ? `Reproduciendo "${item.title}" (demo)`
                                : `Descargando "${item.title}" (demo) — en producción se servirá desde Supabase Storage`
                            )}
                            className="btn btn-primary btn-xs gap-1"
                          >
                            <Download className="w-3 h-3" />
                            {item.file_type === 'MP4' ? 'Ver' : 'Descargar'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Pagination page={page} total={filtered.length} perPage={perPage} onChange={setPage} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
