// Estudio por Versículo — Edge Function con streaming.
//
// Por qué existe: la función clásica (/.netlify/functions/analizar-versiculo)
// espera la respuesta completa de Gemini y Netlify la corta por tiempo cuando
// el análisis tarda. Aquí la respuesta se envía de inmediato y el texto llega
// por partes, así que la duración del análisis ya no provoca el corte.
//
// Protocolo con la app: el cuerpo es texto plano con el análisis. Si algo falla
// a mitad del camino se envía una línea final que empieza con ERROR_MARK.

import { PROMPT_VERSICULO } from '../shared/prompt-versiculo.mjs';

const ERROR_MARK = '\n[[STARS_ERROR]]';

// Motivos por los que Gemini corta una respuesta (finishReason).
const FINISH_MESSAGES = {
  MAX_TOKENS: 'El análisis quedó incompleto por extensión. Intenta de nuevo.',
  RECITATION: 'Gemini detuvo la respuesta porque estaba reproduciendo un texto protegido por derechos de autor.',
  SAFETY: 'Gemini detuvo la respuesta por su filtro de seguridad.',
  PROHIBITED_CONTENT: 'Gemini detuvo la respuesta por su filtro de contenido.',
  BLOCKLIST: 'Gemini detuvo la respuesta por su lista de términos bloqueados.',
  SPII: 'Gemini detuvo la respuesta por su filtro de datos personales.',
  OTHER: 'Gemini detuvo la respuesta sin indicar el motivo.'
};

function cleanTextos(value) {
  if (!value || typeof value !== 'object') return null;
  const s = v => String(v || '').slice(0, 12000).trim();
  const textos = { referencia: s(value.referencia), msgEn: s(value.msgEn), msgEs: s(value.msgEs), nbla: s(value.nbla) };
  return textos.msgEn && textos.nbla ? textos : null;
}

function userMessageWithTextos(ref, textos) {
  return `${ref}

INSTRUCCIÓN PARA ESTA SOLICITUD (tiene prioridad sobre la estructura general):
La app ya muestra VERSICULO, TEXTO EN INGLES, TEXTO EN ESPAÑOL y NBLA desde sus fuentes verificadas. No los reproduzcas ni los transcribas.
Entrega ÚNICAMENTE estas cinco secciones, en este orden, con estos encabezados exactos:
**EXPLICACION**
**NOTAS DE LA VERSION**
**FRASE CENTRAL**
**EN UNA LINEA**
**PARA LLEVAR**
En las notas cita solo frases breves (menos de 15 palabras) tomadas de los textos de abajo. No copies versículos completos.
PARA LLEVAR es una frase breve copiada literal de The Message (español) de abajo.

TEXTOS VERIFICADOS DE REFERENCIA (${textos.referencia || ref}):
The Message (inglés):
${textos.msgEn}

The Message (español):
${textos.msgEs}

NBLA:
${textos.nbla}`;
}

