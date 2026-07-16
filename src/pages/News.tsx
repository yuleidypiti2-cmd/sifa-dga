import React, { useState } from 'react';
import { AlertTriangle, Info, CheckCircle, ChevronRight, Calendar, Tag, Image as ImageIcon, Newspaper, BookOpen, Clock } from 'lucide-react';
import { Breadcrumb } from '../components/Layout';
import { asset } from '../lib/media';

const DEMO_NEWS = [
  /* ── Comunicados oficiales reales — publicados por DGA / VUCE-RD junto a
     INDOCAL, INAZUCAR e IVF-RD, con foto pendiente de subir a public/news/. */
  {
    id: 10, priority: 'high', title: 'Recuerda: la importación de cascos para motociclistas es regulada por INDOCAL',
    content: 'La importación de cascos de protección para motociclistas es regulada por el Instituto Dominicano para la Calidad (INDOCAL), conforme a la Norma Técnica Dominicana No. 001-2025. Esta disposición, coordinada entre la Dirección General de Aduanas (DGA), la Ventanilla Única de Comercio Exterior (VUCE-RD) e INDOCAL, exige que todo casco importado cumpla con los requisitos de seguridad establecidos en la norma antes de su nacionalización. Rige desde el 1 de junio de 2026.',
    date: '2026-06-01', author: 'DGA · VUCE-RD · INDOCAL',
    tags: ['INDOCAL', 'Cascos', 'Norma Técnica 001-2025', 'VUCE-RD'],
    image: asset('/news/indocal-cascos.jpg'),
  },
  {
    id: 11, priority: 'urgent', title: 'Aviso importante: entró en vigor el Formulario de Importación de Azúcar bajo Contingente Arancelario',
    content: 'Ya entró en vigor el Formulario de Importación de Azúcar bajo Contingente Arancelario, aplicable a las importaciones de azúcar de caña y azúcar orgánica. La medida es coordinada entre la Dirección General de Aduanas (DGA), la Ventanilla Única de Comercio Exterior (VUCE-RD) y el Instituto Azucarero Dominicano (INAZUCAR), e integra el trámite del formulario dentro del proceso de despacho para las partidas correspondientes.',
    date: '2026-07-08', author: 'DGA · VUCE-RD · INAZUCAR',
    tags: ['Azúcar', 'Contingente Arancelario', 'INAZUCAR', 'VUCE-RD'],
    image: asset('/news/inazucar-formulario.jpg'),
  },
  {
    id: 12, priority: 'normal', title: 'DGA alcanza un nivel de cumplimiento de 100.9% en la recaudación de junio',
    content: 'La Dirección General de Aduanas alcanzó un nivel de cumplimiento de 100.9% en la recaudación correspondiente al mes de junio. En el primer semestre de 2026 la institución recaudó RD$129,236 millones, registrando un incremento de RD$3,290 millones y un crecimiento de 2.6% en comparación con el mismo período del año anterior — resultado del fortalecimiento de los controles y la facilitación del comercio en los principales puertos del país.',
    date: '2026-07-05', author: 'Dirección General de Aduanas',
    tags: ['Recaudación', 'Resultados', 'Junio 2026'],
    image: asset('/news/recaudacion-junio-2026.jpg'),
  },
  {
    id: 13, priority: 'high', title: 'Nuevo sistema IVF-RD: menos espera, más rapidez y seguridad para vehículos en admisión temporal',
    content: 'El Puerto de Santo Domingo será el punto de partida del nuevo sistema de Identificación Vehicular Fronteriza (IVF-RD), que optimiza la gestión de vehículos en régimen de admisión temporal sin transformación. El sistema promete menos tiempo de espera, mayor rapidez en los controles y más seguridad en el seguimiento de estos vehículos durante su permanencia en el territorio nacional.',
    date: '2026-07-12', author: 'DGA · IVF-RD',
    tags: ['IVF-RD', 'Vehículos', 'Admisión Temporal', 'Puerto Santo Domingo'],
    image: asset('/news/ivf-rd-vehiculos.jpg'),
    featured: true,
  },

  /* ── Comunicados de la plataforma (contenido de demostración) ── */
  {
    id: 1, priority: 'urgent', title: 'Circular DGA-2026-045: Actualización de Aranceles',
    content: 'Se comunica a todos los funcionarios de la DGA la actualización de las tasas arancelarias para los productos de la partida 8471 (equipos de informática) a partir del 1ro de julio de 2026. El nuevo arancel será del 3% para países con TLC y 20% para el resto. Se pide a todos los inspectores de Aforo aplicar la nueva tarifa desde el 1 de julio. Consultar el Arancel Nacional 2026 en la Biblioteca de Recursos para detalles por partida.',
    date: '2026-06-25', author: 'Dirección General',
    tags: ['Arancel', 'Circular', 'Urgente'],
  },
  {
    id: 2, priority: 'urgent', title: '¡Lanzamiento oficial: Plataforma de Formación Integral DGA!',
    content: 'Con gran satisfacción la Dirección General de Aduanas anuncia el lanzamiento oficial del Programa de Formación Integral en el Puerto Multimodal Caucedo. La plataforma digital de e-learning está ahora disponible para todos los colaboradores y contribuyentes. Cada colaborador debe completar el Módulo de Inducción General (Parte A) antes del 31 de julio de 2026 para obtener su habilitación formal. Los contribuyentes ya pueden acceder al Portal del Contribuyente con su RNC y cédula del representante.',
    date: '2026-06-28', author: 'Dirección General de Aduanas',
    tags: ['Plataforma', 'Lanzamiento', 'Inducción', 'Importante'],
  },
  {
    id: 3, priority: 'high', title: 'Capacitación obligatoria: Sistema SIGA 3.0',
    content: 'La Dirección de Tecnología informa que todos los inspectores deberán completar la capacitación del nuevo módulo SIGA 3.0 antes del 30 de julio. El curso está disponible en la plataforma de capacitación. Este sistema integra el registro de aforaciones, las verificaciones de valor y la gestión de expedientes de manera unificada. La migración desde SIGA 2.x es automática; sin embargo, es indispensable la capacitación para el correcto uso del nuevo módulo de riesgo.',
    date: '2026-06-20', author: 'Dpto. Tecnología',
    tags: ['SIGA', 'Capacitación', 'Sistemas'],
  },
  {
    id: 4, priority: 'high', title: 'Módulo de Inducción General disponible — Complete antes del 31 de julio',
    content: 'El Módulo de Inducción General DGA (Parte A) ya está disponible en la plataforma. Es de carácter obligatorio para todos los colaboradores que hayan ingresado en los últimos 12 meses. El módulo consta de 7 unidades: Bienvenida Institucional, Estructura Organizacional, Normativa Interna, Uso de Sistemas, Cultura Institucional, Seguridad del Puerto y Recorrido Virtual. Al aprobarlo con 80% o más, su estado cambiará a "Habilitado" y se emitirá su certificado digital de inducción.',
    date: '2026-06-18', author: 'Capacitación y Desarrollo',
    tags: ['Inducción', 'Obligatorio', 'Habilitación'],
  },
  {
    id: 5, priority: 'normal', title: 'DR-CAFTA 2026: Actualizaciones a reglas de origen para textiles',
    content: 'El Ministerio de Industria y Comercio notifica cambios en las reglas de origen bajo el DR-CAFTA para productos textiles (capítulos 50-63 del SA). Estos cambios afectan el criterio de transformación sustancial aplicable a exportaciones hacia Estados Unidos. Los inspectores de Aforo Técnico y Exportación deben revisar el módulo "Normativa DGA Vigente" en la Biblioteca para los detalles técnicos actualizados.',
    date: '2026-06-15', author: 'Valoración y Origen',
    tags: ['DR-CAFTA', 'Textiles', 'Origen', 'Exportación'],
  },
  {
    id: 6, priority: 'high', title: 'Ley 155-17: Refuerzo en controles antilavado en operaciones aduaneras',
    content: 'En cumplimiento de la Ley 155-17 sobre lavado de activos y financiamiento al terrorismo, la DGA refuerza los controles en operaciones con valores declarados superiores a USD 10,000. Todos los expedientes que involucren transferencias internacionales por montos significativos deberán incluir declaración de origen de fondos. El área de Despacho actualizará su simulación de checklist para incluir estos requisitos. Se recomienda completar el módulo de Despacho en la plataforma antes del 15 de julio.',
    date: '2026-06-10', author: 'Cumplimiento y Control Interno',
    tags: ['Ley 155-17', 'Antilavado', 'Despacho', 'Control'],
  },
  {
    id: 7, priority: 'normal', title: 'Resultados: Torneo Interno de Conocimientos Aduanales',
    content: 'Se dan a conocer los resultados del primer torneo interno de conocimientos aduanales. Felicitamos a los participantes de los departamentos de Aforo y Despacho por sus excelentes resultados. El área de Aforo obtuvo el primer lugar con un promedio de 92%, seguida por Despacho con 88%. Este torneo forma parte del programa de gamificación de la nueva plataforma de formación.',
    date: '2026-06-05', author: 'Recursos Humanos',
    tags: ['Reconocimiento', 'Concurso', 'Gamificación'],
  },
  {
    id: 8, priority: 'normal', title: 'Portal del Contribuyente: Guía de acceso inicial',
    content: 'Los importadores y exportadores que operan en el Puerto Multimodal Caucedo ya pueden acceder al Portal del Contribuyente. Para ingresar, utilice el RNC de su empresa como usuario y la cédula del representante legal como contraseña inicial. Una vez dentro, podrá cambiar su contraseña desde el perfil. Los módulos disponibles son: Procedimientos de Despacho, Documentación Correcta, Normativa DGA Vigente y Uso de la Plataforma. Cualquier consulta puede dirigirla al área de Servicio al Contribuyente.',
    date: '2026-05-28', author: 'Servicio al Contribuyente',
    tags: ['Contribuyente', 'Portal', 'Acceso', 'RNC'],
  },
  {
    id: 9, priority: 'normal', title: 'Mantenimiento programado del sistema – Sábado 28',
    content: 'Se informa que el sistema institucional estará en mantenimiento el sábado 28 de junio de 11:00 PM a 3:00 AM del domingo. Durante este período algunos módulos pueden estar no disponibles.',
    date: '2026-06-10', author: 'Soporte Técnico',
    tags: ['Mantenimiento', 'Sistema'],
  },
];

