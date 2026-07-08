// ============================================================
// SensAi Desktop — Preferencias generales
// ============================================================

import { APP_NAME, APP_VERSION, GEMINI_MODELS, type GeminiModelKey } from "../../lib/constants";
import { useAgentStore } from "../../stores/agent-store";
import { useSettingsStore } from "../../stores/settings-store";
import { Button } from "../ui/Button";

export function Preferences() {
  const model = useSettingsStore((s) => s.model);
  const setModel = useSettingsStore((s) => s.setModel);
  const clearChat = useAgentStore((s) => s.clear);

  return (
    <div className="settings-section">
      <h3 className="settings-section-title">Preferencias</h3>

      <div className="settings-row">
        <div className="settings-row-label">
          <h4>Modelo por defecto</h4>
          <p>Modelo de Gemini que usara el agente en cada conversacion.</p>
        </div>
        <div className="settings-row-content">
          <select
            className="select"
            value={model}
            onChange={(e) => setModel(e.target.value as GeminiModelKey)}
          >
            {Object.entries(GEMINI_MODELS).map(([key, value]) => (
              <option key={key} value={key}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-label">
          <h4>Historial del chat</h4>
          <p>Borra los mensajes y el contexto actual de la conversacion con SensAi.</p>
        </div>
        <div className="settings-row-content">
          <Button variant="secondary" size="sm" onClick={clearChat}>
            Borrar historial
          </Button>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-label">
          <h4>Acerca de</h4>
          <p>Version instalada de la aplicacion.</p>
        </div>
        <div className="settings-row-content">
          <span className="text-secondary">
            {APP_NAME} · v{APP_VERSION}
          </span>
        </div>
      </div>
    </div>
  );
}
