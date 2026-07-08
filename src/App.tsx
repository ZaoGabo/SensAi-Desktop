// ============================================================
// SensAi Desktop — Componente raiz de la aplicacion
// ============================================================

import { useEffect, useState } from "react";
import type { ComponentType } from "react";
import { History, LayoutDashboard, MessageCircle, Settings as SettingsIcon } from "lucide-react";
import { getApiKey } from "./lib/tauri-bridge";
import { APP_NAME, APP_VERSION } from "./lib/constants";
import { useSettingsStore } from "./stores/settings-store";
import { SystemOverview } from "./components/dashboard/SystemOverview";
import { OptimizationStatus } from "./components/dashboard/OptimizationStatus";
import { QuickActions } from "./components/dashboard/QuickActions";
import { AgentChat } from "./components/agent/AgentChat";
import { RollbackManager } from "./components/rollback/RollbackManager";
import { ApiKeySetup } from "./components/settings/ApiKeySetup";
import { Preferences } from "./components/settings/Preferences";

type View = "dashboard" | "chat" | "rollback" | "settings";

interface NavItem {
  id: View;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "chat", label: "Chat", icon: MessageCircle },
  { id: "rollback", label: "Rollback", icon: History },
  { id: "settings", label: "Configuracion", icon: SettingsIcon },
];

export default function App() {
  const [view, setView] = useState<View>("dashboard");
  const [checkingKey, setCheckingKey] = useState(true);
  const hasApiKey = useSettingsStore((s) => s.hasApiKey);
  const setHasApiKey = useSettingsStore((s) => s.setHasApiKey);

  useEffect(() => {
    let cancelled = false;

    getApiKey()
      .then((key) => {
        if (!cancelled) setHasApiKey(Boolean(key));
      })
      .catch(() => {
        if (!cancelled) setHasApiKey(false);
      })
      .finally(() => {
        if (!cancelled) setCheckingKey(false);
      });

    return () => {
      cancelled = true;
    };
  }, [setHasApiKey]);

  if (checkingKey) {
    return (
      <div className="app-layout flex items-center justify-center">
        <p className="text-muted">Cargando {APP_NAME}...</p>
      </div>
    );
  }

  if (!hasApiKey) {
    return (
      <div className="main-content flex items-center justify-center" style={{ minHeight: "100vh" }}>
        <div style={{ maxWidth: 520, width: "100%", position: "relative", zIndex: 1 }}>
          <ApiKeySetup variant="onboarding" onSaved={() => setHasApiKey(true)} />
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">S</div>
          <span className="sidebar-brand-text">SensAi</span>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item${isActive ? " sidebar-nav-item--active" : ""}`}
                onClick={() => setView(item.id)}
              >
                <Icon className="sidebar-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-version">
            {APP_NAME} · v{APP_VERSION}
          </div>
        </div>
      </aside>

      <main className="main-content">
        {view === "dashboard" && (
          <>
            <div className="page-header">
              <h1 className="page-title">Dashboard</h1>
              <p className="page-subtitle">
                Resumen de tu sistema y de las optimizaciones aplicadas.
              </p>
            </div>

            <div className="flex flex-col gap-6">
              <SystemOverview />

              <div className="card">
                <div className="card-header">
                  <div className="card-header-title">Accesos rapidos</div>
                </div>
                <div className="card-body">
                  <QuickActions onNavigateToChat={() => setView("chat")} />
                </div>
              </div>

              <div className="card">
                <div className="card-header">
                  <div className="card-header-title">Estado de optimizaciones</div>
                </div>
                <div className="card-body">
                  <OptimizationStatus />
                </div>
              </div>
            </div>
          </>
        )}

        {view === "chat" && (
          <>
            <div className="page-header">
              <h1 className="page-title">Chat con SensAi</h1>
              <p className="page-subtitle">
                Pide diagnosticos, optimizaciones o resuelve dudas sobre tu PC.
              </p>
            </div>
            <AgentChat />
          </>
        )}

        {view === "rollback" && (
          <>
            <div className="page-header">
              <h1 className="page-title">Rollback</h1>
              <p className="page-subtitle">
                Revierte cualquier optimizacion aplicada previamente por el agente.
              </p>
            </div>
            <RollbackManager />
          </>
        )}

        {view === "settings" && (
          <>
            <div className="page-header">
              <h1 className="page-title">Configuracion</h1>
              <p className="page-subtitle">Administra tu API key, modelo y preferencias.</p>
            </div>

            <div className="settings-section">
              <h3 className="settings-section-title">API key de Gemini</h3>
              <ApiKeySetup variant="settings" />
            </div>

            <Preferences />
          </>
        )}
      </main>
    </div>
  );
}
