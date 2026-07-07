// Punto de entrada principal de la aplicacion de escritorio.
// Delega toda la configuracion a lib.rs.

#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    sensai_desktop_lib::run();
}
