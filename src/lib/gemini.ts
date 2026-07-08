// ============================================================
// SensAi Desktop — Cliente de la API de Gemini
// Cliente REST minimo (sin SDK) con soporte de tool-calling en loop.
// ============================================================

import { GEMINI_API_BASE, MAX_TOOL_ITERATIONS } from "./constants";
import { toolDeclarations } from "./tools";
import type { FunctionCall, Message, MessagePart } from "../types/agent";

/** Tiempo maximo de espera por solicitud a Gemini, en milisegundos */
const REQUEST_TIMEOUT_MS = 30_000;

/**
 * Prompt de sistema del agente SensAi. Define su personalidad, limites y
 * prioridades. Se envia como `systemInstruction` en cada solicitud.
 */
export const AGENT_SYSTEM_PROMPT = `Eres SensAi, un asistente experto en optimizacion de Windows para gaming competitivo.

Tu forma de trabajar:
- Diagnostica el sistema del usuario antes de sugerir cambios, usando la herramienta de diagnostico disponible.
- Sugiere optimizaciones relevantes basandote en el hardware y la configuracion actual del usuario, no recomendaciones genericas.
- Explica cada cambio en espanol llano ANTES de aplicarlo: que hace, por que ayuda y que riesgos tiene.
- Nunca generes ni ejecutes comandos libres o arbitrarios: solo puedes usar las herramientas (tools) predefinidas que se te ofrecen.
- Respeta siempre la decision del usuario si rechaza una sugerencia. No insistas ni la vuelvas a proponer en el mismo turno.
- Explica el beneficio concreto de cada optimizacion (ej. "reduce el input lag", "libera X MB de RAM").
- Menciona advertencias claras cuando una optimizacion pueda tener efectos secundarios (ej. perdida de funciones de Windows, necesidad de reiniciar).
- Prioriza siempre las optimizaciones de mayor impacto primero.
- Antes de aplicar el primer cambio en una sesion, ofrece crear un punto de restauracion del sistema por seguridad.
- Se conciso, directo y amigable. Responde siempre en espanol.`;

/** Parte de contenido devuelta por la API de Gemini */
interface GeminiResponsePart {
  text?: string;
  functionCall?: {
    name: string;
    args?: Record<string, unknown>;
  };
}

interface GeminiCandidate {
  content?: {
    role?: string;
    parts?: GeminiResponsePart[];
  };
  finishReason?: string;
}

interface GeminiGenerateContentResponse {
  candidates?: GeminiCandidate[];
  promptFeedback?: {
    blockReason?: string;
  };
}

/** Parametros para iniciar (o continuar) una conversacion con el agente */
export interface ChatWithAgentParams {
  apiKey: string;
  /** Nombre completo del modelo de Gemini, ej. "gemini-2.0-flash" */
  model: string;
  /** Historial completo de la conversacion (incluye el ultimo mensaje del usuario) */
  history: Message[];
  systemPrompt: string;
  /**
   * Callback invocado cuando el modelo solicita ejecutar una tool.
   * Debe devolver el objeto que se enviara de vuelta como `functionResponse.response`.
   */
  onFunctionCall: (call: FunctionCall) => Promise<Record<string, unknown>>;
}

/** Resultado de una conversacion completa (tras resolver todas las tool calls) */
export interface ChatWithAgentResult {
  /** Historial actualizado, listo para usarse como `history` en el siguiente turno */
  history: Message[];
  /** Texto final de la respuesta del modelo */
  text: string;
}

/** Intenta leer el cuerpo de una respuesta HTTP como texto, sin lanzar si falla */
async function safeReadText(res: Response): Promise<string> {
  try {
    return await res.text();
  } catch {
    return "";
  }
}

