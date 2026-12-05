//! O documento aberto: de onde vêm as imagens relativas (protocolo `doc://`), como resolver
//! links para outros arquivos e o observador que avisa quando o arquivo muda no disco.

use notify::event::{AccessKind, AccessMode};
use notify::{EventKind, RecommendedWatcher, RecursiveMode, Watcher};
use serde_json::json;
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::sync::mpsc;
use std::time::Duration;
use tauri::http::{Request, Response, StatusCode};
use tauri::{AppHandle, Emitter, Manager, Runtime, UriSchemeContext, UriSchemeResponder};

/// Arquivo aberto, a raiz de onde ele pode puxar imagens e o observador do arquivo.
#[derive(Default)]
pub struct Opened {
    inner: Mutex<Inner>,
}

#[derive(Default)]
struct Inner {
    file: Option<PathBuf>,
    root: Option<PathBuf>,
    _watcher: Option<RecommendedWatcher>,
}

/// Raiz para imagens: o repositório git que contém o arquivo (para `../img.png` e `/img.png`,
/// como no GitHub) ou, fora de um repositório, a pasta do próprio arquivo.
fn root_of(file: &Path) -> PathBuf {
    let dir = file.parent().unwrap_or(Path::new("/"));
    dir.ancestors()
        .find(|a| a.join(".git").exists())
        .unwrap_or(dir)
        .to_path_buf()
}

/// Passa a tratar `file` (caminho canônico) como o documento aberto.
pub fn set_current<R: Runtime>(app: &AppHandle<R>, file: &Path) {
    let watcher = watch(app, file)
        .map_err(|e| eprintln!("mark-it-now: não consegui observar {}: {e}", file.display()))
        .ok();
    let opened = app.state::<Opened>();
    let mut st = opened.inner.lock().unwrap();
    st.root = Some(root_of(file));
    st.file = Some(file.to_path_buf());
    st._watcher = watcher; // o anterior é descartado e a thread dele termina
}

/// Resolve uma referência do documento: relativa à pasta do arquivo, ou `/…` relativa à raiz.
fn resolve_ref(file: &Path, root: &Path, r: &str) -> Option<PathBuf> {
    let dir = file.parent()?;
    let candidates = match r.strip_prefix('/') {
        Some(rest) => vec![root.join(rest), PathBuf::from(r)],
        None => vec![dir.join(r)],
    };
    candidates.into_iter().find_map(|p| fs::canonicalize(p).ok())
}

/// Caminho absoluto de um link do documento (ex.: `outro.md`, `../docs/a.md`). O arquivo precisa existir.
#[tauri::command]
pub fn resolve_link(href: String, state: tauri::State<'_, Opened>) -> Result<String, String> {
    let st = state.inner.lock().unwrap();
    let (Some(file), Some(root)) = (&st.file, &st.root) else {
        return Err("nenhum arquivo aberto".into());
    };
    resolve_ref(file, root, &href)
        .map(|p| p.to_string_lossy().into_owned())
        .ok_or_else(|| format!("{href}: arquivo não encontrado"))
}

const IMAGE_TYPES: &[(&str, &str)] = &[
    ("png", "image/png"),
    ("jpg", "image/jpeg"),
    ("jpeg", "image/jpeg"),
    ("gif", "image/gif"),
    ("webp", "image/webp"),
    ("avif", "image/avif"),
    ("svg", "image/svg+xml"),
    ("bmp", "image/bmp"),
    ("ico", "image/x-icon"),
];

fn image_type(p: &Path) -> Option<&'static str> {
    let ext = p.extension()?.to_str()?.to_ascii_lowercase();
    IMAGE_TYPES.iter().find(|(e, _)| *e == ext).map(|(_, t)| *t)
}

fn status(code: StatusCode) -> Response<Vec<u8>> {
    Response::builder().status(code).body(Vec::new()).unwrap()
}

