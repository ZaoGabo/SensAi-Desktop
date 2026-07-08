// ============================================================
// SensAi Desktop — Configuracion de la API key de Gemini (BYOK)
// ============================================================

import { useState } from "react";
import { ExternalLink, KeyRound, Trash2 } from "lucide-react";
import { deleteApiKey, saveApiKey } from "../../lib/tauri-bridge";
import { validateApiKey } from "../../lib/gemini";
import { GEMINI_MODELS, type GeminiModelKey } from "../../lib/constants";
import { useSettingsStore } from "../../stores/settings-store";
import { Button } from "../ui/Button";

type SaveStatus = "idle" | "validating" | "saving" | "error";

interface ApiKeySetupProps {
  /** Se invoca tras guardar exitosamente una key nueva (usado en el onboarding) */
  onSaved?: () => void;
  /** "onboarding": pantalla completa inicial. "settings": seccion dentro de Configuracion. */
  variant?: "onboarding" | "settings";
}

export function ApiKeySetup({ onSaved, variant = "onboarding" }: ApiKeySetupProps) {
  const model = useSettingsStore((s) => s.model);
  const setModel = useSettingsStore((s) => s.setModel);
  const hasApiKey = useSettingsStore((s) => s.hasApiKey);
  const setHasApiKey = useSettingsStore((s) => s.setHasApiKey);

  const [apiKey, setApiKey] = useState("");
  const [status, setStatus] = useState<SaveStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isBusy = status === "validating" || status === "saving";

  const handleSave = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      setErrorMessage("Ingresa una API key valida.");
      return;
    }

    setErrorMessage(null);
    setStatus("validating");

    try {
      await validateApiKey(trimmed, GEMINI_MODELS[model]);
      setStatus("saving");
      await saveApiKey(trimmed);
      setHasApiKey(true);
      setApiKey("");
      setStatus("idle");
      onSaved?.();
    } catch (err) {
      setStatus("error");
      setErrorMessage(
        err instanceof Error ? err.message : "No se pudo validar la API key.",
      );
    }
  };

  const handleDelete = async () => {
    await deleteApiKey();
    setHasApiKey(false);
  };

  const content = (
    <>
      {variant === "onboarding" && (
        <>
          <h2 className="page-title">Configura tu API key de Gemini</h2>
          <p className="page-subtitle mb-6">
            SensAi necesita tu propia API key de Google Gemini para funcionar (modelo BYOK:
            "trae tu propia clave"). Se guarda de forma segura en el almacen de credenciales
            de tu sistema operativo, nunca en texto plano ni en la nube de SensAi.
          </p>
        </>
      )}

      <div className="input-group mb-4">
        <label className="input-label" htmlFor="gemini-api-key">
          API key de Gemini
        </label>
        <input
          id="gemini-api-key"
          className="input"
          type="password"
          autoComplete="off"
          spellCheck={false}
          placeholder="AIza..."
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          disabled={isBusy}
        />
        {errorMessage && <span className="input-error-text">{errorMessage}</span>}
        <a
          className="settings-link"
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink size={12} /> Obtener una API key gratis en Google AI Studio
        </a>
      </div>

      <div className="input-group mb-6">
        <label className="input-label" htmlFor="gemini-model">
          Modelo de Gemini
        </label>
        <select
          id="gemini-model"
          className="select"
          value={model}
          onChange={(e) => setModel(e.target.value as GeminiModelKey)}
          disabled={isBusy}
        >
          {Object.entries(GEMINI_MODELS).map(([key, value]) => (
            <option key={key} value={key}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <div className="flex gap-3">
        <Button variant="primary" onClick={() => void handleSave()} disabled={isBusy}>
          <KeyRound size={16} />
          {status === "validating"
            ? "Validando..."
            : status === "saving"
              ? "Guardando..."
              : "Guardar API key"}
        </Button>

        {hasApiKey && (
          <Button variant="danger" onClick={() => void handleDelete()} disabled={isBusy}>
            <Trash2 size={16} /> Eliminar key guardada
          </Button>
        )}
      </div>
    </>
  );

  if (variant === "settings") {
    return content;
  }

  return (
    <div className="card">
      <div className="card-body">{content}</div>
    </div>
  );
}
