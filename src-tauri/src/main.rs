#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod analysis;
#[cfg(windows)]
mod controls;
mod monitor;
#[cfg(windows)]
mod shell;
mod storage;
#[cfg(windows)]
mod desktop {
    use super::{analysis, controls, monitor, shell, storage};
    use std::{
        ffi::OsString, os::windows::ffi::OsStringExt, path::PathBuf, process::Command, sync::Mutex,
    };
    use tauri::{Manager, State};
    type Db = Mutex<rusqlite::Connection>;
    type Cpu = Mutex<Option<monitor::Times>>;
    #[tauri::command]
    fn read_state(window: tauri::WebviewWindow, db: State<Db>) -> Result<Option<String>, String> {
        shell::owner(&window)?;
        let db = db.lock().map_err(|_| "busy")?;
        storage::load(&db).map_err(|e| e.to_string())
    }
    #[tauri::command]
    fn write_state(
        window: tauri::WebviewWindow,
        db: State<Db>,
        state: String,
    ) -> Result<(), String> {
        shell::owner(&window)?;
        if state.len() > 1_048_576
            || !serde_json::from_str::<serde_json::Value>(&state).is_ok_and(|v| {
                v["version"] == 3 && v["main"]["game"].is_object() && v["lab"]["game"].is_object()
            })
        {
            return Err("Invalid save".into());
        }
        let db = db.lock().map_err(|_| "busy")?;
        storage::save(&db, &state).map_err(|e| e.to_string())
    }
    #[tauri::command]
    fn metrics(
        window: tauri::WebviewWindow,
        previous: State<Cpu>,
    ) -> Result<serde_json::Value, String> {
        shell::owner(&window)?;
        let mut last = previous.lock().map_err(|_| "busy")?;
        let (now, ram) = monitor::read();
        let cpu = last.zip(now).and_then(|(a, b)| monitor::usage(a, b));
        *last = now;
        Ok(serde_json::json!({"cpu":cpu,"ram":ram}))
    }
    fn system_dir() -> Result<Vec<u16>, String> {
        let mut path = vec![0u16; 32768];
        // SAFETY: buffer length is measured in UTF-16 units, including room for NUL.
        let n = unsafe {
            windows_sys::Win32::System::SystemInformation::GetSystemDirectoryW(
                path.as_mut_ptr(),
                path.len() as u32,
            )
        } as usize;
        if n == 0 || n >= path.len() {
            return Err("System directory unavailable".into());
        }
        path.truncate(n + 1);
        Ok(path)
    }
    pub fn system_path() -> Result<PathBuf, String> {
        let dir = system_dir()?;
        Ok(PathBuf::from(OsString::from_wide(&dir[..dir.len() - 1])))
    }
    #[tauri::command]
    fn start_tool(window: tauri::WebviewWindow, app: &str) -> Result<(), String> {
        shell::owner(&window)?;
        let name = match app {
            "calc" => "calc.exe",
            "notepad" => "notepad.exe",
            _ => return Err("Unknown tool".into()),
        };
        let dir = system_dir()?;
        let root = PathBuf::from(OsString::from_wide(&dir[..dir.len() - 1]));
        Command::new(root.join(name))
            .current_dir(root)
            .spawn()
            .map(|_| ())
            .map_err(|e| e.to_string())
    }
    #[tauri::command]
    fn disk_space(window: tauri::WebviewWindow) -> Result<(u64, u64), String> {
        shell::owner(&window)?;
        let path = system_dir()?;
        let (mut free, mut total) = (0, 0);
        // SAFETY: NUL-terminated path, two live outputs and optional third output omitted.
        if unsafe {
            windows_sys::Win32::Storage::FileSystem::GetDiskFreeSpaceExW(
                path.as_ptr(),
                &mut free,
                &mut total,
                std::ptr::null_mut(),
            )
        } == 0
        {
            return Err("Disk unavailable".into());
        }
        Ok((free, total))
    }
    #[tauri::command]
    async fn preview_files(
        window: tauri::WebviewWindow,
        app: tauri::AppHandle,
        scope: String,
    ) -> Result<analysis::Preview, String> {
        shell::owner(&window)?;
        let root = match scope.as_str() {
            "desktop" => app.path().desktop_dir(),
            "downloads" => app.path().download_dir(),
            "temp" => app.path().temp_dir(),
            _ => return Err("Unsupported location".into()),
        }
        .map_err(|_| "Location unavailable")?;
        tauri::async_runtime::spawn_blocking(move || analysis::scan(&root, 5000))
            .await
            .map_err(|_| "Preview failed")?
    }
    pub fn run() {
        tauri::Builder::default()
            .plugin(tauri_plugin_single_instance::init(|app, _, _| {
                shell::dashboard(app);
            }))
            .on_window_event(shell::close)
            .setup(|app| {
                let dir = app.path().app_local_data_dir()?;
                std::fs::create_dir_all(&dir)?;
                app.manage(Mutex::new(storage::open(&dir.join("idle.sqlite3"))?));
                app.manage(Mutex::new(monitor::read().0));
                app.manage(controls::Shortcut::default());
                shell::install(app)?;
                Ok(())
            })
            .invoke_handler(tauri::generate_handler![
                shell::gesture,
                shell::measure_tile,
                shell::drag_frame,
                controls::bind_edit,
                controls::startup,
                shell::sync_windows,
                shell::widget_input,
                shell::finish,
                read_state,
                write_state,
                metrics,
                start_tool,
                disk_space,
                preview_files
            ])
            .run(tauri::generate_context!())
            .expect("IDLE.OS failed to start");
    }
}
fn main() {
    #[cfg(windows)]
    desktop::run();
    #[cfg(not(windows))]
    eprintln!("Please build the desktop edition on Windows 11.");
}
