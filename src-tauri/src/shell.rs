// Native broker. Only the persistent main webview owns a runtime and may publish state.
use serde::Deserialize;
use serde_json::{json, Value};
use std::{sync::Mutex, time::Duration};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    AppHandle, Manager, WebviewUrl, WebviewWindow as Window, WebviewWindowBuilder, WindowEvent,
};

pub fn owner(w: &Window) -> Result<(), String> {
    if w.label() == "main" {
        Ok(())
    } else {
        Err("Host only".into())
    }
}
fn send(w: &Window, message: Value) -> tauri::Result<()> {
    // Serialize the whole payload as JSON, including task text. Never interpolate user code.
    w.eval(format!("window.__idleReceive?.({message})"))
}
pub fn host(app: &AppHandle, message: Value) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = send(&w, message);
    }
}
pub fn dashboard(app: &AppHandle) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
    host(app, json!({"kind":"dashboard"}));
}
#[derive(Deserialize)]
pub struct Surface {
    id: String,
    width: f64,
    height: f64,
    frame: Value,
}
#[derive(Default)]
pub struct Broker(pub Mutex<bool>);
fn sync(main: Window, items: Vec<Surface>, visible: bool) -> tauri::Result<()> {
    let app = main.app_handle();
    for (label, w) in app.webview_windows() {
        if let Some(id) = label.strip_prefix("tile-") {
            if !items.iter().any(|s| s.id == id) {
                w.hide()?;
                w.destroy()?;
            }
        }
    }
    for (index, item) in items.into_iter().enumerate() {
        let label = format!("tile-{}", item.id);
        let w = if let Some(w) = app.get_webview_window(&label) {
            w
        } else {
            let w = WebviewWindowBuilder::new(app, &label, WebviewUrl::App("index.html".into()))
                .title(format!("IDLE.OS · {}", item.id))
                .decorations(false)
                .shadow(false)
                .transparent(true)
                .skip_taskbar(true)
                .focused(false)
                .visible(false)
                .resizable(false)
                .position(
                    30. + (index % 5) as f64 * 160.,
                    42. + (index / 5) as f64 * 138.,
                )
                .inner_size(item.width, item.height)
                .build()?;
            w.show()?;
            w
        };
        send(&w, item.frame)?;
    }
    let state = app.state::<Broker>();
    let mut shown = state.0.lock().unwrap();
    if *shown != visible {
        if visible {
            main.show()?;
            main.unminimize()?;
        } else {
            main.hide()?;
        }
        *shown = visible;
    }
    Ok(())
}
#[tauri::command]
pub async fn sync_windows(
    window: Window,
    items: Vec<Surface>,
    visible: bool,
) -> Result<(), String> {
    owner(&window)?;
    if items.len() > 22
        || items.iter().any(|s| {
            s.id.is_empty()
                || s.id.len() > 16
                || !s.id.bytes().all(|b| b.is_ascii_lowercase())
                || !(40.0..=2000.).contains(&s.width)
                || !(40.0..=2000.).contains(&s.height)
        })
    {
        return Err("Invalid surface".into());
    }
    sync(window, items, visible).map_err(|e| e.to_string())
}
#[tauri::command]
pub fn widget_input(window: Window, body: Value) -> Result<(), String> {
    let id = window
        .label()
        .strip_prefix("tile-")
        .ok_or("Invalid source")?;
    if body.to_string().len() > 4096 {
        return Err("Too large".into());
    }
    host(
        window.app_handle(),
        json!({"kind":"input","id":id,"body":body}),
    );
    Ok(())
}
#[tauri::command]
pub fn finish(window: Window) -> Result<(), String> {
    owner(&window)?;
    window.app_handle().exit(0);
    Ok(())
}
pub fn close(window: &tauri::Window, event: &WindowEvent) {
    if let WindowEvent::CloseRequested { api, .. } = event {
        api.prevent_close();
        host(
            window.app_handle(),
            json!({"kind":"close","label":window.label()}),
        );
    }
}
pub fn install(app: &tauri::App) -> tauri::Result<()> {
    app.manage(Broker(Mutex::new(true)));
    TrayIconBuilder::with_id("idle")
        .icon(app.default_window_icon().expect("app icon").clone())
        .tooltip("IDLE.OS")
        .on_tray_icon_event(|tray, event| {
            if matches!(
                event,
                TrayIconEvent::Click {
                    button: MouseButton::Left,
                    button_state: MouseButtonState::Up,
                    ..
                }
            ) {
                dashboard(tray.app_handle());
            }
        })
        .build(app)?;
    let handle = app.handle().clone();
    // The WebView timer budget can be reduced while hidden. One native wake-up, never one per tile.
    std::thread::spawn(move || loop {
        std::thread::sleep(Duration::from_secs(1));
        host(&handle, json!({"kind":"pulse"}));
    });
    Ok(())
}
