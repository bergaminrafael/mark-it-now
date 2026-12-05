//! Aparência do sistema lida pelo portal XDG (org.freedesktop.portal.Settings):
//! tema claro/escuro, cor de destaque, contraste, fontes e botões da janela.
//! Funciona no GNOME e em qualquer ambiente com xdg-desktop-portal-gnome/gtk (ex.: niri).

use ashpd::desktop::settings::{ColorScheme, Contrast, Settings};
use futures_util::StreamExt;
use serde::Serialize;
use std::sync::Mutex;
use std::time::Duration;
use tauri::{AppHandle, Emitter, Manager, Runtime, State};

const APPEARANCE: &str = "org.freedesktop.appearance";
const GNOME_IFACE: &str = "org.gnome.desktop.interface";
const GNOME_WM: &str = "org.gnome.desktop.wm.preferences";
/// A leitura inicial acontece antes da janela aparecer; se o portal não responder, segue sem ele.
const STARTUP_TIMEOUT: Duration = Duration::from_millis(600);

#[derive(Serialize, Clone, Debug)]
#[serde(rename_all = "camelCase")]
pub struct Appearance {
    /// "dark", "light" ou "default" (sem preferência)
    color_scheme: &'static str,
    /// "#rrggbb", ou None se o sistema não define cor de destaque
    accent: Option<String>,
    high_contrast: bool,
    ui_font: Option<Font>,
    mono_font: Option<Font>,
    document_font: Option<Font>,
    /// formato do GNOME, ex.: ":minimize,maximize,close"
    button_layout: Option<String>,
}

#[derive(Serialize, Clone, Debug)]
pub struct Font {
    family: String,
    /// em pontos (0 se não informado)
    size: f64,
}

/// "Adwaita Sans 11" -> família "Adwaita Sans", 11 pt
fn parse_font(s: &str) -> Option<Font> {
    let s = s.trim();
    let (family, size) = match s.rsplit_once(' ') {
        Some((f, n)) => match n.parse::<f64>() {
            Ok(n) => (f.trim(), n),
            Err(_) => (s, 0.0),
        },
        None => (s, 0.0),
    };
    (!family.is_empty()).then(|| Font { family: family.to_string(), size })
}

fn hex(r: f64, g: f64, b: f64) -> Option<String> {
    let ok = |v: f64| (0.0..=1.0).contains(&v);
    let c = |v: f64| (v * 255.0).round() as u8;
    (ok(r) && ok(g) && ok(b)).then(|| format!("#{:02x}{:02x}{:02x}", c(r), c(g), c(b)))
}

async fn read(settings: &Settings) -> Appearance {
    let font = |key: &'static str| async move {
        settings.read::<String>(GNOME_IFACE, key).await.ok().and_then(|s| parse_font(&s))
    };
    Appearance {
        color_scheme: match settings.color_scheme().await {
            Ok(ColorScheme::PreferDark) => "dark",
            Ok(ColorScheme::PreferLight) => "light",
            _ => "default",
        },
        accent: settings.accent_color().await.ok().and_then(|c| hex(c.red(), c.green(), c.blue())),
        high_contrast: matches!(settings.contrast().await, Ok(Contrast::High)),
        ui_font: font("font-name").await,
        mono_font: font("monospace-font-name").await,
        document_font: font("document-font-name").await,
        button_layout: settings.read::<String>(GNOME_WM, "button-layout").await.ok(),
    }
}

/// Última aparência lida (o frontend pede ao iniciar e depois ouve o evento "appearance").
#[derive(Default)]
pub struct Current(Mutex<Option<Appearance>>);

#[tauri::command]
pub fn get_appearance(state: State<'_, Current>) -> Option<Appearance> {
    state.0.lock().unwrap().clone()
}

fn publish<R: Runtime>(app: &AppHandle<R>, a: Appearance) {
    if std::env::var_os("MARK_IT_NOW_DEBUG").is_some() {
        eprintln!("mark-it-now: aparência do sistema: {a:?}");
    }
    // tema GTK da janela (diálogos nativos, como o seletor de arquivos, seguem o mesmo esquema)
    if let Some(w) = app.get_webview_window("main") {
        let theme = match a.color_scheme {
            "dark" => Some(tauri::Theme::Dark),
            "light" => Some(tauri::Theme::Light),
            _ => None,
        };
        let _ = w.set_theme(theme);
    }
    *app.state::<Current>().0.lock().unwrap() = Some(a.clone());
    let _ = app.emit("appearance", a);
}

/// Lê a aparência antes de mostrar o documento e passa a acompanhar mudanças do sistema.
pub fn start<R: Runtime>(app: &AppHandle<R>) {
    app.manage(Current::default());
    let first = tauri::async_runtime::block_on(async {
        let settings = tokio::time::timeout(STARTUP_TIMEOUT, Settings::new()).await.ok()?.ok()?;
        let a = tokio::time::timeout(STARTUP_TIMEOUT, read(&settings)).await.ok()?;
        Some((settings, a))
    });
    let Some((settings, initial)) = first else {
        eprintln!("mark-it-now: portal de configurações indisponível; usando a aparência padrão");
        return;
    };
    publish(app, initial);
    let app = app.clone();
    tauri::async_runtime::spawn(async move {
        let Ok(mut changes) = settings.receive_setting_changed().await else { return };
        while let Some(s) = changes.next().await {
            if matches!(s.namespace(), APPEARANCE | GNOME_IFACE | GNOME_WM) {
                // trocar o tema muda várias chaves de uma vez; espera um instante e lê tudo
                tokio::time::sleep(Duration::from_millis(40)).await;
                publish(&app, read(&settings).await);
            }
        }
    });
}
