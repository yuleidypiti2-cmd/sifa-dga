import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, AlertCircle, Hash, Users, GraduationCap, BarChart2, Award, Library, ArrowLeft } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { asset } from '../lib/media';

type Mode = 'login' | 'signup';

/* ─── accesos informativos de la franja verde (Estado 1 — decorativos) ─── */
const INFO_CARDS = [
  { icon: GraduationCap, title: 'SIMULADOR',       desc: 'Aprende en un entorno real y seguro' },
  { icon: BarChart2,      title: 'MÓDULOS',         desc: 'Recorre cada etapa del proceso aduanero' },
  { icon: Award,          title: 'CERTIFICACIONES', desc: 'Demuestra tu conocimiento y avanza de nivel' },
  { icon: Library,        title: 'BIBLIOTECA',      desc: 'Accede a recursos y normativas actualizadas' },
];

/* ─── estadísticas — quedaron fuera del rediseño, se muestran compactas sobre el footer ─── */
const STATS = [
  { label: 'Cursos activos',        value: '24'     },
  { label: 'Usuarios capacitados',  value: '1,847'  },
  { label: 'Certificados emitidos', value: '5,230'  },
  { label: 'Horas de capacitación', value: '18,450' },
];

/* ─── badge circular del contenedor DGA — va arriba del logo SIFA, como en
   la portada oficial de referencia ─────────────────────────────────────── */
function DgaContainerBadge({ size = 120 }: { size?: number | string }) {
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      {/* delineado — arco azul parcial sobre un aro blanco, como en la portada oficial */}
      <svg viewBox="0 0 100 100" style={{ position: 'absolute', inset: -7, width: 'calc(100% + 14px)', height: 'calc(100% + 14px)', pointerEvents: 'none' }}>
        <circle cx="50" cy="50" r="47" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="3.5" />
        <circle
          cx="50" cy="50" r="47" fill="none"
          stroke="#2563eb" strokeWidth="4" strokeLinecap="round"
          strokeDasharray="90 205" strokeDashoffset="-103"
        />
      </svg>
      <div style={{
        width: '100%', height: '100%', borderRadius: '50%',
        background: '#fff', padding: 4,
        boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <img
          src={asset('/sifa-logo-container.jpeg')}
          alt="Contenedor DGA"
          style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
        />
      </div>
    </div>
  );
}

/* ─── quita el fondo oscuro del PNG recortando por luminancia — no hay una
   versión del logo con canal alfa real, así que se procesa una vez en el
   navegador (canvas) y se cachea como data URL. Sirve para usarlo sobre
   fondos claros sin la placa oscura sólida. ─────────────────────────────── */
function useChromaKeyedLogo(src: string, darkThreshold = 14, softThreshold = 34): string | null {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!src) { setUrl(null); return; }
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imgData.data;
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (lum <= darkThreshold) {
          d[i + 3] = 0;
        } else if (lum < softThreshold) {
          d[i + 3] = Math.round(d[i + 3] * (lum - darkThreshold) / (softThreshold - darkThreshold));
        }
      }
      ctx.putImageData(imgData, 0, 0);
      if (!cancelled) setUrl(canvas.toDataURL('image/png'));
    };
    img.src = src;
    return () => { cancelled = true; };
  }, [src, darkThreshold, softThreshold]);
  return url;
}

/* ─── logo SIFA — imagen completa (ícono + wordmark + subtítulo) ───────────
   `blend`: usa mix-blend-mode "screen" para que el fondo oscuro del PNG se
   funda con el fondo oscuro de la página — pensado para fondos oscuros/de
   color (con blanco, "screen" lava todo a blanco y el logo desaparece).
   Sin `blend`, recorta el fondo oscuro por luminancia (useChromaKeyedLogo)
   y se muestra sin placa — para usarse sobre fondos claros. ────────────── */
