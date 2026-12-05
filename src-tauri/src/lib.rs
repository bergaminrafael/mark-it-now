mod appearance;

use serde::Serialize;
use std::fs;
use std::io::Write;
use std::path::{Path, PathBuf};

/// Arquivo aberto: caminho absoluto, nome, pasta para exibir (com ~) e conteúdo.
#[derive(Serialize)]
struct Doc {
    path: String,
    name: String,
    dir: String,
    contents: String,
}

fn pretty_dir(p: &Path) -> String {
    let dir = p.parent().map(Path::to_path_buf).unwrap_or_default();
    let s = dir.to_string_lossy().into_owned();
    match std::env::var("HOME") {
        Ok(h) if !h.is_empty() && s.starts_with(&h) => format!("~{}", &s[h.len()..]),
        _ => s,
    }
}

fn doc(p: &Path, contents: String) -> Doc {
    Doc {
        path: p.to_string_lossy().into_owned(),
        name: p.file_name().map(|n| n.to_string_lossy().into_owned()).unwrap_or_default(),
        dir: pretty_dir(p),
        contents,
    }
}

#[tauri::command]
fn read_file(path: String) -> Result<Doc, String> {
    let p = fs::canonicalize(&path).map_err(|e| format!("{path}: {e}"))?;
    let contents = fs::read_to_string(&p).map_err(|e| format!("{}: {e}", p.display()))?;
    Ok(doc(&p, contents))
}

/// Arquivo passado na linha de comando (`leitor-md arquivo.md`) ou em LEITOR_FILE.
#[tauri::command]
fn initial_file() -> Result<Option<Doc>, String> {
    let arg = std::env::args()
        .skip(1)
        .find(|a| !a.starts_with('-'))
        .or_else(|| std::env::var("LEITOR_FILE").ok().filter(|s| !s.is_empty()));
    match arg {
        Some(a) => read_file(a).map(Some),
        None => Ok(None),
    }
}

/// Grava de forma atômica: temporário na mesma pasta, fsync e rename por cima do original.
/// Assim, uma queda no meio da gravação nunca deixa o arquivo pela metade.
#[tauri::command]
fn save_file(path: String, contents: String) -> Result<Doc, String> {
    let p = PathBuf::from(&path);
    let dir = p.parent().filter(|d| !d.as_os_str().is_empty()).unwrap_or(Path::new("."));
    let name = p.file_name().ok_or("caminho sem nome de arquivo")?.to_string_lossy().into_owned();
    let tmp = dir.join(format!(".{name}.{}.tmp", std::process::id()));
    let res = (|| -> std::io::Result<()> {
        let mut f = fs::File::create(&tmp)?;
        if let Ok(meta) = fs::metadata(&p) {
            f.set_permissions(meta.permissions())?;
        }
        f.write_all(contents.as_bytes())?;
        f.sync_all()?;
        fs::rename(&tmp, &p)?;
        if let Ok(d) = fs::File::open(dir) {
            let _ = d.sync_all();
        }
        Ok(())
    })();
    if let Err(e) = res {
        let _ = fs::remove_file(&tmp);
        return Err(format!("{}: {e}", p.display()));
    }
    let p = fs::canonicalize(&p).unwrap_or(p);
    Ok(doc(&p, String::new()))
}

/// Ajustes de memória do WebKitGTK para um app que só exibe um documento local:
/// cache no modo "visualizador de documento" (o menor), sem cache de páginas para
/// voltar/avançar e sem WebGL.
#[cfg(target_os = "linux")]
fn tune_webkit(wv: tauri::webview::PlatformWebview) {
    use webkit2gtk::{CacheModel, SettingsExt, WebContextExt, WebViewExt};
    let view = wv.inner();
    if let Some(ctx) = view.context() {
        ctx.set_cache_model(CacheModel::DocumentViewer);
    }
    if let Some(settings) = WebViewExt::settings(&view) {
        settings.set_enable_page_cache(false);
        settings.set_enable_webgl(false);
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            #[cfg(target_os = "linux")]
            {
                use tauri::Manager;
                if let Some(w) = app.get_webview_window("main") {
                    w.with_webview(tune_webkit)?;
                }
            }
            appearance::start(app.handle());
            Ok(())
        })
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![read_file, initial_file, save_file, appearance::get_appearance])
        .run(tauri::generate_context!())
        .expect("erro ao iniciar o app");
}
