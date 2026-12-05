# Plano de testes — exemplo

Este é um **protótipo** do leitor. O arquivo abre formatado; selecione um elemento com o mouse ou com <kbd>↓</kbd> e aperte **Enter** para editar o markdown original ali mesmo. **Esc** aplica e fecha.

> Clique de novo num bloco já selecionado — ou use → — para descer um nível: um item de lista, uma linha da tabela. ← sobe de volta.

## Preparação

| Item | Feito |
|---|---|
| Página-pai **vazia, só para teste**, num espaço de rascunho; anotar a URL | [x] |
| Token **com escopo**, só os escopos do README, validade curta | [x] |
| Branch descartável (ex.: `teste/leitor-md`) | [x] |
| Máquina extra disponível para a fase 8 | [ ] |

Todos os comandos rodam na raiz do repositório, salvo indicação.

## Fase 1 — Sem token (local)

| # | Ação | Esperado | Resultado |
|---|---|---|---|
| 1.1 | `ferramenta init` com a URL do **espaço** | Recusa e pede de novo | ✔ |
| 1.2 | Concluir o `init` com Tab | Grava só após confirmar | ✔ |
| 1.3 | `ferramenta publicar --dry-run` | XHTML gerado; diagrama vira PNG | ~ |

### Checklist do protótipo

- [x] Abrir o arquivo já formatado
- [x] Seleção com barra discreta à esquerda
- [ ] Mini editor acima ou abaixo, conforme o espaço
- [ ] Temas: claro/escuro, cor de destaque e tema do documento
  - [ ] Subitem aninhado para testar → e ←
  - [ ] Clique no quadradinho (ou Espaço) para marcar

## Exemplo de código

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