function SifaLogoBadge({ width = 340, padding = '18px 28px', blend = false }: { width?: number | string; padding?: string; blend?: boolean }) {
  const cutoutSrc = useChromaKeyedLogo(blend ? '' : asset('/sifa-logo-full.png'));
  if (blend) {
    return (
      <img
        src={asset('/sifa-logo-full.png')}
        alt="SIFA — Sistema Integral de Formación Aduanera"
        style={{ width, maxWidth: '80vw', height: 'auto', display: 'block', mixBlendMode: 'screen' }}
      />
    );
  }
  return (
    <div style={{ padding, display: 'inline-flex' }}>
      <img
        src={cutoutSrc ?? asset('/sifa-logo-full.png')}
        alt="SIFA — Sistema Integral de Formación Aduanera"
        style={{ width, maxWidth: '80vw', height: 'auto', display: 'block' }}
      />
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   ESTADO 1 — Landing inicial
══════════════════════════════════════════════════════════════════════════ */
function LandingView({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="flex-1 flex flex-col animate-fade-in">
      {/* ── Bloque superior centrado ── */}
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6" style={{ paddingBottom: 24 }}>
        <DgaContainerBadge size="clamp(96px, 9vw, 168px)" />
        <div style={{ marginTop: 'clamp(-56px, -4.5vw, -28px)' }}>
          <SifaLogoBadge width="clamp(260px, 22vw, 480px)" blend />
        </div>

        {/* Línea decorativa con punto naranja */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: 'clamp(-20px, -1.5vw, -6px) 0 18px', width: 'clamp(180px, 16vw, 280px)' }}>
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4))' }} />
          <div style={{ width: 7, height: 7, borderRadius: '50%', flexShrink: 0, background: '#f59e0b', boxShadow: '0 0 10px rgba(245,158,11,0.75)' }} />
          <div style={{ flex: 1, height: 1, background: 'linear-gradient(90deg, rgba(255,255,255,0.4), transparent)' }} />
        </div>

        <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, margin: '0 0 28px' }}>
          Dirección General de Aduanas
        </p>

        {/* Botón único — Colaboradores */}
        <button
          type="button"
          onClick={onEnter}
          style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '13px 30px', borderRadius: 999,
            border: '1.5px solid rgba(255,255,255,0.55)',
            background: 'transparent', color: '#fff',
            fontSize: 14, fontWeight: 700, cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; e.currentTarget.style.borderColor = '#cfe6b0'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.55)'; }}
        >
          <Users style={{ width: 17, height: 17 }} />
          Colaboradores
        </button>
      </div>

      {/* ── Franja verde inferior — 4 accesos decorativos + footer ── */}
      <div className="px-6 pb-7" style={{ paddingTop: 'clamp(60px, 9vh, 140px)' }}>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto w-full">
          {INFO_CARDS.map((c) => (
            <div key={c.title} style={{ textAlign: 'center' }}>
              <div style={{
                width: 'clamp(60px, 5.5vw, 84px)', height: 'clamp(60px, 5.5vw, 84px)', margin: '0 auto 14px', borderRadius: '50%',
                background: 'rgba(255,255,255,0.20)', border: '2px solid rgba(255,255,255,0.35)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <c.icon style={{ width: '44%', height: '44%', color: '#fff' }} />
              </div>
              <div style={{ color: '#fff', fontWeight: 800, fontSize: 14.5, letterSpacing: '0.6px', marginBottom: 6 }}>
                {c.title}
              </div>
              <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.45 }}>
                {c.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Estadísticas — compactas, una sola línea */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2" style={{ marginTop: 26 }}>
          {STATS.map((s) => (
            <div key={s.label} style={{ textAlign: 'center' }}>
              <span style={{ color: '#fff', fontWeight: 800, fontSize: 18 }}>{s.value}</span>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginLeft: 6 }}>{s.label}</span>
            </div>
          ))}
        </div>

        <div style={{ textAlign: 'center', marginTop: 20, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.2)' }}>
          <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, fontWeight: 700, letterSpacing: '3px' }}>
            FORMACIÓN · TECNOLOGÍA · SERVICIO
          </span>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   COMPONENTE PRINCIPAL
══════════════════════════════════════════════════════════════════════════ */
export default function AuthPage() {
  /* ─── Estado 1 (landing) vs Estado 2 (formulario) ─── */
  const [showLogin, setShowLogin] = useState(false);

  /* ─── state del formulario (sin cambios — solo flujo de Colaborador) ─── */
  const [mode, setMode]               = useState<Mode>('login');
  const [employeeCode, setEmployeeCode] = useState('');
  const [password, setPassword]       = useState('');
  const [fullName, setFullName]       = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]             = useState('');
  const [loading, setLoading]         = useState(false);
  const { signIn, signUp }            = useAuth();

  const enterDemo = async () => {
    setLoading(true);
    await signIn('DGA-2026-0042@aduanas.gob.do', 'demo1234');
    setLoading(false);
  };

  /* ─── lógica de auth — solo flujo de Colaborador (sin cambios) ─── */
  const buildCredentials = () => {
    const raw = employeeCode.trim();
    const isDemo = /^DGA-/i.test(raw) || raw === '';
    const email = isDemo
      ? `${raw || 'demo'}@aduanas.gob.do`
      : `${raw.toLowerCase().replace(/\s+/g, '.')}@aduanas.gob.do`;
    return { email, password };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { email, password: pw } = buildCredentials();
    if (mode === 'login') {
      const { error: err } = await signIn(email, pw);
      if (err) setError(err);
    } else {
      const name = fullName.trim();
      if (!name) { setError('El nombre es requerido'); setLoading(false); return; }
      const { error: err } = await signUp(email, pw, name, 'collaborator');
      if (err) setError(err);
    }
    setLoading(false);
  };

  /* ─── render ─── */
  return (
    <div className="min-h-screen relative overflow-hidden" style={{
      background: [
        'radial-gradient(1200px 600px at 80% 110%, #14365f 0%, transparent 55%)',
        'radial-gradient(900px 500px at -10% -10%, #16431f 0%, transparent 50%)',
        'linear-gradient(160deg, #0a2a30 0%, #0a2142 55%, #081a33 100%)',
      ].join(','),
    }}>

      {/* ── textura de puntos ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: 'radial-gradient(rgba(255,255,255,0.045) 1px, transparent 1px)',
        backgroundSize: '22px 22px',
        WebkitMaskImage: 'linear-gradient(315deg, rgba(0,0,0,0.55) 0%, transparent 42%)',
        maskImage:        'linear-gradient(315deg, rgba(0,0,0,0.55) 0%, transparent 42%)',
      }} />

      {/* ── franja verde diagonal (arriba) ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: 'linear-gradient(135deg, #6aa524, #3c611a)',
        clipPath: 'polygon(0 0%, 100% 0%, 100% 58%, 0 36%)',
      }} />

      {/* ── cinta diagonal — acento brillante ── */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: '#7cb518',
        clipPath: 'polygon(0 36%, 100% 58%, 100% 62%, 0 40%)',
      }} />

      {/* ══════════════════════════════════════════════
          CONTENIDO — Estado 1 (landing) / Estado 2 (login)
      ══════════════════════════════════════════════ */}
      <div className="relative z-10 min-h-screen flex flex-col">
        {!showLogin ? (
          <LandingView onEnter={() => setShowLogin(true)} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 animate-fade-in">

            {/* ── Tarjeta flotante ── */}
            <div style={{
              background: 'linear-gradient(180deg, #fbfcfd 0%, #f0f4f7 100%)',
              borderRadius: 20,
              boxShadow: '0 32px 64px -12px rgba(0,0,0,0.60), 0 0 0 1px rgba(255,255,255,0.12)',
              width: '100%', maxWidth: 400,
              padding: '32px 32px 36px',
              color: '#14233f',
              position: 'relative',
            }}>

              {/* Volver al Estado 1 */}
              <button
                type="button"
                onClick={() => setShowLogin(false)}
                title="Volver"
                style={{
                  position: 'absolute', top: 18, left: 18,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  width: 30, height: 30, borderRadius: '50%',
                  border: 'none', background: '#eef2f5', color: '#5b6b7e',
                  cursor: 'pointer', transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = '#dfe7ee'; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = '#eef2f5'; }}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              {/* Logo en tarjeta — siempre visible */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 22 }}>
                <SifaLogoBadge width={180} padding="10px 16px" />
              </div>

              {/* Encabezado del formulario */}
              <h2 style={{ fontSize: 20, fontWeight: 800, color: '#14233f', margin: '0 0 4px' }}>
                {mode === 'login' ? 'Acceso al Sistema' : 'Crear Cuenta'}
              </h2>
              <p style={{ fontSize: 13, color: '#5b6b7e', margin: '0 0 20px', lineHeight: 1.5 }}>
                {mode === 'login'
                  ? 'Ingrese sus credenciales institucionales'
                  : 'Complete el formulario para registrarse'}
              </p>

              {/* ── Campos del formulario — solo flujo de Colaborador ── */}
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

                {/* Campo sólo en signup */}
                {mode === 'signup' && (
                  <div className="form-group">
                    <label className="form-label">Nombre Completo</label>
                    <input className="form-input" type="text" placeholder="Ej. Juan Rodríguez Pérez"
                      value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                  </div>
                )}

                {/* Código de Empleado */}
                <div className="form-group">
                  <label className="form-label">Código de Empleado</label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none"
                      style={{ color: '#9fb0c2' }} />
                    <input className="form-input pl-9" type="text" placeholder="Ej. DGA-2026-0042"
                      value={employeeCode} onChange={(e) => setEmployeeCode(e.target.value)} required />
                  </div>
                  {mode === 'login' && (
                    <p style={{ fontSize: '0.65rem', color: '#9fb0c2', marginTop: 4 }}>
                      Modo demo: ingrese cualquier código con prefijo DGA-
                    </p>
                  )}
                </div>

                {/* Contraseña Institucional */}
                <div className="form-group">
                  <label className="form-label">Contraseña Institucional</label>
                  <div className="relative">
                    <input className="form-input pr-10" type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••" value={password}
                      onChange={(e) => setPassword(e.target.value)} required minLength={6} />
                    <button type="button" tabIndex={-1}
                      className="absolute right-3 top-1/2 -translate-y-1/2"
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: '#9fb0c2' }}
                      onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div className="alert alert-error">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Botón de envío */}
                <button type="submit" disabled={loading} className="btn btn-primary w-full justify-center py-2.5">
                  {loading && (
                    <svg className="animate-spin-slow w-4 h-4" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                  )}
                  {mode === 'login' ? 'Ingresar al Sistema' : 'Crear Cuenta'}
                </button>
              </form>

              {/* Acceso demo rápido */}
              {mode === 'login' && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                    <div style={{ flex: 1, height: 1, background: '#dfe7ee' }} />
                    <span style={{ fontSize: 11, color: '#9fb0c2', whiteSpace: 'nowrap' }}>o acceso rápido</span>
                    <div style={{ flex: 1, height: 1, background: '#dfe7ee' }} />
                  </div>
                  <button
                    type="button"
                    onClick={enterDemo}
                    disabled={loading}
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      borderRadius: 10,
                      border: '1.5px dashed #6aa524',
                      background: 'rgba(106,165,36,0.06)',
                      color: '#5a9120',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 8,
                      transition: 'all 0.15s',
                    }}
                  >
                    <span style={{ fontSize: 16 }}>🎯</span>
                    Acceso Demo — Colaborador DGA
                  </button>
                </div>
              )}

              {/* Toggle login/signup */}
              <div style={{ marginTop: 20, textAlign: 'center', fontSize: 13, color: '#5b6b7e' }}>
                {mode === 'login' ? (
                  <>¿No tiene cuenta?{' '}
                    <button onClick={() => { setMode('signup'); setError(''); }}
                      style={{ color: '#6aa524', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      className="hover:underline">
                      Registrarse
                    </button>
                  </>
                ) : (
                  <>¿Ya tiene cuenta?{' '}
                    <button onClick={() => { setMode('login'); setError(''); }}
                      style={{ color: '#6aa524', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                      className="hover:underline">
                      Iniciar Sesión
                    </button>
                  </>
                )}
              </div>

              {/* Pie */}
              <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #dfe7ee' }}>
                <p style={{ fontSize: 11, color: '#9fb0c2', textAlign: 'center', margin: 0 }}>
                  Dirección General de Aduanas · Puerto Multimodal Caucedo · República Dominicana
                </p>
              </div>

            </div>{/* /card */}
          </div>
        )}
      </div>

    </div>
  );
}