/* ─── Suplemento de lectura — artículos largos de contexto/formación, aparte
   de las noticias breves. No tienen prioridad ni foto: se leen como una nota
   de fondo dentro del mismo periódico digital. ──────────────────────────── */
const READING_ARTICLES = [
  {
    id: 'l1', category: 'Normativa', readMinutes: 4,
    title: '¿Qué es una Norma Técnica Dominicana y por qué la exige la aduana?',
    dek: 'Entendiendo el rol de INDOCAL en el control de calidad de las mercancías importadas.',
    content: 'Una Norma Técnica Dominicana (NORDOM) es un documento oficial, elaborado y aprobado por el Instituto Dominicano para la Calidad (INDOCAL), que establece los requisitos mínimos de seguridad, desempeño o calidad que debe cumplir un producto para poder comercializarse en el país. En el caso de las importaciones, estas normas se traducen en un requisito de admisibilidad adicional al puramente arancelario: la mercancía no solo debe pagar el impuesto correspondiente, sino demostrar que cumple con la norma técnica aplicable a su categoría.\n\nPara la Dirección General de Aduanas, esto significa coordinar el despacho con la entidad reguladora — en el caso de los cascos de protección para motociclistas, INDOCAL — a través de la Ventanilla Única de Comercio Exterior (VUCE-RD). El importador tramita el permiso o certificado correspondiente en VUCE-RD, y la DGA valida ese requisito antes de autorizar el levante de la mercancía. Un inspector de Aforo que detecte una partida sujeta a norma técnica sin el respaldo correspondiente debe retener el expediente y remitirlo a Servicio al Contribuyente para que el importador regularice su situación.\n\nEste mecanismo protege al consumidor final — en el caso de los cascos, literalmente su seguridad — y evita que mercancía sub-estándar ingrese al mercado dominicano por la vía de una simple omisión documental.',
    tags: ['INDOCAL', 'NORDOM', 'Admisibilidad'],
  },
  {
    id: 'l2', category: 'Comercio Exterior', readMinutes: 5,
    title: 'Contingentes arancelarios: qué son y cómo se administran en República Dominicana',
    dek: 'El caso del azúcar bajo DR-CAFTA, explicado para el día a día del inspector de Aforo.',
    content: 'Un contingente arancelario es un mecanismo comercial que permite importar una cantidad determinada de un producto durante un período de tiempo, aplicando una tasa arancelaria preferencial (generalmente reducida o cero) solo hasta agotar ese volumen. Una vez superado el contingente, cualquier importación adicional del mismo producto paga el arancel general, que suele ser considerablemente más alto.\n\nEl azúcar es uno de los productos más sensibles bajo este esquema en el marco del DR-CAFTA. República Dominicana administra un contingente arancelario para las importaciones de azúcar de caña y azúcar orgánica, coordinado entre la Dirección General de Aduanas, la Ventanilla Única de Comercio Exterior (VUCE-RD) y el Instituto Azucarero Dominicano (INAZUCAR), entidad responsable de verificar el cupo disponible y autorizar cada importación dentro del contingente vigente.\n\nCon la entrada en vigor del Formulario de Importación de Azúcar bajo Contingente Arancelario, el trámite ante INAZUCAR queda formalmente integrado al expediente de despacho: el importador debe presentar el formulario aprobado antes de que la DGA autorice el levante. Para el inspector, esto se traduce en un punto de control adicional específico de la partida arancelaria del azúcar — un expediente sin el formulario correspondiente no debe avanzar en el proceso.',
    tags: ['Contingente Arancelario', 'INAZUCAR', 'DR-CAFTA'],
  },
  {
    id: 'l3', category: 'Sistemas', readMinutes: 3,
    title: 'La VUCE-RD: un solo trámite, múltiples entidades',
    dek: 'Cómo la Ventanilla Única de Comercio Exterior simplifica los permisos que antes tomaban semanas.',
    content: 'Antes de la Ventanilla Única de Comercio Exterior (VUCE-RD), un importador que necesitara permisos de varias entidades — Sanidad, Agricultura, INDOCAL, INAZUCAR, entre otras — debía tramitarlos por separado, cada uno con su propio proceso, formulario y tiempos de respuesta. La VUCE-RD centraliza todos esos trámites en una sola plataforma digital: el importador presenta su solicitud una vez, y el sistema la enruta automáticamente a la entidad reguladora correspondiente según el tipo de mercancía.\n\nPara la DGA, la VUCE-RD es la fuente de verdad sobre si un expediente cuenta con los permisos no arancelarios requeridos. Cuando un inspector de Aforo consulta una declaración sujeta a permiso — ya sea un casco de protección regulado por INDOCAL o un cupo de azúcar administrado por INAZUCAR — el estado de esa autorización se refleja directamente en el expediente, sin necesidad de solicitar el documento físico al importador.\n\nEntender qué entidad regula cada tipo de mercancía, y confirmar que su autorización esté presente en VUCE-RD antes del levante, es hoy parte esencial del trabajo de verificación documental.',
    tags: ['VUCE-RD', 'Permisos', 'Ventanilla Única'],
  },
];