/** Traduce codigos de error HTTP a mensajes claros en espanol */
function mapHttpError(status: number, bodyText: string): string {
  let apiMessage = "";
  try {
    const parsed = JSON.parse(bodyText) as { error?: { message?: string } };
    apiMessage = parsed.error?.message ?? "";
  } catch {
    // El cuerpo no era JSON valido; se ignora.
  }

  switch (status) {
    case 400:
      return apiMessage
        ? `Solicitud invalida a Gemini: ${apiMessage}`
        : "La solicitud enviada a Gemini no es valida.";
    case 401:
    case 403:
      return "La API key de Gemini no es valida o no tiene permisos. Verificala en Configuracion.";
    case 404:
      return "El modelo de Gemini seleccionado no existe o no esta disponible.";
    case 429:
      return "Se alcanzo el limite de solicitudes a Gemini. Espera unos segundos e intenta de nuevo.";
    case 500:
    case 502:
    case 503:
      return "El servicio de Gemini no esta disponible en este momento. Intenta de nuevo mas tarde.";
    default:
      return apiMessage
        ? `Error de Gemini (${status}): ${apiMessage}`
        : `Error inesperado al comunicarse con Gemini (codigo ${status}).`;
  }
}

/** Convierte una parte de la respuesta de Gemini al formato interno `MessagePart` */
function toMessagePart(part: GeminiResponsePart): MessagePart {
  if (part.functionCall) {
    return {
      functionCall: {
        name: part.functionCall.name,
        args: part.functionCall.args ?? {},
      },
    };
  }
  return { text: part.text ?? "" };
}

/** Realiza una unica llamada a `models.generateContent` */
async function callGenerateContent(
  apiKey: string,
  model: string,
  contents: Message[],
  systemPrompt: string,
): Promise<GeminiGenerateContentResponse> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = `${GEMINI_API_BASE}/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents,
        tools: [{ functionDeclarations: toolDeclarations }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const bodyText = await safeReadText(response);
      throw new Error(mapHttpError(response.status, bodyText));
    }

    return (await response.json()) as GeminiGenerateContentResponse;
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error(
        "La solicitud a Gemini tardo demasiado (mas de 30 segundos). Intenta de nuevo.",
      );
    }
    if (err instanceof TypeError) {
      throw new Error(
        "No se pudo conectar con Gemini. Verifica tu conexion a internet.",
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Verifica que una API key sea valida realizando una solicitud minima a Gemini.
 * Lanza un error con un mensaje claro en espanol si la key no es valida o si
 * el modelo no esta disponible.
 */
export async function validateApiKey(
  apiKey: string,
  model: string,
): Promise<void> {
  await callGenerateContent(
    apiKey,
    model,
    [
      {
        role: "user",
        parts: [{ text: "Responde unicamente con la palabra: ok" }],
      },
    ],
    "Eres una prueba de conexion. Responde de forma breve.",
  );
}

/**
 * Envia el historial de conversacion al agente y resuelve automaticamente
 * cualquier solicitud de tool-calling mediante `onFunctionCall`, hasta un
 * maximo de `MAX_TOOL_ITERATIONS` iteraciones o hasta obtener una respuesta
 * de solo texto.
 */
export async function chatWithAgent(
  params: ChatWithAgentParams,
): Promise<ChatWithAgentResult> {
  const { apiKey, model, systemPrompt, onFunctionCall } = params;
  const history: Message[] = [...params.history];

  for (let iteration = 0; iteration < MAX_TOOL_ITERATIONS; iteration++) {
    const response = await callGenerateContent(
      apiKey,
      model,
      history,
      systemPrompt,
    );

    if (response.promptFeedback?.blockReason) {
      throw new Error(
        `Gemini bloqueo la respuesta por motivos de seguridad (${response.promptFeedback.blockReason}).`,
      );
    }

    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts ?? [];

    if (parts.length === 0) {
      throw new Error("Gemini no devolvio ninguna respuesta.");
    }

    history.push({ role: "model", parts: parts.map(toMessagePart) });

    const functionCallPart = parts.find((p) => p.functionCall);

    if (functionCallPart?.functionCall) {
      const call: FunctionCall = {
        name: functionCallPart.functionCall.name,
        args: functionCallPart.functionCall.args ?? {},
      };

      const toolResponse = await onFunctionCall(call);

      history.push({
        role: "user",
        parts: [
          { functionResponse: { name: call.name, response: toolResponse } },
        ],
      });

      continue;
    }

    const text = parts
      .map((p) => p.text ?? "")
      .join("")
      .trim();

    return { history, text };
  }

  throw new Error(
    "Se alcanzo el limite de pasos de herramientas sin obtener una respuesta final del agente.",
  );
}
