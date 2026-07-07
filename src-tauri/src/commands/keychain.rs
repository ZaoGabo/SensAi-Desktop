// Gestion de la API key de Gemini a traves del keychain del sistema operativo.
// Utiliza el crate `keyring` v3 para almacenamiento seguro de credenciales.

use keyring::Entry;

/// Nombre del servicio en el keychain del sistema operativo.
const SERVICE_NAME: &str = "games.sensai.desktop";
/// Nombre de la clave para la API key de Gemini.
const KEY_NAME: &str = "gemini_api_key";

/// Obtiene la entrada del keychain para la API key.
/// Retorna un error descriptivo si no se puede acceder al almacen de credenciales.
fn get_entry() -> Result<Entry, String> {
    Entry::new(SERVICE_NAME, KEY_NAME)
        .map_err(|e| format!("Error al acceder al almacen de credenciales: {}", e))
}

/// Guarda la API key de Gemini en el keychain del sistema operativo.
#[tauri::command]
pub fn save_api_key(api_key: String) -> Result<(), String> {
    if api_key.trim().is_empty() {
        return Err("La API key no puede estar vacia".to_string());
    }

    let entry = get_entry()?;
    entry
        .set_password(&api_key)
        .map_err(|e| format!("Error al guardar la API key: {}", e))
}

/// Recupera la API key de Gemini desde el keychain del sistema operativo.
/// Retorna None si no se ha guardado ninguna key previamente.
#[tauri::command]
pub fn get_api_key() -> Result<Option<String>, String> {
    let entry = get_entry()?;
    match entry.get_password() {
        Ok(password) => Ok(Some(password)),
        Err(keyring::Error::NoEntry) => Ok(None),
        Err(e) => Err(format!("Error al recuperar la API key: {}", e)),
    }
}

/// Elimina la API key de Gemini del keychain del sistema operativo.
#[tauri::command]
pub fn delete_api_key() -> Result<(), String> {
    let entry = get_entry()?;
    match entry.delete_credential() {
        Ok(()) => Ok(()),
        Err(keyring::Error::NoEntry) => Ok(()), // No es un error si ya no existe
        Err(e) => Err(format!("Error al eliminar la API key: {}", e)),
    }
}
