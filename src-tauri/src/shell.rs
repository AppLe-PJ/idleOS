// Native broker. Only the persistent main webview owns a runtime and may publish state.
use serde::Deserialize;
use serde_json::{json, Value};
use std::collections::HashMap;
use std::{sync::Mutex, time::Duration};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    menu::{Menu, MenuItem, Submenu},
    PhysicalPosition, PhysicalSize,
};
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
    restore(app, false);
}
pub fn restore(app: &AppHandle, recover: bool) {
    if let Some(w) = app.get_webview_window("main") {
        let _ = w.show();
        let _ = w.unminimize();
        let _ = w.set_focus();
    }
    host(app, json!({"kind":"dashboard","recover":recover}));
}
#[derive(Clone, PartialEq, Deserialize)]
struct Layout {
    x: i32,
    y: i32,
    w: u32,
    h: u32,
    min_w: u32,
    min_h: u32,
    pin: bool,
    pass: bool,
    locked: bool,
    #[serde(default)]
    revision: u64,
}
#[derive(Deserialize)]
pub struct Surface {
    id: String,
    width: f64,
    height: f64,
    frame: Value,
    layout: Layout,
}
#[derive(Default)]
pub struct Broker(Mutex<bool>, Mutex<HashMap<String, Layout>>);
fn sync(main: Window, items: Vec<Surface>, visible: bool) -> tauri::Result<()> {
    let app = main.app_handle();
    let broker = app.state::<Broker>();
    for (label, w) in app.webview_windows() {
        if let Some(id) = label.strip_prefix("tile-") {
            if !items.iter().any(|s| s.id == id) {
                broker.1.lock().unwrap().remove(&label);
                w.hide()?;
                w.destroy()?;
            }
        }
    }
    for item in items {
        let label = format!("tile-{}", item.id);
        let existing = app.get_webview_window(&label);
        let creating = existing.is_none();
        let w = if let Some(w) = existing {
            w
        } else {
            let w = WebviewWindowBuilder::new(app, &label, WebviewUrl::App("index.html".into()))
                .title(format!("IDLE.OS · {}", item.id))
                .decorations(false)
                .shadow(false)
                .transparent(true)
                .background_color(tauri::window::Color(0, 0, 0, 0))
                .skip_taskbar(true)
                .focused(false)
                .visible(false)
                .resizable(!item.layout.locked && item.id != "hub" && !item.id.starts_with("bar"))
                .inner_size(item.width, item.height)
                .build()?;
            w
        };
        let l = &item.layout;
        let previous = broker.1.lock().unwrap().get(&label).cloned();
        if creating || previous.as_ref() != Some(l) {
            w.set_ignore_cursor_events(l.pass)?;
            w.set_always_on_top(l.pin)?;
            w.set_resizable(!l.locked && item.id != "hub" && !item.id.starts_with("bar"))?;
            w.set_min_size(Some(PhysicalSize::new(l.min_w, l.min_h)))?;
            w.set_position(PhysicalPosition::new(l.x, l.y))?;
            w.set_size(PhysicalSize::new(l.w, l.h))?;
            broker.1.lock().unwrap().insert(label, item.layout);
        }
        if creating {
            w.show()?;
        }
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
    if items.len() > 45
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
#[tauri::command]
pub async fn gesture(
    window: tauri::Window,
    resize: bool,
    free: Option<bool>,
    group: Option<bool>,
) -> Result<(), String> {
    let app = window.app_handle();
    let unlocked = app
        .state::<Broker>()
        .1
        .lock()
        .map_err(|_| "busy")?
        .get(window.label())
        .is_some_and(|l| !l.locked && !l.pass);
    if !unlocked {
        return Err("Locked".into());
    }
    // A hidden host WebView may throttle timers to 1 Hz. Sample the moving HWND
    // only during a gesture and send changed bounds, including the final release.
    use std::sync::atomic::{AtomicU64, Ordering};
    static SEQUENCE: AtomicU64 = AtomicU64::new(0);
    let token = SEQUENCE.fetch_add(1, Ordering::Relaxed) + 1;
    let id = window.label().trim_start_matches("tile-").to_owned();
    let hwnd = window.hwnd().map_err(|e| e.to_string())?.0 as usize;
    host(
        app,
        json!({"kind":"gesture","id":id,"resize":resize,"free":free.unwrap_or(false),"group":group.unwrap_or(false),"token":token}),
    );
    let handle = app.clone();
    std::thread::spawn(move || {
        use windows_sys::Win32::{
            Foundation::RECT,
            UI::{
                Input::KeyboardAndMouse::{GetAsyncKeyState, VK_LBUTTON, VK_MENU},
                WindowsAndMessaging::GetWindowRect,
            },
        };
        let mut last = None;
        loop {
            std::thread::sleep(Duration::from_millis(15));
            let mut rect = RECT::default();
            // The application owns this HWND. Only inspect the drag modifiers.
            let (valid, held, alt) = unsafe {
                (
                    GetWindowRect(hwnd as _, &mut rect) != 0,
                    GetAsyncKeyState(VK_LBUTTON as i32) < 0,
                    GetAsyncKeyState(VK_MENU as i32) < 0,
                )
            };
            let next = (rect.left, rect.top, rect.right, rect.bottom, alt);
            if !valid || !held || last != Some(next) {
                last = Some(next);
                host(
                    &handle,
                    json!({"kind":"motion","token":token,"id":id,"bounds":{"x":rect.left,"y":rect.top,"w":rect.right-rect.left,"h":rect.bottom-rect.top,"held":valid&&held,"alt":alt}}),
                );
            }
            if !valid || !held {
                break;
            }
        }
    });
    let w = window;
    if resize {
        w.start_resize_dragging(tauri_runtime::ResizeDirection::SouthEast)
    } else {
        w.start_dragging()
    }
    .map_err(|e| e.to_string())
}
#[tauri::command]
pub async fn measure_tile(
    window: Window,
    id: String,
    dragging: Option<bool>,
) -> Result<Value, String> {
    owner(&window)?;
    let w = window
        .app_handle()
        .get_webview_window(&format!("tile-{id}"))
        .ok_or("No tile")?;
    let p = w.outer_position().map_err(|e| e.to_string())?;
    let s = w.inner_size().map_err(|e| e.to_string())?;
    // Only sample the mouse button and Alt during a user-initiated move.
    // No hooks, character input or activity tracking.
    use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_LBUTTON, VK_MENU};
    let down = |key: u16| dragging.unwrap_or(false) && unsafe { GetAsyncKeyState(key as i32) < 0 };
    Ok(
        json!({"x":p.x,"y":p.y,"w":s.width,"h":s.height,"held":down(VK_LBUTTON),"alt":down(VK_MENU)}),
    )
}
pub fn close(window: &tauri::Window, event: &WindowEvent) {
    // A native resize border can initiate a resize without a WebView pointer event.
    // Do not treat programmatic repositions as user layout changes.
    if let WindowEvent::Resized(size) = event {
        use windows_sys::Win32::UI::Input::KeyboardAndMouse::{GetAsyncKeyState, VK_LBUTTON};
        if let Some(id) = window.label().strip_prefix("tile-") {
            // SAFETY: only query the left button while the window is being resized.
            if id != "hub" && unsafe { GetAsyncKeyState(VK_LBUTTON as i32) < 0 } {
                host(
                    window.app_handle(),
                    json!({"kind":"border","id":id,"width":size.width,"height":size.height}),
                );
            }
        }
    }
    if let WindowEvent::CloseRequested { api, .. } = event {
        api.prevent_close();
        host(
            window.app_handle(),
            json!({"kind":"close","label":window.label()}),
        );
    }
}
pub fn install(app: &tauri::App) -> tauri::Result<()> {
    app.manage(Broker(Mutex::new(true), Mutex::default()));
    let menu = Menu::new(app)?;
    let entry = |id: &str, name: &str| MenuItem::with_id(app, id, name, true, None::<&str>);
    menu.append(&entry("main", "開啟主介面")?)?;
    menu.append(&entry("toggle", "顯示／隱藏桌面")?)?;
    let spaces = Submenu::new(app, "工作空間", true)?;
    spaces.append(&entry("space", "管理工作空間")?)?;
    spaces.append(&entry("next", "下一個工作空間")?)?;
    menu.append(&spaces)?;
    menu.append(&entry("settings", "設定")?)?;
    let advanced = Submenu::new(app, "進階操作", true)?;
    for (id, name) in [
        ("edit", "編輯佈局"),
        ("hub", "找回浮動控制器"),
        ("recover", "恢復滑鼠操作"),
        ("gaming", "Gaming · 隱藏並繼續生產"),
        ("pause", "暫停／恢復動畫"),
    ] {
        advanced.append(&entry(id, name)?)?;
    }
    menu.append(&advanced)?;
    menu.append(&entry("quit", "完全結束")?)?;
    TrayIconBuilder::with_id("idle")
        .icon(app.default_window_icon().expect("app icon").clone())
        .tooltip("IDLE.OS")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| {
            let action = event.id().as_ref();
            if action == "main" {
                dashboard(app);
                return;
            }
            if action == "recover" || action == "edit" {
                for (label, w) in app.webview_windows() {
                    if label.starts_with("tile-") {
                        let _ = w.set_ignore_cursor_events(false);
                    }
                }
            }
            host(app, json!({"kind":"tray","action":action}));
        })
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

// Geometry-only IPC. These small layered Win32 surfaces have no WebView, focus,
// hit testing or taskbar entry. Their bounds are physical desktop coordinates.
#[derive(Deserialize)]
pub struct MoveTile {
    id: String,
    x: i32,
    y: i32,
    w: i32,
    h: i32,
}
#[derive(Deserialize)]
pub struct Shade {
    x: i32,
    y: i32,
    w: i32,
    h: i32,
    alpha: u8,
}
#[tauri::command]
pub fn drag_frame(window: Window, moves: Vec<MoveTile>, shades: Vec<Shade>) -> Result<(), String> {
    owner(&window)?;
    if moves.len() > 45 || shades.len() > 12 {
        return Err("Invalid drag".into());
    }
    let app = window.app_handle().clone();
    window
        .run_on_main_thread(move || draw_frame(app, moves, shades))
        .map_err(|e| e.to_string())
}
fn draw_frame(app: AppHandle, moves: Vec<MoveTile>, shades: Vec<Shade>) {
    use std::cell::RefCell;
    use std::ptr::null_mut;
    use windows_sys::Win32::UI::WindowsAndMessaging::*;
    thread_local! {static LAYERS:RefCell<Vec<windows_sys::Win32::Foundation::HWND>>=const{RefCell::new(Vec::new())};}
    for m in moves {
        if let Some(w) = app.get_webview_window(&format!("tile-{}", m.id)) {
            if let Ok(hwnd) = w.hwnd() {
                // No activation or z-order changes for the follower windows.
                unsafe {
                    SetWindowPos(
                        hwnd.0 as _,
                        null_mut(),
                        m.x,
                        m.y,
                        m.w,
                        m.h,
                        SWP_NOACTIVATE | SWP_NOZORDER,
                    );
                }
            }
        }
    }
    LAYERS.with(|pool| {
        let mut pool = pool.borrow_mut();
        // All overlay handles are created, reused and destroyed by the UI thread.
        unsafe {
            while pool.len() > shades.len() {
                DestroyWindow(pool.pop().unwrap());
            }
            for (i, r) in shades.iter().enumerate() {
                if i == pool.len() {
                    let h = CreateWindowExW(
                        WS_EX_LAYERED | WS_EX_TOOLWINDOW | WS_EX_TRANSPARENT | WS_EX_NOACTIVATE,
                        windows_sys::w!("STATIC"),
                        std::ptr::null(),
                        WS_POPUP | 4, /* SS_BLACKRECT */
                        0,
                        0,
                        1,
                        1,
                        null_mut(),
                        null_mut(),
                        null_mut(),
                        std::ptr::null(),
                    );
                    if h.is_null() {
                        break;
                    }
                    pool.push(h);
                }
                SetLayeredWindowAttributes(pool[i], 0, r.alpha, LWA_ALPHA);
                SetWindowPos(
                    pool[i],
                    HWND_TOPMOST,
                    r.x,
                    r.y,
                    r.w,
                    r.h,
                    SWP_NOACTIVATE | SWP_SHOWWINDOW,
                );
            }
        }
    });
}
