# Documento grande (teste de desempenho)


## Seção 1

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 2

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 3

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 4

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 5

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 6

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 7

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 8

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 9

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 10

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 11

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 12

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 13

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 14

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 15

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 16

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 17

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 18

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 19

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 20

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 21

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 22

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 23

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 24

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 25

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 26

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 27

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 28

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 29

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 30

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 31

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 32

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 33

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 34

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 35

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 36

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 37

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 38

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 39

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 40

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 41

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 42

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 43

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 44

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 45

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 46

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 47

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 48

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 49

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 50

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 51

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 52

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 53

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 54

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 55

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 56

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 57

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 58

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 59

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.

## Seção 60

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.



| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.



| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |



- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar



```python
def publicar(caminho: str, dry_run: bool = False) -> None:
    """Converte o markdown e publica a página."""
    paginas = ler_mapeamento(caminho)
    for pagina in paginas:
        xhtml = converter(pagina)
        if not dry_run:
            enviar(xhtml)  # só com token
```

1. Edite um parágrafo e veja o resto do texto **deslizar** para abrir espaço.
2. Apague um bloco inteiro e aperte Esc; depois <kbd>Ctrl</kbd>+<kbd>Z</kbd>.
3. Troque o tema no menu ☰ — e ligue a *câmera lenta* para ver cada transição.

---

Texto final com *ênfase*, **negrito**, `código`, ~~riscado~~ e um [link](https://gnome.org). Selecione este parágrafo e aperte Enter: como não há espaço abaixo, o editor abre **acima**.
