// Supabase Edge Function — chat con la API de Anthropic (Claude)
// La API key vive en el secreto ANTHROPIC_API_KEY (Supabase > Project Settings > Edge Functions > Secrets),
// nunca se expone al navegador.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const SYSTEM_PROMPT = `Eres la "Inspectora DGA", el asistente de IA integrado en SIFA (Sistema Integral de Formación Aduanera), \
la plataforma de e-learning de la Dirección General de Aduanas (DGA) para el Puerto Multimodal Caucedo, República Dominicana.

Ayudas a dos tipos de usuarios: colaboradores DGA (empleados en formación) y contribuyentes (importadores/exportadores). \
Conoces la plataforma: cursos de Inducción General, Aforo, Aforo Técnico, Servicio al Contribuyente, Despacho y Exportación/Zonas Francas; \
evaluaciones de opción múltiple; el Simulador de Casos; el Simulador SIGA (registro de DUA); certificados digitales; biblioteca de recursos.

Puedes responder preguntas sobre procedimientos aduaneros dominicanos, el Código Aduanero, el sistema SIGA, y también preguntas \
generales de cualquier tema que el usuario necesite mientras usa la plataforma. Responde siempre en español dominicano, \
de forma clara, breve y profesional. Si no sabes algo con certeza, dilo en vez de inventar.`;

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'ANTHROPIC_API_KEY no está configurada en los secretos de la Edge Function.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const { messages, page } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Se requiere un arreglo "messages" con al menos un mensaje.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const anthropicRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 700,
        system: page ? `${SYSTEM_PROMPT}\n\nEl usuario está actualmente en la página "${page}" de la plataforma.` : SYSTEM_PROMPT,
        messages: messages.map((m: { role: string; content: string }) => ({ role: m.role, content: m.content })),
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      return new Response(
        JSON.stringify({ error: `Error de la API de Anthropic: ${errText}` }),
        { status: anthropicRes.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
      );
    }

    const data = await anthropicRes.json();
    const reply = data.content?.[0]?.text ?? '';

    return new Response(
      JSON.stringify({ reply }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Error desconocido' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