/// `doc://localhost/<referência codificada>`: só imagens, só dentro da raiz do documento.
fn serve(file: Option<PathBuf>, root: Option<PathBuf>, uri_path: &str) -> Response<Vec<u8>> {
    let (Some(file), Some(root)) = (file, root) else { return status(StatusCode::NOT_FOUND) };
    let raw = uri_path.trim_start_matches('/');
    let Ok(r) = percent_encoding::percent_decode_str(raw).decode_utf8() else {
        return status(StatusCode::BAD_REQUEST);
    };
    let Some(p) = resolve_ref(&file, &root, &r) else { return status(StatusCode::NOT_FOUND) };
    if !p.starts_with(&root) {
        return status(StatusCode::FORBIDDEN);
    }
    let Some(mime) = image_type(&p) else { return status(StatusCode::FORBIDDEN) };
    match fs::read(&p) {
        Ok(bytes) => Response::builder()
            .header("Content-Type", mime)
            .header("Cache-Control", "no-cache")
            .body(bytes)
            .unwrap(),
        Err(_) => status(StatusCode::NOT_FOUND),
    }
}

pub fn protocol<R: Runtime>(ctx: UriSchemeContext<'_, R>, req: Request<Vec<u8>>, responder: UriSchemeResponder) {
    let (file, root) = {
        let opened = ctx.app_handle().state::<Opened>();
        let st = opened.inner.lock().unwrap();
        (st.file.clone(), st.root.clone())
    };
    let path = req.uri().path().to_string();
    std::thread::spawn(move || responder.respond(serve(file, root, &path)));
}

