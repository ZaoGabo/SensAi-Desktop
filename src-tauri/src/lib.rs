// Punto de entrada de la biblioteca del backend de SensAi Desktop.
// Configura el runtime de Tauri, registra plugins y expone los comandos IPC al frontend.

mod commands;

/// Inicializa y ejecuta la aplicacion Tauri con todos los plugins y comandos registrados.
///
/// Esta funcion es invocada desde main.rs y configura:
/// - Plugin de shell para la ejecucion de scripts PowerShell
/// - Todos los comandos IPC disponibles para el frontend
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            // Gestion de API keys via keychain del sistema operativo
            commands::keychain::save_api_key,
            commands::keychain::get_api_key,
            commands::keychain::delete_api_key,
            // Ejecucion segura de scripts PowerShell
            commands::scripts::run_script,
            // Informacion del sistema
            commands::system_info::get_system_info,
            commands::processes::list_processes,
            // Gestion del registro de rollback
            commands::rollback::add_rollback_entry,
            commands::rollback::get_rollback_log,
            commands::rollback::remove_rollback_entry,
            commands::rollback::execute_rollback,
        ])
        .run(tauri::generate_context!())
        .expect("Error fatal al iniciar la aplicacion SensAi Desktop");
}
