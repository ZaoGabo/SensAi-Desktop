// ============================================================
// SensAi Desktop — Burbuja de mensaje del chat
// ============================================================

import type { ChatMessage } from "../../types/agent";

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";
  const paragraphs = message.content.split("\n").filter((p) => p.trim().length > 0);

  return (
    <div className={`chat-bubble ${isUser ? "chat-bubble--user" : "chat-bubble--agent"}`}>
      <div className="chat-bubble-sender">{isUser ? "Tu" : "SensAi"}</div>
      <div className="chat-bubble-content">
        {paragraphs.length > 0
          ? paragraphs.map((paragraph, i) => <p key={i}>{paragraph}</p>)
          : <p>{message.content}</p>}
      </div>
      <div className="chat-bubble-time">{formatTime(message.timestamp)}</div>
    </div>
  );
}