/// Observa a pasta (salvamentos atômicos trocam o arquivo, então observar só o arquivo não basta)
/// e emite "file-changed" com o conteúdo novo, uma vez por rajada de eventos.
fn watch<R: Runtime>(app: &AppHandle<R>, file: &Path) -> notify::Result<RecommendedWatcher> {
    let dir = file.parent().unwrap_or(Path::new("/")).to_path_buf();
    let name = file.file_name().map(|n| n.to_os_string());
    let (tx, rx) = mpsc::channel::<()>();
    let mut watcher = notify::recommended_watcher(move |res: notify::Result<notify::Event>| {
        let Ok(ev) = res else { return };
        let relevant = match ev.kind {
            EventKind::Access(AccessKind::Close(AccessMode::Write)) => true,
            EventKind::Access(_) => false, // leituras (inclusive as do próprio app) não contam
            _ => true,
        };
        if relevant && ev.paths.iter().any(|p| p.file_name().map(|n| n.to_os_string()) == name) {
            let _ = tx.send(());
        }
    })?;
    watcher.watch(&dir, RecursiveMode::NonRecursive)?;
    let app = app.clone();
    let target = file.to_path_buf();
    std::thread::spawn(move || {
        while rx.recv().is_ok() {
            std::thread::sleep(Duration::from_millis(150));
            while rx.try_recv().is_ok() {}
            let path = target.to_string_lossy();
            let payload = match fs::read_to_string(&target) {
                Ok(contents) => json!({"path": path, "contents": contents}),
                Err(_) if !target.exists() => json!({"path": path, "removed": true}),
                Err(_) => continue, // não é UTF-8, ou sem permissão: mantém o que está aberto
            };
            let _ = app.emit("file-changed", payload);
        }
    });
    Ok(watcher)
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::os::unix::fs::symlink;

    /// Pasta temporária com um "repositório" (com .git), um documento, imagens e um segredo fora da raiz.
    ///   <tmp>/repo/.git/  repo/img/raiz.png  repo/docs/doc.md  repo/docs/local.svg  repo/docs/script.sh
    ///   repo/docs/atalho.png -> ../../fora/segredo.png      <tmp>/fora/segredo.png
    struct Cenario {
        base: PathBuf,
        doc: PathBuf,
        root: PathBuf,
    }
    impl Cenario {
        fn novo(nome: &str) -> Self {
            let base = std::env::temp_dir().join(format!("mark-it-now-teste-{}-{nome}", std::process::id()));
            let _ = fs::remove_dir_all(&base);
            let repo = base.join("repo");
            for d in [".git", "img", "docs"] {
                fs::create_dir_all(repo.join(d)).unwrap();
            }
            fs::create_dir_all(base.join("fora")).unwrap();
            fs::write(repo.join("img/raiz.png"), b"png-raiz").unwrap();
            fs::write(repo.join("docs/doc.md"), "# doc").unwrap();
            fs::write(repo.join("docs/local.svg"), "<svg/>").unwrap();
            fs::write(repo.join("docs/script.sh"), "echo oi").unwrap();
            fs::write(base.join("fora/segredo.png"), b"segredo").unwrap();
            symlink("../../fora/segredo.png", repo.join("docs/atalho.png")).unwrap();
            let doc = fs::canonicalize(repo.join("docs/doc.md")).unwrap();
            let root = root_of(&doc);
            Cenario { base, doc, root }
        }
        fn get(&self, uri_path: &str) -> Response<Vec<u8>> {
            serve(Some(self.doc.clone()), Some(self.root.clone()), uri_path)
        }
    }
    impl Drop for Cenario {
        fn drop(&mut self) {
            let _ = fs::remove_dir_all(&self.base);
        }
    }

    #[test]
    fn raiz_e_o_repositorio_git_ou_a_pasta_do_arquivo() {
        let c = Cenario::novo("raiz");
        assert_eq!(c.root, fs::canonicalize(c.base.join("repo")).unwrap());
        let solto = fs::canonicalize(c.base.join("fora/segredo.png")).unwrap();
        assert_eq!(root_of(&solto), fs::canonicalize(c.base.join("fora")).unwrap());
    }

    #[test]
    fn serve_imagens_relativas_e_a_partir_da_raiz() {
        let c = Cenario::novo("serve");
        for p in ["/local.svg", "/..%2Fimg%2Fraiz.png", "/%2Fimg%2Fraiz.png"] {
            let r = c.get(p);
            assert_eq!(r.status(), StatusCode::OK, "{p}");
        }
        let r = c.get("/local.svg");
        assert_eq!(r.headers()["Content-Type"], "image/svg+xml");
        assert_eq!(r.body(), b"<svg/>");
        assert_eq!(c.get("/..%2Fimg%2Fraiz.png").body(), b"png-raiz");
    }

    #[test]
    fn recusa_o_que_sai_da_raiz() {
        let c = Cenario::novo("fora");
        let segredo = fs::canonicalize(c.base.join("fora/segredo.png")).unwrap();
        let absoluto = format!("/{}", percent_encoding::utf8_percent_encode(&segredo.to_string_lossy(), percent_encoding::NON_ALPHANUMERIC));
        for p in ["/..%2F..%2Ffora%2Fsegredo.png", "/../../fora/segredo.png", "/atalho.png", absoluto.as_str()] {
            assert_eq!(c.get(p).status(), StatusCode::FORBIDDEN, "{p}");
        }
    }

    #[test]
    fn so_serve_imagens() {
        let c = Cenario::novo("tipos");
        assert_eq!(c.get("/script.sh").status(), StatusCode::FORBIDDEN);
        assert_eq!(c.get("/doc.md").status(), StatusCode::FORBIDDEN);
    }

    #[test]
    fn erros_de_entrada() {
        let c = Cenario::novo("erros");
        assert_eq!(c.get("/nao-existe.png").status(), StatusCode::NOT_FOUND);
        assert_eq!(c.get("/%FF.png").status(), StatusCode::BAD_REQUEST);
        assert_eq!(serve(None, None, "/local.svg").status(), StatusCode::NOT_FOUND);
    }

    #[test]
    fn links_resolvem_para_arquivos_existentes() {
        let c = Cenario::novo("links");
        let repo = fs::canonicalize(c.base.join("repo")).unwrap();
        assert_eq!(resolve_ref(&c.doc, &c.root, "script.sh"), Some(repo.join("docs/script.sh")));
        assert_eq!(resolve_ref(&c.doc, &c.root, "/img/raiz.png"), Some(repo.join("img/raiz.png")));
        assert_eq!(resolve_ref(&c.doc, &c.root, "sumiu.md"), None);
    }
}
