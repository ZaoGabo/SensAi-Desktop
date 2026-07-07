# SensAi Desktop

Agente inteligente de optimizacion de Windows para gaming competitivo. Extension de escritorio de [sensai.games](https://sensai.games).

## Stack

- **Shell**: Tauri 2.x
- **Frontend**: React + TypeScript + Vite
- **Acciones**: PowerShell scripts (.ps1)
- **Agente IA**: Gemini API con tool calling (BYOK)
- **Rollback**: JSON local
- **Seguridad**: Windows Restore Points + permisos declarados

## Requisitos

- Windows 10/11
- [Rust](https://rustup.rs/) (v1.70+)
- [Node.js](https://nodejs.org/) (v18+)
- API Key de [Google AI Studio](https://aistudio.google.com/apikey) (Gemini)

## Desarrollo

```bash
# Instalar dependencias frontend
npm install

# Ejecutar en modo desarrollo (Tauri + Vite)
npm run tauri dev

# Compilar para produccion
npm run tauri build
```

## Estructura

```
sensai-desktop/
├── src/              # Frontend React + TypeScript
├── src-tauri/        # Backend Rust (pegamento minimo)
├── scripts/          # Scripts PowerShell (acciones del sistema)
└── data/             # Datos locales (rollback log)
```

## Arquitectura

El agente recibe un diagnostico del sistema, elige de una lista finita de acciones aprobadas, y explica cada cambio en espanol. Nunca genera comandos libres. Cada usuario aporta su propia API key (BYOK) — ningun dato de su PC pasa por servidores externos.

## Licencia

MIT
