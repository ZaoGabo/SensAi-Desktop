// ============================================================
// SensAi Desktop — Agent Types
// ============================================================

/** Roles posibles en una conversacion */
export type MessageRole = 'user' | 'model';

/** Mensaje individual del historial de chat para la API de Gemini */
export interface Message {
  role: MessageRole;
  parts: MessagePart[];
}

/** Parte de un mensaje (texto, llamada a funcion, o respuesta de funcion) */
export type MessagePart =
  | { text: string }
  | { functionCall: FunctionCall }
  | { functionResponse: FunctionResponse };

/** Llamada a funcion solicitada por el modelo */
export interface FunctionCall {
  name: string;
  args: Record<string, unknown>;
}

/** Respuesta de funcion para enviar de vuelta al modelo */
export interface FunctionResponse {
  name: string;
  response: Record<string, unknown>;
}

/** Mensaje de chat para la UI (simplificado) */
export interface ChatMessage {
  id: string;
  role: 'user' | 'agent';
  content: string;
  timestamp: number;
  /** Si el agente sugirio una accion, se muestra un ActionCard */
  action?: ChatAction;
}

/** Accion sugerida por el agente en el chat */
export interface ChatAction {
  actionId: string;
  titulo: string;
  descripcion: string;
  impacto: string;
  estado: 'pendiente' | 'aprobada' | 'rechazada' | 'ejecutada' | 'error';
}

/** Estado global del agente */
export interface AgentState {
  messages: ChatMessage[];
  history: Message[];
  isThinking: boolean;
  error: string | null;
}

/** Definicion de herramienta para Gemini */
export interface ToolDeclaration {
  name: string;
  description: string;
  parameters: {
    type: string;
    properties: Record<string, unknown>;
    required?: string[];
  };
}