const priorityConfig: Record<string, { badge: string; icon: React.ElementType }> = {
  urgent:  { badge: 'badge-red',    icon: AlertTriangle },
  high:    { badge: 'badge-yellow', icon: Info },
  normal:  { badge: 'badge-gray',   icon: CheckCircle },
};
const priorityLabel: Record<string, string> = { urgent: 'Urgente', high: 'Importante', normal: 'Informativo' };

function formatEdition(dateStr: string) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('es-DO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

/* ─── Imagen de artículo — si la foto real todavía no está en public/news/,
   cae a una placa con ícono en vez de romper el layout. ────────────────── */
function ArticleImage({ src, alt, className }: { src?: string; alt: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (!src || broken) {
    return (
      <div className={`${className} flex items-center justify-center bg-gradient-to-br from-dga-navy2 to-dga-navy4 text-white/30`}>
        <ImageIcon className="w-8 h-8" />
      </div>
    );
  }
  return <img src={src} alt={alt} className={className} onError={() => setBroken(true)} />;
}

type NewsArticle = typeof DEMO_NEWS[0];
type ReadingArticle = typeof READING_ARTICLES[0];

export default function News() {
  const [selected, setSelected] = useState<NewsArticle | null>(null);
  const [selectedReading, setSelectedReading] = useState<ReadingArticle | null>(null);
  const [filter, setFilter] = useState('');

  const filtered = DEMO_NEWS.filter((n) =>
    !filter || n.priority === filter || n.tags.some((t) => t.toLowerCase().includes(filter.toLowerCase())) ||
    n.title.toLowerCase().includes(filter.toLowerCase())
  );

  const lead = filtered.find((n) => n.featured) ?? filtered[0];
  const rest = filtered.filter((n) => n.id !== lead?.id);

  const goHome = () => { setSelected(null); setSelectedReading(null); };

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb items={[{ label: 'Inicio', onClick: goHome }, { label: 'Noticias' }]} />
          <h1 className="page-title mt-1">Noticias y Comunicados</h1>
        </div>
      </div>

      <div className="p-5">
        {selected ? (
          /* ═══════════════ Vista de artículo de noticia ═══════════════ */
          <div className="max-w-3xl mx-auto animate-slide-up">
            <button onClick={() => setSelected(null)} className="btn btn-ghost btn-sm gap-1.5 mb-4">
              ← Volver al periódico
            </button>
            <article className="card overflow-hidden">
              <ArticleImage src={selected.image} alt={selected.title} className="w-full h-64 object-cover" />
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className={`badge ${priorityConfig[selected.priority]?.badge ?? 'badge-gray'}`}>
                    {priorityLabel[selected.priority]}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {selected.date}
                  </span>
                </div>
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2 leading-tight">
                  {selected.title}
                </h2>
                <div className="text-xs text-slate-500 dark:text-slate-400 mb-5 pb-5 border-b border-dga-border dark:border-dga-border-dark">
                  Por: {selected.author}
                </div>
                <p className="font-serif text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed first-letter:text-4xl first-letter:font-bold first-letter:mr-1 first-letter:float-left first-letter:leading-[0.9] first-letter:text-dga-blue dark:first-letter:text-dga-blue-light">
                  {selected.content}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-6 pt-4 border-t border-dga-border dark:border-dga-border-dark">
                  {selected.tags.map((tag) => (
                    <span key={tag} className="badge badge-blue flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" />{tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        ) : selectedReading ? (
          /* ═══════════════ Vista de artículo de lectura ═══════════════ */
          <div className="max-w-3xl mx-auto animate-slide-up">
            <button onClick={() => setSelectedReading(null)} className="btn btn-ghost btn-sm gap-1.5 mb-4">
              ← Volver al periódico
            </button>
            <article className="card overflow-hidden">
              <div className="p-6 md:p-8">
                <div className="flex items-center gap-2 mb-3">
                  <span className="badge badge-navy flex items-center gap-1">
                    <BookOpen className="w-2.5 h-2.5" /> {selectedReading.category}
                  </span>
                  <span className="text-xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {selectedReading.readMinutes} min de lectura
                  </span>
                </div>
                <h2 className="font-serif text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 mb-2 leading-tight">
                  {selectedReading.title}
                </h2>
                <p className="text-sm italic text-slate-500 dark:text-slate-400 mb-5 pb-5 border-b border-dga-border dark:border-dga-border-dark">
                  {selectedReading.dek}
                </p>
                {selectedReading.content.split('\n\n').map((para, i) => (
                  <p
                    key={i}
                    className={`font-serif text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed mb-4 last:mb-0 ${
                      i === 0 ? 'first-letter:text-4xl first-letter:font-bold first-letter:mr-1 first-letter:float-left first-letter:leading-[0.9] first-letter:text-dga-blue dark:first-letter:text-dga-blue-light' : ''
                    }`}
                  >
                    {para}
                  </p>
                ))}
                <div className="flex flex-wrap gap-1.5 mt-6 pt-4 border-t border-dga-border dark:border-dga-border-dark">
                  {selectedReading.tags.map((tag) => (
                    <span key={tag} className="badge badge-blue flex items-center gap-1">
                      <Tag className="w-2.5 h-2.5" />{tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          </div>
        ) : (
          /* ═══════════════ Portada del periódico digital ═══════════════ */
          <div className="space-y-6">
            {/* ── Cabecera tipo diario ── */}
            <div className="text-center border-b-4 border-dga-blue dark:border-dga-blue-light pb-4">
              <div className="flex items-center justify-center gap-2 text-2xs uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-1">
                <Newspaper className="w-3.5 h-3.5" /> Edición Digital · Dirección General de Aduanas
              </div>
              <h2 className="font-serif text-4xl md:text-5xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                SIFA Informa
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 capitalize">
                {formatEdition(new Date().toISOString().slice(0, 10))}
              </p>
            </div>

            {/* ── Filtros / secciones ── */}
            <div className="flex flex-wrap gap-2 items-center justify-center">
              {[
                { label: 'Todas', val: '' },
                { label: 'Urgente', val: 'urgent' },
                { label: 'Importante', val: 'high' },
                { label: 'Informativo', val: 'normal' },
              ].map((f) => (
                <button
                  key={f.val}
                  onClick={() => setFilter(f.val)}
                  className={`btn btn-sm ${filter === f.val ? 'btn-primary' : 'btn-secondary'}`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {lead && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* ── Nota principal (portada) ── */}
                <div
                  onClick={() => setSelected(lead)}
                  className="lg:col-span-8 card-hover overflow-hidden cursor-pointer group"
                >
                  <ArticleImage
                    src={lead.image}
                    alt={lead.title}
                    className="w-full h-72 object-cover group-hover:opacity-95 transition-opacity"
                  />
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-2">
                      <span className={`badge ${priorityConfig[lead.priority]?.badge ?? 'badge-gray'}`}>
                        {priorityLabel[lead.priority]}
                      </span>
                      <span className="text-2xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Calendar className="w-3 h-3" /> {lead.date}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl md:text-3xl font-bold text-slate-800 dark:text-slate-100 leading-tight mb-2">
                      {lead.title}
                    </h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 line-clamp-3">{lead.content}</p>
                  </div>
                </div>

                {/* ── Columna lateral — últimas noticias ── */}
                <aside className="lg:col-span-4 card divide-y divide-dga-border dark:divide-dga-border-dark overflow-hidden">
                  <div className="px-4 py-3 bg-dga-blue-muted dark:bg-dga-blue-hover">
                    <span className="text-xs font-bold uppercase tracking-wider text-dga-blue dark:text-dga-blue-light">
                      Últimas noticias
                    </span>
                  </div>
                  {rest.slice(0, 5).map((news) => (
                    <button
                      key={news.id}
                      onClick={() => setSelected(news)}
                      className="w-full text-left px-4 py-3 flex items-start gap-2 hover:bg-dga-blue-hover transition-colors"
                    >
                      <span className={`badge ${priorityConfig[news.priority]?.badge ?? 'badge-gray'} !text-[10px] !px-1.5 mt-0.5 flex-shrink-0`}>
                        {priorityLabel[news.priority]}
                      </span>
                      <span className="text-xs font-medium text-slate-700 dark:text-slate-300 leading-snug line-clamp-2">
                        {news.title}
                      </span>
                    </button>
                  ))}
                </aside>
              </div>
            )}

            {/* ── Cuadrícula tipo columnas de diario ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-6 pt-2 border-t border-dga-border dark:border-dga-border-dark">
              {rest.map((news) => {
                const { badge, icon: Icon } = priorityConfig[news.priority] ?? priorityConfig.normal;
                return (
                  <article
                    key={news.id}
                    onClick={() => setSelected(news)}
                    className="cursor-pointer group pt-5 first:pt-0 md:pt-0 border-t md:border-t-0 border-dga-border dark:border-dga-border-dark md:pr-6 md:[&:not(:nth-child(3n))]:border-r md:border-dga-border md:dark:border-dga-border-dark"
                  >
                    {news.image ? (
                      <ArticleImage
                        src={news.image}
                        alt={news.title}
                        className="w-full h-36 object-cover rounded-lg mb-3 group-hover:opacity-90 transition-opacity"
                      />
                    ) : (
                      <div className="flex items-center gap-1.5 mb-2">
                        <Icon className="w-3.5 h-3.5 text-slate-400" />
                        <span className="text-2xs uppercase tracking-wider text-slate-400 dark:text-slate-500">Comunicado</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className={`badge ${badge}`}>{priorityLabel[news.priority]}</span>
                      <span className="text-2xs text-slate-400 dark:text-slate-500">{news.date}</span>
                    </div>
                    <h3 className="font-serif text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mb-1.5 group-hover:text-dga-blue dark:group-hover:text-dga-blue-light transition-colors">
                      {news.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-2">{news.content}</p>
                    <span className="text-2xs font-semibold text-dga-blue dark:text-dga-blue-light inline-flex items-center gap-0.5">
                      Leer más <ChevronRight className="w-3 h-3" />
                    </span>
                  </article>
                );
              })}
            </div>

            {/* ── Suplemento de lectura ── */}
            <div className="pt-4 border-t-4 border-dga-blue dark:border-dga-blue-light">
              <div className="flex items-center gap-2 mb-4">
                <BookOpen className="w-4 h-4 text-dga-blue dark:text-dga-blue-light" />
                <h3 className="font-serif text-xl font-bold text-slate-800 dark:text-slate-100">Para Leer con Calma</h3>
                <span className="text-2xs uppercase tracking-widest text-slate-400 dark:text-slate-500">Suplemento de contexto y formación</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {READING_ARTICLES.map((art) => (
                  <article
                    key={art.id}
                    onClick={() => setSelectedReading(art)}
                    className="card-hover p-5 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="badge badge-navy">{art.category}</span>
                      <span className="text-2xs text-slate-400 dark:text-slate-500 flex items-center gap-1">
                        <Clock className="w-3 h-3" /> {art.readMinutes} min
                      </span>
                    </div>
                    <h4 className="font-serif text-base font-bold text-slate-800 dark:text-slate-100 leading-snug mb-1.5 group-hover:text-dga-blue dark:group-hover:text-dga-blue-light transition-colors">
                      {art.title}
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 mb-2">{art.dek}</p>
                    <span className="text-2xs font-semibold text-dga-blue dark:text-dga-blue-light inline-flex items-center gap-0.5">
                      Leer artículo <ChevronRight className="w-3 h-3" />
                    </span>
                  </article>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
