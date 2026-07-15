import { useState, useEffect, useRef } from 'react';
import { X, ChevronDown, HelpCircle, Send, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { getSimulatedReply } from '../lib/simulatedAssistant';
import { searchKnowledge } from '../lib/knowledge';
import { asset } from '../lib/media';
import type { PageKey } from './Layout';

interface ChatMessage { role: 'user' | 'assistant'; content: string; }

// Mismo system prompt que supabase/functions/dga-assistant/index.ts.
// Fallback SOLO para demo — ver advertencia de seguridad junto a callAnthropicDirect().
const SYSTEM_PROMPT = `Eres el "Inspector DGA", el asistente de IA integrado en SIFA (Sistema Integral de Formación Aduanera), \
la plataforma de e-learning de la Dirección General de Aduanas (DGA) para el Puerto Multimodal Caucedo, República Dominicana.

Ayudas a dos tipos de usuarios: colaboradores DGA (empleados en formación) y contribuyentes (importadores/exportadores). \
Conoces la plataforma: cursos de Inducción General, Aforo, Aforo Técnico, Servicio al Contribuyente, Despacho y Exportación/Zonas Francas; \
evaluaciones de opción múltiple; el Simulador de Casos; el Simulador SIGA (registro de DUA); certificados digitales; biblioteca de recursos.

Puedes responder preguntas sobre procedimientos aduaneros dominicanos, el Código Aduanero, el sistema SIGA, y también preguntas \
generales de cualquier tema que el usuario necesite mientras usa la plataforma. Responde siempre en español dominicano, \
de forma clara, breve y profesional. Si no sabes algo con certeza, dilo en vez de inventar.`;

// ADVERTENCIA DE SEGURIDAD: esta función llama a la API de Anthropic directamente desde el navegador
// usando VITE_ANTHROPIC_API_KEY, que queda embebida en el bundle JS y es extraíble por cualquier
// visitante (DevTools/Network). Es un fallback SOLO para la demo presencial del viernes, mientras
// la Edge Function de Supabase (que sí mantiene la clave server-side) no esté desplegada.
// Usar una clave con límite de gasto bajo y revocarla/rotarla después de la presentación.
async function callAnthropicDirect(messages: ChatMessage[], page: PageKey, apiKey: string, knowledgeContext: string): Promise<string> {
  const contextBlock = knowledgeContext
    ? `\n\nInformación de referencia de la plataforma SIFA (úsala para responder si aplica a la pregunta):\n${knowledgeContext}`
    : '';
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 700,
      system: `${SYSTEM_PROMPT}\n\nEl usuario está actualmente en la página "${page}" de la plataforma.${contextBlock}`,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });
  if (!res.ok) throw new Error(`Anthropic API error: ${await res.text()}`);
  const data = await res.json();
  return data.content?.[0]?.text ?? '';
}

interface Tip {
  title: string;
  message: string;
}

