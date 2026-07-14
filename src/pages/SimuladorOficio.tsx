import { ArrowLeft, FileText, Info, Send, PenLine } from 'lucide-react';
import { Breadcrumb } from '../components/Layout';

/* ══════════════════════════════════════════════════════════════════════════
   SIMULADOR: APLICAR UN OFICIO — mockup estático
   Sin lógica de guardado/envío/validación. Solo muestra cómo luce el
   documento de oficio; los campos están deshabilitados a propósito.
══════════════════════════════════════════════════════════════════════════ */
export default function SimuladorOficio({ onBack }: { onBack?: () => void }) {
  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <button onClick={onBack} className="btn-ghost flex items-center gap-1.5 text-sm mb-2">
            <ArrowLeft className="w-4 h-4" /> Volver a Simuladores
          </button>
          <Breadcrumb items={[{ label: 'Simuladores', onClick: onBack }, { label: 'Aplicar un Oficio' }]} />
          <h1 className="page-title mt-1">Simulador: Aplicar un Oficio</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Vista previa del formulario de oficio institucional DGA.
          </p>
        </div>
      </div>

      <div className="p-5 max-w-3xl">
        {/* Aviso de vista previa */}
        <div className="alert alert-warn mb-4 flex items-start gap-2">
          <Info className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold">Vista previa — funcionalidad completa próximamente</div>
            <div className="text-sm mt-0.5">
              Este simulador muestra cómo luce un oficio institucional. Los campos están deshabilitados:
              todavía no permite guardar, enviar ni validar un oficio real.
            </div>
          </div>
        </div>

        {/* Documento de oficio */}
        <div className="card overflow-hidden">
          <div className="bg-gradient-to-r from-dga-blue to-dga-blue-light p-5 text-white flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-white/70 text-2xs uppercase tracking-wide font-medium">Dirección General de Aduanas</div>
              <div className="text-lg font-bold">Oficio Institucional</div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Número de oficio</label>
                <input className="form-input" value="OF-2026-000000" disabled />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha</label>
                <input type="date" className="form-input" value="2026-07-01" disabled />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Destinatario</label>
              <input className="form-input" placeholder="Nombre y cargo del destinatario" disabled />
            </div>

            <div className="form-group">
              <label className="form-label">Asunto</label>
              <input className="form-input" placeholder="Asunto del oficio" disabled />
            </div>

            <div className="form-group">
              <label className="form-label">Cuerpo del oficio</label>
              <textarea
                className="form-input"
                rows={7}
                disabled
                placeholder={
                  'Tengo a bien dirigirme a usted, de manera respetuosa, en ocasión de...\n\n' +
                  'Sin otro particular, quedo a la espera de su respuesta.\n\n' +
                  'Atentamente,'
                }
              />
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
              <label className="form-label flex items-center gap-1.5">
                <PenLine className="w-3.5 h-3.5" /> Firma
              </label>
              <div className="mt-2 h-16 rounded-lg border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500">
                Firma digital — disponible en la versión completa
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button className="btn btn-secondary btn-sm" disabled>Guardar borrador</button>
              <button className="btn btn-primary btn-sm gap-1.5" disabled>
                <Send className="w-3.5 h-3.5" /> Enviar oficio
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
