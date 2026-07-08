// Recopilacion de procesos en ejecucion.
// Delega la recoleccion al script PowerShell diagnostics/get-running-processes.ps1.

use super::scripts::run_script;

/// Obtiene el listado de procesos activos ejecutando el script de diagnostico.
///
/// Este comando es un wrapper conveniente que ejecuta el script
/// "diagnostics/get-running-processes.ps1" y retorna su salida parseada como JSON.
#[tauri::command]
pub async fn list_processes(
    app: tauri::AppHandle,
) -> Result<serde_json::Value, String> {
    let result = run_script(app, "diagnostics/get-running-processes.ps1".to_string(), vec![]).await?;

    if !result.success {
        return Err(format!(
            "El script de procesos fallo (codigo {}): {}",
            result.exit_code, result.stderr
        ));
    }

    // El script devuelve { success, action, message, data }; solo nos interesa `data`.
    Ok(result.stdout.get("data").cloned().unwrap_or(result.stdout))
}
