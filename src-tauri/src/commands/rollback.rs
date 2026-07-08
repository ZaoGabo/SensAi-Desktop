// Gestion del registro de rollback para revertir optimizaciones aplicadas.
// Almacena las entradas en un archivo JSON dentro del directorio de datos de la app.

use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::Manager;
use uuid::Uuid;

/// Nombre del archivo donde se persiste el registro de rollback.
const ROLLBACK_FILE: &str = "rollback_log.json";

/// Entrada individual en el registro de rollback.
/// Contiene toda la informacion necesaria para revertir una optimizacion aplicada.
#[derive(Debug, Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct RollbackEntry {
    /// Identificador unico de la entrada
    pub id: String,
    /// Identificador de la accion de optimizacion asociada
    pub action_id: String,
    /// Nombre legible de la accion aplicada
    pub action_name: String,
    /// Fecha y hora en que se aplico la optimizacion
    pub applied_at: DateTime<Utc>,
    /// Estado previo del sistema antes de la optimizacion (JSON arbitrario)
    pub previous_state: serde_json::Value,
    /// Ruta relativa al script que revierte esta optimizacion
    pub revert_script: String,
}

/// Resuelve la ruta completa al archivo de rollback en el directorio de datos de la app.
fn get_rollback_path(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let data_dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Error al obtener el directorio de datos: {}", e))?;

    // Asegurar que el directorio existe
    fs::create_dir_all(&data_dir)
        .map_err(|e| format!("Error al crear el directorio de datos: {}", e))?;

    Ok(data_dir.join(ROLLBACK_FILE))
}

/// Lee el registro de rollback completo desde disco.
/// Retorna un vector vacio si el archivo no existe todavia.
fn read_log(app: &tauri::AppHandle) -> Result<Vec<RollbackEntry>, String> {
    let path = get_rollback_path(app)?;

    if !path.exists() {
        return Ok(Vec::new());
    }

    let content = fs::read_to_string(&path)
        .map_err(|e| format!("Error al leer el registro de rollback: {}", e))?;

    serde_json::from_str(&content)
        .map_err(|e| format!("Error al parsear el registro de rollback: {}", e))
}

/// Persiste el registro de rollback completo en disco.
fn write_log(app: &tauri::AppHandle, entries: &[RollbackEntry]) -> Result<(), String> {
    let path = get_rollback_path(app)?;

    let content = serde_json::to_string_pretty(entries)
        .map_err(|e| format!("Error al serializar el registro de rollback: {}", e))?;

    fs::write(&path, content)
        .map_err(|e| format!("Error al escribir el registro de rollback: {}", e))
}

/// Agrega una nueva entrada al registro de rollback.
///
/// Genera automaticamente un UUID v4 como identificador y registra
/// la fecha/hora actual como momento de aplicacion.
#[tauri::command]
pub fn add_rollback_entry(
    app: tauri::AppHandle,
    action_id: String,
    action_name: String,
    previous_state: serde_json::Value,
    revert_script: String,
) -> Result<RollbackEntry, String> {
    let mut entries = read_log(&app)?;

    let entry = RollbackEntry {
        id: Uuid::new_v4().to_string(),
        action_id,
        action_name,
        applied_at: Utc::now(),
        previous_state,
        revert_script,
    };

    entries.push(entry.clone());
    write_log(&app, &entries)?;

    Ok(entry)
}

/// Retorna el registro completo de rollback, ordenado por fecha de aplicacion.
#[tauri::command]
pub fn get_rollback_log(app: tauri::AppHandle) -> Result<Vec<RollbackEntry>, String> {
    let mut entries = read_log(&app)?;
    entries.sort_by(|a, b| b.applied_at.cmp(&a.applied_at));
    Ok(entries)
}

/// Elimina una entrada del registro de rollback por su identificador.
/// No retorna error si el identificador no existe.
#[tauri::command]
pub fn remove_rollback_entry(
    app: tauri::AppHandle,
    entry_id: String,
) -> Result<(), String> {
    let mut entries = read_log(&app)?;
    let original_len = entries.len();
    entries.retain(|e| e.id != entry_id);

    if entries.len() == original_len {
        return Err(format!("Entrada de rollback no encontrada: {}", entry_id));
    }

    write_log(&app, &entries)
}

/// Ejecuta el script de reversion asociado a una entrada del registro de rollback.
///
/// Busca la entrada por `entry_id`, ejecuta su `revert_script` pasando el estado
/// previo capturado como argumento `-PreviousState`, y si la reversion tiene exito
/// elimina la entrada del registro.
#[tauri::command]
pub async fn execute_rollback(
    app: tauri::AppHandle,
    entry_id: String,
) -> Result<super::scripts::ScriptResult, String> {
    let entries = read_log(&app)?;
    let entry = entries
        .iter()
        .find(|e| e.id == entry_id)
        .cloned()
        .ok_or_else(|| format!("Entrada de rollback no encontrada: {}", entry_id))?;

    let previous_state_json = serde_json::to_string(&entry.previous_state)
        .map_err(|e| format!("Error al serializar el estado previo: {}", e))?;

    let result = super::scripts::run_script(
        app.clone(),
        entry.revert_script.clone(),
        vec!["-PreviousState".to_string(), previous_state_json],
    )
    .await?;

    if result.success {
        remove_rollback_entry(app, entry_id)?;
    }

    Ok(result)
}
