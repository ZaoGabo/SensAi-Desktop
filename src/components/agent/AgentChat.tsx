// ============================================================
// SensAi Desktop — Chat principal con el agente
// ============================================================

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { MessageCircle, Send } from "lucide-react";
import { useAgent } from "../../hooks/useAgent";
import { MessageBubble } from "./MessageBubble";
import { ThinkingIndicator } from "./ThinkingIndicator";
import { ActionCard } from "./ActionCard";

export function AgentChat() {
  const {
    messages,
    isThinking,
    pendingAction,
    sendMessage,
    approveAction,
    rejectAction,
    error,
  } = useAgent();

  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isThinking, pendingAction]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    void sendMessage(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-container">
      <div className="chat-messages">
        {messages.length === 0 && !isThinking && (
          <div className="empty-state">
            <div className="empty-state-icon">
              <MessageCircle size={64} />
            </div>
            <h3 className="empty-state-title">Empieza una conversacion</h3>
            <p className="empty-state-desc">
              Pidele a SensAi que diagnostique tu sistema o que sugiera optimizaciones para
              gaming. Cada cambio se explicara antes de aplicarse.
            </p>
          </div>
        )}

        {messages.map((message) => (
          <MessageBubble key={message.id} message={message} />
        ))}

        {pendingAction && (
          <ActionCard action={pendingAction} onApprove={approveAction} onReject={rejectAction} />
        )}

        {isThinking && <ThinkingIndicator />}

        <div ref={messagesEndRef} />
      </div>

      {error && (
        <p className="text-danger mb-2" style={{ fontSize: "var(--text-sm)" }}>
          {error}
        </p>
      )}

      <div className="chat-input-area">
        <div className="chat-input-wrapper">
          <textarea
            className="chat-input"
            placeholder="Escribe tu mensaje a SensAi..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={!input.trim() || isThinking}
            aria-label="Enviar mensaje"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
