use tauri::Manager;

/// Makes the window invisible to screen capture and screen sharing on macOS.
/// NSWindowSharingNone = 0 via AppKit.
#[cfg(target_os = "macos")]
fn make_window_private(window: &tauri::WebviewWindow) {
    use std::ffi::c_void;

    if let Ok(raw_ptr) = window.ns_window() {
        unsafe {
            // Use objc2 runtime to call setSharingType:0 (NSWindowSharingNone)
            use objc2::runtime::{AnyObject, Sel};
            use objc2::msg_send;

            let ns_window = raw_ptr as *mut AnyObject;
            if !ns_window.is_null() {
                let _: () = msg_send![&*ns_window, setSharingType: 0usize];
                let _: () = msg_send![&*ns_window, setTitlebarAppearsTransparent: true];
                let _: () = msg_send![&*ns_window, setMovableByWindowBackground: true];
            }
        }
    }
}

#[tauri::command]
async fn ask_claude(api_key: String, prompt: String, system: String) -> Result<String, String> {
    let client = reqwest::Client::new();

    let body = serde_json::json!({
        "model": "claude-haiku-4-5-20251001",
        "max_tokens": 1024,
        "system": system,
        "messages": [
            { "role": "user", "content": prompt }
        ]
    });

    let response = client
        .post("https://api.anthropic.com/v1/messages")
        .header("x-api-key", &api_key)
        .header("anthropic-version", "2023-06-01")
        .header("content-type", "application/json")
        .json(&body)
        .send()
        .await
        .map_err(|e| e.to_string())?;

    let json: serde_json::Value = response.json().await.map_err(|e| e.to_string())?;

    if let Some(err) = json.get("error") {
        return Err(format!(
            "API error: {}",
            err.get("message")
                .and_then(|m| m.as_str())
                .unwrap_or("Unknown")
        ));
    }

    let text = json["content"][0]["text"]
        .as_str()
        .unwrap_or("No response")
        .to_string();

    Ok(text)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .invoke_handler(tauri::generate_handler![ask_claude])
        .setup(|app| {
            let window = app.get_webview_window("main").unwrap();
            window.set_decorations(false)?;
            window.set_always_on_top(true)?;

            #[cfg(target_os = "macos")]
            make_window_private(&window);

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running ghost");
}
