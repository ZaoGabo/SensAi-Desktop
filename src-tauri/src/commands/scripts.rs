// Ejecutor de scripts PowerShell con validacion de seguridad.
// Solo permite ejecutar scripts que residen dentro del directorio scripts/ de la aplicacion.

use serde::{Deserialize, Serialize};
use std::path::PathBuf;
use tauri::Manager;

/// Resultado de la ejecucion de un script PowerShell.
#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ScriptResult {
    /// Codigo de salida del proceso (0 = exito)
    pub exit_code: i32,
    /// Salida estandar del script, parseada como JSON si es posible
    pub stdout: serde_json::Value,
    /// Salida de errores del script
    pub stderr: String,
    /// Indica si la ejecucion fue exitosa (exit_code == 0)
    pub success: bool,
}

/// Valida que la ruta del script sea relativa y no contenga secuencias de escape de directorios.
/// Esto previene ataques de path traversal.
fn validate_script_path(script_path: &str) -> Result<(), String> {
    // Rechazar rutas absolutas
    if script_path.starts_with('/') || script_path.starts_with('\\') || script_path.contains(':') {
        return Err("Ruta de script invalida: no se permiten rutas absolutas".to_string());
    }

    // Rechazar secuencias de path traversal
    if script_path.contains("..") {
        return Err("Ruta de script invalida: no se permiten secuencias de escape (..)".to_string());
    }

    // Validar extension .ps1
    if !script_path.ends_with(".ps1") {
        return Err("Solo se permiten scripts PowerShell (.ps1)".to_string());
    }

    Ok(())
}

/// Ejecuta un script PowerShell desde el directorio scripts/ de la aplicacion.
///
/// El parametro `script_path` debe ser una ruta relativa al directorio scripts/,
/// por ejemplo: "gaming/disable-game-bar.ps1".
/// El parametro `args` se reenvia tal cual al script como argumentos posicionales/nombrados
/// de PowerShell, por ejemplo: ["-PreviousState", "{...}"].
///
/// SEGURIDAD: Solo se ejecutan scripts dentro del directorio de recursos de la app.
/// Se valida la ruta para prevenir ataques de path traversal.
#[tauri::command]
pub async fn run_script(
    app: tauri::AppHandle,
    script_path: String,
    args: Vec<String>,
) -> Result<ScriptResult, String> {
    // Validar la ruta antes de cualquier operacion
    validate_script_path(&script_path)?;

    // Resolver la ruta completa al script dentro del directorio de recursos
    let resource_dir = app
        .path()
        .resource_dir()
        .map_err(|e| format!("Error al obtener el directorio de recursos: {}", e))?;

    let full_path: PathBuf = resource_dir.join("scripts").join(&script_path);

    // Verificar que el archivo existe
    if !full_path.exists() {
        return Err(format!(
            "Script no encontrado: {}",
            full_path.display()
        ));
    }

    // Verificar que la ruta resuelta sigue dentro del directorio de scripts (doble verificacion)
    let scripts_dir = resource_dir.join("scripts");
    let canonical_script = full_path
        .canonicalize()
        .map_err(|e| format!("Error al resolver la ruta del script: {}", e))?;
    let canonical_scripts_dir = scripts_dir
        .canonicalize()
        .map_err(|e| format!("Error al resolver el directorio de scripts: {}", e))?;

    if !canonical_script.starts_with(&canonical_scripts_dir) {
        return Err("Acceso denegado: el script esta fuera del directorio permitido".to_string());
    }

    // Ejecutar el script con PowerShell
    let output = std::process::Command::new("powershell")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-File",
            &full_path.to_string_lossy(),
        ])
        .args(&args)
        .output()
        .map_err(|e| format!("Error al ejecutar PowerShell: {}", e))?;

    let exit_code = output.status.code().unwrap_or(-1);
    let raw_stdout = String::from_utf8_lossy(&output.stdout).to_string();
    let stderr = String::from_utf8_lossy(&output.stderr).to_string();

    // Intentar parsear stdout como JSON; si falla, envolver el texto plano como string JSON
    let stdout: serde_json::Value = serde_json::from_str(raw_stdout.trim())
        .unwrap_or_else(|_| serde_json::Value::String(raw_stdout.trim().to_string()));

    Ok(ScriptResult {
        exit_code,
        stdout,
        stderr,
        success: exit_code == 0,
    })
}
