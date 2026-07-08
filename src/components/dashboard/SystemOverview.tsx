// ============================================================
// SensAi Desktop — Resumen del sistema (dashboard)
// ============================================================

import { Cpu, HardDrive, MemoryStick, Monitor, MonitorCog } from "lucide-react";
import { useSystemInfo } from "../../hooks/useSystemInfo";
import { Button } from "../ui/Button";

export function SystemOverview() {
  const { systemInfo, isLoading, error, refresh } = useSystemInfo();

  if (isLoading && !systemInfo) {
    return (
      <div className="card">
        <div className="card-body">
          <p className="text-muted">Analizando tu sistema...</p>
        </div>
      </div>
    );
  }

  if (error && !systemInfo) {
    return (
      <div className="card">
        <div className="card-body flex flex-col gap-3" style={{ alignItems: "flex-start" }}>
          <p className="text-danger">{error}</p>
          <Button variant="secondary" size="sm" onClick={() => void refresh()}>
            Reintentar diagnostico
          </Button>
        </div>
      </div>
    );
  }

  if (!systemInfo) {
    return null;
  }

  const gpuPrincipal = systemInfo.gpu[0];
  const discoPrincipal = systemInfo.discos[0];

  return (
    <div className="dashboard-grid stagger-children">
      <div className="card stat-card animate-fade-in-up">
        <div className="stat-card-icon">
          <Cpu size={22} />
        </div>
        <div className="stat-card-info">
          <span className="stat-card-label">Procesador</span>
          <span className="stat-card-value">{systemInfo.cpu.nombre}</span>
          <span className="stat-card-detail">
            {systemInfo.cpu.nucleos} nucleos / {systemInfo.cpu.hilos} hilos · {systemInfo.cpu.velocidadMHz} MHz
          </span>
        </div>
      </div>

      <div className="card stat-card animate-fade-in-up">
        <div className="stat-card-icon">
          <MonitorCog size={22} />
        </div>
        <div className="stat-card-info">
          <span className="stat-card-label">Tarjeta grafica</span>
          <span className="stat-card-value">{gpuPrincipal ? gpuPrincipal.nombre : "No detectada"}</span>
          <span className="stat-card-detail">
            {gpuPrincipal ? `Driver ${gpuPrincipal.driver} · ${gpuPrincipal.estado}` : ""}
          </span>
        </div>
      </div>

      <div className="card stat-card animate-fade-in-up">
        <div className="stat-card-icon">
          <MemoryStick size={22} />
        </div>
        <div className="stat-card-info">
          <span className="stat-card-label">Memoria RAM</span>
          <span className="stat-card-value">{systemInfo.ram.totalGB} GB</span>
          <span className="stat-card-detail">
            {systemInfo.ram.usadoPct}% en uso · {systemInfo.ram.disponibleGB} GB libres
          </span>
        </div>
      </div>

      <div className="card stat-card animate-fade-in-up">
        <div className="stat-card-icon">
          <Monitor size={22} />
        </div>
        <div className="stat-card-info">
          <span className="stat-card-label">Sistema operativo</span>
          <span className="stat-card-value">{systemInfo.os.nombre}</span>
          <span className="stat-card-detail">
            Build {systemInfo.os.build} · {systemInfo.os.arquitectura}
          </span>
        </div>
      </div>

      {discoPrincipal && (
        <div className="card stat-card animate-fade-in-up">
          <div className="stat-card-icon">
            <HardDrive size={22} />
          </div>
          <div className="stat-card-info">
            <span className="stat-card-label">Disco {discoPrincipal.unidad}</span>
            <span className="stat-card-value">{discoPrincipal.libreGB} GB libres</span>
            <span className="stat-card-detail">
              {discoPrincipal.usadoPct}% usado de {discoPrincipal.totalGB} GB
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