const PAGE_TIPS: Partial<Record<PageKey, Tip>> = {
  dashboard: {
    title: '¡Tu resumen de progreso!',
    message: 'Aquí ves todo de un vistazo: cursos pendientes, puntos acumulados y próximas actividades. Completa los 7 módulos de la Parte A para obtener tu Habilitación DGA.',
  },
  courses: {
    title: 'Módulos de capacitación',
    message: 'Hay 7 módulos obligatorios en la Parte A — Inducción General. Al terminarlos, desbloqueas los 6 cursos específicos de tu área operativa. ¡Empieza por el Módulo 1!',
  },
  simulator: {
    title: 'Simulaciones prácticas',
    message: 'Aquí practicas procedimientos aduaneros en un entorno seguro. Los errores no tienen consecuencias reales — ¡es el momento de explorar y aprender sin presión!',
  },
  'simulador-siga': {
    title: 'Simulador del sistema SIGA',
    message: 'El SIGA es el sistema oficial de la DGA. Aquí registras una DUA paso a paso como en la vida real. Cada campo tiene validaciones estrictas — un dato incorrecto bloquea el avance.',
  },
  expedientes: {
    title: 'Casos por área operativa',
    message: 'Estos expedientes son casos representativos de Aforo, Exportación, Zonas Francas y más. Analiza cada decisión para prepararte en la función que ejercerás.',
  },
  evaluations: {
    title: 'Evaluaciones de módulo',
    message: 'Necesitas 70% o más para aprobar. Si no pasas, puedes reintentar después de revisar el material. ¡Lee bien cada pregunta — hay opciones similares a propósito!',
  },
  certificates: {
    title: 'Tus certificados oficiales',
    message: 'Cada certificado lleva tu nombre, código de empleado y firma digital DGA. Descárgalo en PDF para entregarlo a tu supervisor o agregarlo a tu expediente personal.',
  },
  reports: {
    title: 'Tu mapa de competencias',
    message: 'Aquí ves qué tan fuerte estás en cada área de la DGA. Identifica las brechas en tu formación y enfoca tu estudio en los módulos que más necesitas reforzar.',
  },
  library: {
    title: 'Biblioteca de recursos',
    message: 'Aquí encuentras el Código Aduanero, reglamentos, aranceles, formularios oficiales y manuales de procedimiento. Consúltala antes de cada evaluación — ¡es tu mejor aliada!',
  },
  profile: {
    title: 'Tu perfil y logros',
    message: 'En la pestaña "Logros y Puntos" ves tu nivel, ranking y todas las insignias. Cada módulo completado suma puntos para subir de Novato hasta Maestro Aduanal.',
  },
  notifications: {
    title: 'Centro de notificaciones',
    message: 'Aquí llegan avisos de nuevos módulos asignados, resultados de evaluaciones, logros desbloqueados y recordatorios de actividades próximas a vencer.',
  },
  news: {
    title: 'Noticias de la DGA',
    message: 'Mantente al día con resoluciones, comunicados oficiales y noticias del Puerto Multimodal Caucedo. ¡Un profesional de aduanas siempre está informado!',
  },
  calendar: {
    title: 'Calendario de actividades',
    message: 'Aquí ves tus fechas importantes: evaluaciones programadas, vencimientos de módulos y actividades de capacitación. ¡Organiza tu tiempo con anticipación!',
  },
  history: {
    title: 'Tu historial completo',
    message: 'Registro detallado de todo lo que has hecho en la plataforma: módulos completados, evaluaciones, certificados obtenidos y logros de gamificación.',
  },
};

const DEFAULT_TIP: Tip = {
  title: '¿En qué puedo ayudarte?',
  message: 'Soy el Inspector DGA, tu guía en esta plataforma. Navega por las secciones del menú y haz clic en mí cuando necesites orientación sobre cualquier función.',
};

// Pages where the avatar auto-opens on first visit
const AUTO_OPEN_PAGES: PageKey[] = ['dashboard', 'simulador-siga', 'courses'];

interface Props {
  page: PageKey;
  userName?: string;
}

