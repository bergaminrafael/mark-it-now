# Ambiente de desenvolvimento isolado: nada é instalado no host.
FROM ubuntu:26.04
ARG UID=1000
ARG GID=1000
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \
      build-essential pkg-config curl wget file ca-certificates git procps \
      libwebkit2gtk-4.1-dev libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev \
      libgl1-mesa-dri libegl1 mesa-vulkan-drivers fontconfig adwaita-icon-theme \
      nodejs npm \
 && rm -rf /var/lib/apt/lists/*
# usuário com o mesmo UID/GID do host (arquivos criados no projeto ficam com o seu dono)
RUN (userdel -r ubuntu 2>/dev/null || true) \
 && (getent group "$GID" >/dev/null || groupadd -g "$GID" dev) \
 && useradd -m -u "$UID" -g "$GID" -s /bin/bash dev \
 && mkdir -p /run/xdg && chown "$UID:$GID" /run/xdg && chmod 700 /run/xdg
USER dev
ENV PATH=/home/dev/.cargo/bin:$PATH \
    CARGO_TARGET_DIR=/home/dev/target \
    XDG_RUNTIME_DIR=/run/xdg \
    GDK_BACKEND=wayland \
    NO_AT_BRIDGE=1
RUN curl -sSf https://sh.rustup.rs | sh -s -- -y --profile minimal --default-toolchain stable \
 && mkdir -p /home/dev/target /home/dev/.npm /home/dev/.cargo/registry
# proxy D-Bus filtrado (o mesmo do Flatpak) para o app ler só as configurações do portal
USER root
RUN apt-get update && apt-get install -y --no-install-recommends xdg-dbus-proxy \
 && rm -rf /var/lib/apt/lists/* \
 && mkdir -p /run/dbus-proxy && chown "$UID:$GID" /run/dbus-proxy
USER dev
WORKDIR /work
# testes de interface (dev/e2e): WebKitWebDriver, display virtual (Xvfb) e tauri-driver.
# No 26.04 o pacote webkit2gtk-driver virou webkitgtk-webdriver. Camada no fim para não invalidar o cache.
USER root
RUN apt-get update && apt-get install -y --no-install-recommends webkitgtk-webdriver xvfb xauth \
 && rm -rf /var/lib/apt/lists/*
USER dev
# compila fora de /home/dev/target (volume) e descarta o cache do registro: só o binário fica na imagem
RUN CARGO_TARGET_DIR=/tmp/tauri-driver cargo install tauri-driver --locked \
 && rm -rf /tmp/tauri-driver /home/dev/.cargo/registry/*