function json(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

export default async (req) => {
  if (req.method !== 'POST') return json({ error: 'Método no permitido.' }, 405);

  const apiKey = Netlify.env.get('GEMINI_API_KEY');
  const model = Netlify.env.get('GEMINI_MODEL') || 'gemini-3.8-flash';
  if (!apiKey) return json({ error: 'Falta configurar GEMINI_API_KEY en Netlify.' }, 500);

  let body;
  try { body = await req.json(); } catch { return json({ error: 'Solicitud inválida.' }, 400); }
  const ref = String(body?.ref || '').replace(/\s+/g, ' ').trim();
  if (!ref || ref.length > 80) return json({ error: 'Escribe una referencia bíblica válida.' }, 400);

  // Textos verificados que la app ya tiene (NBLA y MSG de sus complementos).
  // Cuando llegan, Gemini NO reproduce los textos bíblicos: solo escribe la
  // explicación y las notas. Reproducir textos protegidos completos activa el
  // filtro de citas de Gemini (finishReason RECITATION) y corta la respuesta.
  const textos = cleanTextos(body?.textos);
  const userText = textos ? userMessageWithTextos(ref, textos) : ref;

  // Respaldo (7 dic 2026): si el modelo principal está saturado o no empieza a
  // escribir en 25 s, se pasa al modelo anterior, que siempre ha respondido.
  const RESPALDO = 'gemini-3.1-flash-lite';
  const modelos = model === RESPALDO ? [model] : [model, RESPALDO];
  const endpointDe = (m) => `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:streamGenerateContent?alt=sse`;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (t) => controller.enqueue(encoder.encode(t));
      let wrote = false;
      // Mientras Gemini piensa no llega ningún texto; en el celular una conexión
      // callada por mucho tiempo se cae («Se interrumpió la conexión»). Un espacio
      // cada 4 s la mantiene viva; la app recorta los espacios al final.
      const latido = setInterval(() => { if (!wrote) { try { send(' '); } catch {} } }, 4000);

      const pedir = (m, signal) => fetch(endpointDe(m), {
        signal,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: PROMPT_VERSICULO }] },
          contents: [{ role: 'user', parts: [{ text: userText }] }],
          generationConfig: {
            temperature: 0.25,
            // El razonamiento interno también consume este límite: con un
            // tope bajo la respuesta se cortaba antes de terminar las notas.
            maxOutputTokens: 32000,
            thinkingConfig: { thinkingLevel: Netlify.env.get('GEMINI_THINKING') || 'low' }
          }
        })
      });

      // Lee la respuesta y devuelve el motivo de cierre; 'abortado' si se cortó antes de escribir.
      const leer = async (upstream, signal) => {
        const reader = upstream.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let finishReason = '';
        for (;;) {
          let value, done;
          try { ({ value, done } = await reader.read()); }
          catch (e) { if (signal && signal.aborted && !wrote) return 'abortado'; throw e; }
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          let nl;
          while ((nl = buffer.indexOf('\n')) !== -1) {
            const line = buffer.slice(0, nl).trim();
            buffer = buffer.slice(nl + 1);
            if (!line.startsWith('data:')) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === '[DONE]') continue;
            let chunk;
            try { chunk = JSON.parse(payload); } catch { continue; }
            if (chunk?.promptFeedback?.blockReason) finishReason = 'BLOCK:' + chunk.promptFeedback.blockReason;
            const cand = chunk?.candidates?.[0];
            if (cand?.finishReason) finishReason = cand.finishReason;
            for (const part of cand?.content?.parts || []) {
              if (part.thought) continue; // nunca enviar el razonamiento interno
              if (part.text) { send(part.text); wrote = true; }
            }
          }
        }
        return finishReason;
      };

      try {
        let finishReason = null;
        let msgFallo = 'Gemini no pudo generar el análisis.';
        for (let i = 0; i < modelos.length && finishReason === null; i++) {
          const ultimo = i === modelos.length - 1;
          const ctrl = new AbortController();
          const espera = ultimo ? null : setTimeout(() => { if (!wrote) ctrl.abort(); }, 25000);
          try {
            const r = await pedir(modelos[i], ctrl.signal);
            if (!r.ok || !r.body) {
              try { msgFallo = (await r.json())?.error?.message || msgFallo; } catch {}
              continue;
            }
            const res = await leer(r, ctrl.signal);
            if (res === 'abortado') continue;
            finishReason = res;
          } catch (e) {
            if (ultimo || wrote) throw e;
          } finally {
            if (espera) clearTimeout(espera);
          }
        }
        if (finishReason === null) { send(ERROR_MARK + msgFallo); return; }

        const corte = FINISH_MESSAGES[finishReason] || (finishReason.startsWith('BLOCK:') ? FINISH_MESSAGES.SAFETY : '');
        if (corte) {
          send(ERROR_MARK + corte + ` [${finishReason}]`);
        } else if (!wrote) {
          send(ERROR_MARK + 'Gemini respondió sin texto. Intenta de nuevo.');
        }
      } catch {
        send(ERROR_MARK + (wrote ? 'Se interrumpió la conexión con Gemini.' : 'No se pudo conectar con Gemini.'));
      } finally {
        clearInterval(latido);
        controller.close();
      }
    }
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff'
    }
  });
};

export const config = { path: '/api/analizar-versiculo' };