export default function GuideAvatar({ page, userName }: Props) {
  const [open, setOpen] = useState(false);
  const [seenPages, setSeenPages] = useState<Set<string>>(new Set());
  const [pulse, setPulse] = useState(false);
  const autoCloseRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const tip = PAGE_TIPS[page] ?? DEFAULT_TIP;
  const firstName = userName?.split(' ')[0] ?? '';

  // Auto-open on first visit to key pages
  useEffect(() => {
    if (AUTO_OPEN_PAGES.includes(page) && !seenPages.has(page)) {
      const openTimer = setTimeout(() => {
        setOpen(true);
        setSeenPages((prev) => new Set([...prev, page]));
        autoCloseRef.current = setTimeout(() => setOpen(false), 8000);
      }, 800);
      return () => clearTimeout(openTimer);
    } else if (!seenPages.has(page)) {
      // Pulse the button on new pages
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 3000);
      return () => clearTimeout(t);
    }
  }, [page]);

  // Clean up auto-close on unmount
  useEffect(() => () => { if (autoCloseRef.current) clearTimeout(autoCloseRef.current); }, []);

  // Auto-scroll chat to the latest message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || sending) return;
    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: text }];
    setMessages(nextMessages);
    setInput('');
    setSending(true);
    // Base de conocimiento (assistant_knowledge, búsqueda de texto completo) — se consulta
    // primero para que cualquiera de las 3 capas de respuesta pueda usar el contenido cargado.
    const matches = await searchKnowledge(text);
    const knowledgeContext = matches.map((m) => `${m.title}: ${m.content}`).join('\n\n');
    const knowledgeFallback = matches.length > 0 ? matches[0].content : getSimulatedReply(text);
    try {
      let reply: string;
      try {
        const { data, error } = await supabase.functions.invoke('dga-assistant', {
          body: { messages: nextMessages, page, context: knowledgeContext },
        });
        if (error) throw error;
        if (data?.error) throw new Error(data.error);
        reply = data?.reply || 'No obtuve respuesta. Intenta de nuevo.';
      } catch {
        // Fallback 1 SOLO demo: Edge Function no desplegada. Ver advertencia en callAnthropicDirect().
        const directKey = import.meta.env.VITE_ANTHROPIC_API_KEY as string | undefined;
        if (directKey) {
          reply = await callAnthropicDirect(nextMessages, page, directKey, knowledgeContext);
        } else {
          // Fallback 2: sin backend ni clave — usa el mejor documento de la base de conocimiento,
          // o si no hay ninguno relevante, respuestas simuladas locales por palabra clave.
          reply = knowledgeFallback;
        }
      }
      setMessages([...nextMessages, { role: 'assistant', content: reply }]);
    } catch {
      // Ni la Edge Function ni el fallback directo respondieron (ej. directKey inválida/expirada);
      // igual devolvemos una respuesta de la base de conocimiento o simulada, no un error.
      setMessages([...nextMessages, { role: 'assistant', content: knowledgeFallback }]);
    } finally {
      setSending(false);
    }
  };

  const handleToggle = () => {
    if (autoCloseRef.current) clearTimeout(autoCloseRef.current);
    setSeenPages((prev) => new Set([...prev, page]));
    setPulse(false);
    setOpen((o) => !o);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
      {/* Speech bubble */}
      {open && (
        <div className="w-80 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 animate-slide-up pointer-events-auto flex flex-col max-h-[32rem]">
          {/* Avatar header */}
          <div
            className="p-3 flex items-center gap-3 rounded-t-2xl"
            style={{ background: 'linear-gradient(135deg, #001740 0%, #003087 100%)' }}
          >
            <div className="w-11 h-11 rounded-full bg-white/20 border-2 border-white/40 overflow-hidden flex-shrink-0">
              <img src={asset('/inspector-avatar.png')} alt="Inspector DGA" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-xs font-bold leading-tight">Inspector DGA</div>
              <div className="text-blue-200/70 text-2xs">Guía de la plataforma</div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/70 hover:text-white transition-colors flex-shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Message body */}
          {messages.length === 0 && (
            <div className="p-4">
              <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-1.5 leading-snug">
                {firstName ? `${firstName}, ` : ''}{tip.title}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {tip.message}
              </p>
            </div>
          )}

          {/* Chat log */}
          {messages.length > 0 && (
            <div className="px-3 py-2 space-y-2 overflow-y-auto flex-1 min-h-[6rem]">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`text-xs rounded-lg px-3 py-2 max-w-[85%] leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-auto text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                  }`}
                  style={m.role === 'user' ? { background: '#003087' } : undefined}
                >
                  {m.content}
                </div>
              ))}
              {sending && (
                <div className="flex items-center gap-1.5 text-2xs text-slate-400 dark:text-slate-500 italic px-1">
                  <Loader2 className="w-3 h-3 animate-spin" /> Escribiendo…
                </div>
              )}
              <div ref={chatEndRef} />
            </div>
          )}

          {/* Chat input */}
          <div className="p-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') sendMessage(); }}
              placeholder="Pregúntame lo que sea…"
              className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 outline-none focus:border-[#003087] dark:focus:border-blue-400 transition-colors"
            />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="w-8 h-8 rounded-lg text-white flex items-center justify-center disabled:opacity-40 flex-shrink-0 transition-opacity"
              style={{ background: '#003087' }}
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>

          {messages.length === 0 && (
            <div className="px-4 pb-3 flex items-center gap-1.5">
              <HelpCircle className="w-3 h-3 text-slate-300 dark:text-slate-600 flex-shrink-0" />
              <span className="text-2xs text-slate-300 dark:text-slate-600">
                Pregúntame cualquier cosa sobre la plataforma o aduanas
              </span>
            </div>
          )}

          {/* Downward pointer toward the button */}
          <div
            className="absolute -bottom-[7px] right-[22px] w-3.5 h-3.5 bg-white dark:bg-slate-900 border-r border-b border-slate-200 dark:border-slate-700 rotate-45"
          />
        </div>
      )}

      {/* Floating toggle button */}
      <div className="relative pointer-events-auto">
        {/* Pulse ring on new pages */}
        {pulse && !open && (
          <span className="absolute inset-0 rounded-full animate-ping bg-blue-400 opacity-40" />
        )}
        <button
          onClick={handleToggle}
          title="Inspector DGA — Guía de la plataforma"
          className="relative w-14 h-14 rounded-full shadow-lg flex items-center justify-center overflow-hidden transition-transform hover:scale-105 active:scale-95 border-2 border-white/30"
          style={{ background: 'linear-gradient(135deg, #001740 0%, #0057b7 100%)' }}
        >
          {open ? (
            <ChevronDown className="w-5 h-5 text-white" />
          ) : (
            <img src={asset('/inspector-avatar.png')} alt="Inspector DGA" className="w-full h-full object-cover" />
          )}
        </button>
      </div>
    </div>
  );
}
