import { useEffect, useState } from 'react';
import { Award, Download, QrCode, CheckCircle, Shield, ArrowLeft, Share2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Breadcrumb, SkeletonCard } from '../components/Layout';
import { useToast } from '../components/Toast';
import type { Certificate } from '../types';

function downloadCertificate() {
  window.print();
}

async function shareCertificate(code: string, title: string, showToast: (m: string) => void) {
  const shareData = {
    title: `Certificado DGA — ${title}`,
    text: `Certificado de completación "${title}" — Código de verificación: ${code}`,
    url: `https://dga.gob.do/verificar?codigo=${code}`,
  };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
    } catch {
      /* usuario canceló el share nativo */
    }
    return;
  }
  try {
    await navigator.clipboard.writeText(`${shareData.text} — ${shareData.url}`);
    showToast('Enlace de verificación copiado al portapapeles');
  } catch {
    showToast('No se pudo copiar el enlace');
  }
}

/* ─── Demo certificates ──────────────────────────────────────────────────────── */
interface DemoCert {
  id: string;
  certificate_code: string;
  issued_at: string;
  score: number;
  course_title: string;
  course_area: string;
  duration_hours: number;
  department: string;
}

const DEMO_CERTS: DemoCert[] = [
  {
    id: 'cert-demo-1',
    certificate_code: 'DGA-2026-IND-00147',
    issued_at: '2026-06-10T14:30:00Z',
    score: 90,
    course_title: 'Inducción General DGA',
    course_area: 'Institucional',
    duration_hours: 8,
    department: 'Capacitación y Desarrollo Institucional',
  },
];

const DEMO_PENDING_COURSES = [
  'Aforo — Verificación Documental',
  'Aforo Técnico — Valoración',
  'Servicio al Contribuyente',
  'Despacho — Permisos y Documentación',
  'Exportación y Zonas Francas',
];

