use tauri::Manager;
// One registered chord, no keyboard hook. A separate message queue owns the registration.
use crate::shell::{host, owner};
use serde_json::json;
use std::{
    ptr::null_mut,
    sync::{mpsc, Mutex},
    thread,
};
use tauri::{State, WebviewWindow};
use windows_sys::Win32::{
    System::Threading::GetCurrentThreadId,
    UI::{Input::KeyboardAndMouse::*, WindowsAndMessaging::*},
};
#[derive(Default)]
pub struct Shortcut(Mutex<Option<(u32, u32)>>, Mutex<Option<(u32, u32)>>);
#[tauri::command]
pub async fn bind_edit(
    window: WebviewWindow,
    state: State<'_, Shortcut>,
    key: String,
    home: Option<bool>,
) -> Result<(), String> {
    owner(&window)?;
    let code = if key.is_empty() {
        0
    } else if key.len() == 1 && key.as_bytes()[0].is_ascii_uppercase() {
        key.as_bytes()[0] as u32
    } else {
        return Err("Invalid key".into());
    };
    let home = home.unwrap_or(false);
    let mut old = (if home { &state.1 } else { &state.0 })
        .lock()
        .map_err(|_| "busy")?;
    if old.is_some_and(|(_, v)| v == code) {
        return Ok(());
    }
    let next = if code == 0 {
        None
    } else {
        let (tx, rx) = mpsc::channel();
        let app = window.app_handle().clone();
        thread::spawn(move || {
            // SAFETY: null HWND binds to this thread. The message buffer lives for the entire loop.
            unsafe {
                let mut message: MSG = std::mem::zeroed();
                PeekMessageW(&mut message, null_mut(), 0, 0, PM_NOREMOVE);
                if RegisterHotKey(null_mut(), 1, MOD_CONTROL | MOD_ALT | MOD_NOREPEAT, code) == 0 {
                    return;
                }
                let _ = tx.send(GetCurrentThreadId());
                while GetMessageW(&mut message, null_mut(), 0, 0) > 0 {
                    if message.message == WM_HOTKEY {
                        if home {
                            crate::shell::dashboard(&app);
                        } else {
                            host(&app, json!({"kind":"tray","action":"edit"}));
                        }
                    }
                }
                UnregisterHotKey(null_mut(), 1);
            }
        });
        Some((rx.recv().map_err(|_| "快捷鍵已被使用")?, code))
    };
    if let Some((id, _)) = old.take() {
        // SAFETY: posts only to the message thread created above.
        unsafe {
            PostThreadMessageW(id, WM_QUIT, 0, 0);
        }
    }
    *old = next;
    Ok(())
}
#[tauri::command]
pub async fn startup(window: WebviewWindow, enabled: Option<bool>) -> Result<bool, String> {
    use std::os::windows::process::CommandExt;
    owner(&window)?;
    let key = r"HKCU\Software\Microsoft\Windows\CurrentVersion\Run";
    let exe = std::env::current_exe().map_err(|e| e.to_string())?;
    // Fixed per-user value only. No shell, elevation or login change on application startup.
    let mut command = std::process::Command::new(super::desktop::system_path()?.join("reg.exe"));
    command.creation_flags(0x08000000);
    command.args([
        match enabled {
            Some(true) => "add",
            Some(false) => "delete",
            None => "query",
        },
        key,
        "/v",
        "IDLE.OS",
    ]);
    if enabled == Some(true) {
        command.args(["/t", "REG_SZ", "/d", &format!("\"{}\"", exe.display())]);
    }
    if enabled.is_some() {
        command.arg("/f");
    }
    let result = command.output().map_err(|e| e.to_string())?;
    if enabled.is_some() && !result.status.success() {
        return Err("無法變更開機啟動".into());
    }
    Ok(enabled.unwrap_or(result.status.success()))
}
