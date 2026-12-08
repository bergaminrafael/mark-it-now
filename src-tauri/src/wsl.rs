//! Ajustes para rodar no WSL (WSLg), e só lá.
//!
//! Cedilha: no teclado "US Internacional", o Windows transforma `'` + `c` em ç, mas a tabela de
//! composição padrão do GTK dá ć, a não ser que o idioma do sistema seja português (ou francês,
//! catalão…). O Ubuntu do WSL vem em inglês, então o ç sai errado. O módulo `cedilla` do GTK
//! (im-cedilla, que vem no libgtk-3) faz `'` + `c` = ç e mantém as outras combinações.
//!
//! Só no WSL: num desktop Linux, forçar o módulo desligaria o método de entrada do sistema
//! (IBus, seletor de emoji, teclados asiáticos). No WSLg ele não existe de qualquer forma.
//! Se o usuário já escolheu um método (`GTK_IM_MODULE` definida), nada muda.

use std::ffi::OsStr;

/// Estamos dentro do WSL? O kernel do WSL se identifica como "…-microsoft-standard-WSL2".
fn is_wsl() -> bool {
    std::env::var_os("WSL_DISTRO_NAME").is_some_and(|v| !v.is_empty())
        || std::fs::read_to_string("/proc/sys/kernel/osrelease").is_ok_and(|r| r.to_ascii_lowercase().contains("microsoft"))
}

/// Usar o módulo `cedilla`? Só no WSL e se o usuário não escolheu outro método de entrada.
fn wants_cedilla(wsl: bool, im_module: Option<&OsStr>) -> bool {
    wsl && im_module.is_none_or(OsStr::is_empty)
}

/// Aplica os ajustes. Precisa rodar antes de o GTK iniciar e antes de existir outra thread.
pub fn setup() {
    if wants_cedilla(is_wsl(), std::env::var_os("GTK_IM_MODULE").as_deref()) {
        // SAFETY: chamado no início do main, quando o processo ainda tem uma thread só.
        unsafe { std::env::set_var("GTK_IM_MODULE", "cedilla") };
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cedilha_so_no_wsl_e_sem_metodo_escolhido() {
        assert!(wants_cedilla(true, None));
        assert!(wants_cedilla(true, Some(OsStr::new(""))));
        assert!(!wants_cedilla(true, Some(OsStr::new("ibus"))), "respeita o método escolhido");
        assert!(!wants_cedilla(false, None), "fora do WSL não mexe em nada");
        assert!(!wants_cedilla(false, Some(OsStr::new(""))));
    }
}