export default function Certificates() {
  const { isDemo, profile } = useAuth();
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(!isDemo);
  const [selectedReal, setSelectedReal] = useState<Certificate | null>(null);
  const [selectedDemo, setSelectedDemo] = useState<DemoCert | null>(null);

  useEffect(() => {
    if (isDemo) return;
    supabase
      .from('certificates')
      .select('*, course:courses(title,duration_hours,department:departments(name)), user:user_profiles(full_name)')
      .eq('is_revoked', false)
      .order('issued_at', { ascending: false })
      .then(({ data }) => {
        setCerts((data ?? []) as Certificate[]);
        setLoading(false);
      });
  }, [isDemo]);

  const isDetail = selectedReal !== null || selectedDemo !== null;

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <Breadcrumb
            items={
              isDetail
                ? [{ label: 'Certificados', onClick: () => { setSelectedReal(null); setSelectedDemo(null); } }, { label: 'Ver Certificado' }]
                : [{ label: 'Certificados' }]
            }
          />
          <h1 className="page-title mt-1">Mis Certificados</h1>
        </div>
        {isDetail && (
          <button onClick={() => { setSelectedReal(null); setSelectedDemo(null); }} className="btn btn-secondary btn-sm gap-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Volver
          </button>
        )}
      </div>

      <div className="p-5">
        {selectedDemo ? (
          <DemoCertViewer cert={selectedDemo} userName={profile?.full_name ?? 'Colaborador DGA'} />
        ) : selectedReal ? (
          <RealCertViewer cert={selectedReal} />
        ) : loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : isDemo ? (
          <div>
            <div className="rounded-xl bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-700/30 p-4 mb-5 flex items-start gap-3">
              <Award className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-0.5">
                  {DEMO_CERTS.length} certificado emitido
                </div>
                <div className="text-xs text-amber-700 dark:text-amber-400">
                  Los certificados DGA tienen validez institucional y pueden verificarse con el código único en el portal.
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {DEMO_CERTS.map((cert) => (
                <DemoCertCard key={cert.id} cert={cert} onClick={() => setSelectedDemo(cert)} />
              ))}
              {DEMO_PENDING_COURSES.map((title) => (
                <PendingCertCard key={title} courseTitle={title} />
              ))}
            </div>
          </div>
        ) : certs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {certs.map((cert) => {
              const course = cert.course as { title?: string; department?: { name?: string } } | undefined;
              return (
                <div key={cert.id} onClick={() => setSelectedReal(cert)} className="card-hover overflow-hidden cursor-pointer">
                  <div className="h-1 bg-gradient-to-r from-amber-400 to-amber-600" />
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
                        <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      </div>
                      <span className="badge badge-green flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Válido</span>
                    </div>
                    <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{course?.title ?? 'Curso'}</h4>
                    {course?.department?.name && <span className="badge badge-blue text-2xs">{course.department.name}</span>}
                    <div className="mt-3 pt-3 border-t border-slate-100 dark:border-dga-border-dark space-y-1 text-xs">
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>Código:</span>
                        <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{cert.certificate_code}</span>
                      </div>
                      <div className="flex justify-between text-slate-500 dark:text-slate-400">
                        <span>Emitido:</span>
                        <span>{new Date(cert.issued_at).toLocaleDateString('es-DO')}</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); setSelectedReal(cert); }}
                      className="btn btn-primary w-full mt-3 btn-sm gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" /> Ver certificado
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function DemoCertCard({ cert, onClick }: { cert: DemoCert; onClick: () => void }) {
  return (
    <div onClick={onClick} className="card-hover overflow-hidden cursor-pointer">
      <div className="h-1 bg-gradient-to-r from-amber-400 to-amber-600" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center">
            <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <span className="badge badge-green flex items-center gap-1"><CheckCircle className="w-3 h-3" /> Válido</span>
        </div>
        <h4 className="text-sm font-semibold text-slate-800 dark:text-slate-100 mb-1">{cert.course_title}</h4>
        <div className="flex items-center gap-2 mb-3">
          <span className="badge badge-blue text-2xs">{cert.course_area}</span>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">{cert.score}%</span>
        </div>
        <div className="space-y-1 text-xs border-t border-slate-100 dark:border-slate-700 pt-3">
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Código:</span>
            <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">{cert.certificate_code}</span>
          </div>
          <div className="flex justify-between text-slate-500 dark:text-slate-400">
            <span>Emitido:</span>
            <span>{new Date(cert.issued_at).toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
          </div>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); onClick(); }}
          className="btn btn-primary w-full mt-3 btn-sm gap-1.5"
        >
          <Download className="w-3.5 h-3.5" /> Ver certificado
        </button>
      </div>
    </div>
  );
}

function PendingCertCard({ courseTitle }: { courseTitle: string }) {
  return (
    <div className="card overflow-hidden opacity-55">
      <div className="h-1 bg-slate-200 dark:bg-slate-700" />
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-700 flex items-center justify-center">
            <Award className="w-5 h-5 text-slate-400 dark:text-slate-500" />
          </div>
          <span className="badge badge-gray">Pendiente</span>
        </div>
        <h4 className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{courseTitle}</h4>
        <p className="text-xs text-slate-400 dark:text-slate-500">Complete el curso y apruebe la evaluación con 80% para obtener este certificado.</p>
      </div>
    </div>
  );
}

function DemoCertViewer({ cert, userName }: { cert: DemoCert; userName: string }) {
  const { showToast, toast } = useToast();
  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      {toast}
      <div className="card overflow-hidden border-4 border-amber-200 dark:border-amber-700/40">
        <div className="bg-gradient-to-r from-dga-blue-dark to-dga-blue p-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-1">
            <Shield className="w-7 h-7 text-amber-300" />
            <div>
              <div className="text-white font-bold text-lg tracking-wide">Dirección General de Aduanas</div>
              <div className="text-blue-200/70 text-xs">República Dominicana · Ministerio de Hacienda</div>
            </div>
            <Shield className="w-7 h-7 text-amber-300" />
          </div>
          <div className="w-24 h-0.5 bg-amber-300/40 mx-auto mt-3" />
        </div>
        <div className="p-8 bg-white dark:bg-slate-900 text-center">
          <div className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-4">
            Certificado de Completación
          </div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">Otorgado a</div>
          <div className="text-2xl font-bold text-dga-blue dark:text-blue-400 mb-4">{userName}</div>
          <div className="text-sm text-slate-500 dark:text-slate-400 mb-1">
            por haber completado satisfactoriamente el curso
          </div>
          <div className="text-xl font-bold text-slate-800 dark:text-slate-100 py-4 border-y border-amber-200 dark:border-amber-700/30 my-4">
            {cert.course_title}
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-500 dark:text-slate-400 mb-6">
            <span>{cert.department}</span>
            <span>·</span>
            <span>{cert.duration_hours} horas</span>
            <span>·</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Puntuación: {cert.score}%</span>
          </div>
          <div className="flex items-start justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-center">
              <div className="text-xs text-slate-400 dark:text-slate-500 mb-1">Fecha de emisión</div>
              <div className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                {new Date(cert.issued_at).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center mx-auto mb-1 border border-slate-200 dark:border-slate-700">
                <QrCode className="w-9 h-9 text-slate-600 dark:text-slate-300" />
              </div>
              <div className="text-2xs text-slate-400 dark:text-slate-500">Verificar QR</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400 dark:text-slate-500 mb-1">Código único</div>
              <div className="text-sm font-mono font-bold text-dga-blue dark:text-blue-400">{cert.certificate_code}</div>
              <div className="text-2xs text-slate-400 dark:text-slate-500 mt-0.5">dga.gob.do/verificar</div>
            </div>
          </div>
        </div>
        <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-3 flex items-center justify-center gap-4 text-2xs text-slate-400 dark:text-slate-500 border-t border-slate-100 dark:border-slate-700">
          <span>Sistema de Capacitación DGA</span>
          <span>·</span>
          <span>Verificable electrónicamente</span>
          <span>·</span>
          <span>Documento digital oficial</span>
        </div>
      </div>
      <div className="mt-4 flex gap-3 justify-center no-print">
        <button onClick={downloadCertificate} className="btn btn-primary gap-2"><Download className="w-4 h-4" /> Descargar PDF</button>
        <button onClick={() => shareCertificate(cert.certificate_code, cert.course_title, showToast)} className="btn btn-secondary gap-2"><Share2 className="w-4 h-4" /> Compartir</button>
      </div>
    </div>
  );
}

function RealCertViewer({ cert }: { cert: Certificate }) {
  const course = cert.course as { title?: string; duration_hours?: number; department?: { name?: string } } | undefined;
  const user = cert.user as { full_name?: string } | undefined;
  const { showToast, toast } = useToast();
  return (
    <div className="max-w-2xl mx-auto animate-slide-up">
      {toast}
      <div className="card overflow-hidden border-4 border-amber-200 dark:border-amber-700/40">
        <div className="bg-gradient-to-r from-dga-blue-dark to-dga-blue p-6 text-center">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Shield className="w-7 h-7 text-amber-300" />
            <div>
              <div className="text-white font-bold text-lg">Dirección General de Aduanas</div>
              <div className="text-blue-200 text-xs">República Dominicana</div>
            </div>
          </div>
        </div>
        <div className="p-8 bg-white dark:bg-slate-900 text-center">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Certificado de Completación</div>
          <div className="text-sm text-slate-500 mb-2">Otorgado a</div>
          <div className="text-2xl font-bold text-dga-blue dark:text-blue-400 mb-2">{user?.full_name ?? 'Participante'}</div>
          <div className="text-sm text-slate-500 mb-1">por haber completado satisfactoriamente el curso</div>
          <div className="text-xl font-bold text-slate-800 dark:text-slate-100 py-4 border-y border-amber-200 dark:border-amber-700/30 my-4">
            {course?.title ?? 'Capacitación DGA'}
          </div>
          {course?.department?.name && (
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">Departamento: {course.department.name}</div>
          )}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="text-center">
              <div className="text-xs text-slate-400 mb-1">Fecha de emisión</div>
              <div className="text-sm font-medium text-slate-700 dark:text-slate-200">
                {new Date(cert.issued_at).toLocaleDateString('es-DO', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-slate-100 dark:bg-slate-800 rounded flex items-center justify-center mx-auto mb-1">
                <QrCode className="w-9 h-9 text-slate-600 dark:text-slate-300" />
              </div>
              <div className="text-2xs text-slate-400">Verificar QR</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-400 mb-1">Código único</div>
              <div className="text-sm font-mono font-bold text-dga-blue dark:text-blue-400">{cert.certificate_code}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-3 justify-center no-print">
        <button onClick={downloadCertificate} className="btn btn-primary gap-2"><Download className="w-4 h-4" /> Descargar PDF</button>
        <button onClick={() => shareCertificate(cert.certificate_code, course?.title ?? 'Capacitación DGA', showToast)} className="btn btn-secondary gap-2"><Share2 className="w-4 h-4" /> Compartir</button>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="card p-12 text-center max-w-md mx-auto">
      <Award className="w-14 h-14 text-slate-200 dark:text-slate-700 mx-auto mb-3" />
      <h3 className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Sin certificados aún</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Complete un curso con el puntaje requerido (80%) para recibir su certificado digital.
      </p>
    </div>
  );
}
