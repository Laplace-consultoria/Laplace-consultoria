# Como fazer e publicar uma análise no site da Laplace

Cada análise é **um arquivo `.json`** na pasta `analises/arquivos/`. O site lê os arquivos
dessa pasta e monta sozinho os cartões, os filtros e os gráficos interativos.

## Para quem faz a análise

1. Baixe o modelo: [`analises/modelo/modelo-analise.json`](modelo/modelo-analise.json).
2. Preencha no VS Code (ou em qualquer editor de texto). Apague os blocos que não usar.
3. Salve com o nome `AAAA-MM-tema-curto.json`, em minúsculas, sem acento e sem espaço.
   Exemplo: `2026-12-preco-cesta-basica.json`.
4. Abra **laplacejunior.com.br/analises/previa.html**, arraste o arquivo e corrija o que aparecer em vermelho.
5. Envie o arquivo (e as imagens, se houver) para a diretoria.

### Campos principais

| Campo | Obrigatório | Exemplo |
|---|---|---|
| `titulo` | sim | `"Quanto custa a cesta básica em Uberlândia?"` |
| `autores` | sim | `["Ana Souza", "João Lima"]` |
| `mes` | sim | `"2026-12"` (AAAA-MM) |
| `area` | sim | `"Economia"`. Vira um filtro no painel; prefira áreas já usadas |
| `resumo` | sim | 1 ou 2 frases, até 280 caracteres |
| `tags` | não | `["preços", "IPCA"]` |
| `fonte` | recomendado | `"DIEESE, 2026"` |
| `metodologia` | não | uma frase sobre coleta e tratamento |
| `capa` | não | `"imagens/2026-12-cesta-capa.jpg"` |
| `destaques` | não | até 4 números grandes no topo: `{"valor": "R$ 712", "rotulo": "Cesta em dez/26", "detalhe": "alta de 3%"}` |
| `secoes` | sim | lista de blocos (abaixo) |

### Tipos de bloco em `secoes`

- **`texto`**: `conteudo` com parágrafos separados por linha em branco. Aceita `**negrito**`, `*itálico*`,
  `==grifo turquesa==` (use um por análise) e listas com `- `.
- **`grafico`**: `grafico` pode ser `barras`, `barras_horizontais`, `linha`, `area`, `pizza`, `rosca` ou `dispersao`.
  - Use `rotulos` (eixo X) e `series: [{"nome": "...", "valores": [...]}]`. Cada série precisa ter um valor para cada rótulo.
  - Na `dispersao`, use `"pontos": [[x, y], ...]` em vez de `rotulos`/`valores`.
  - Opcionais: `formato` (`numero`, `decimal`, `porcentagem`, `moeda`), `casas`, `eixo_x`, `eixo_y`, `empilhado`,
    `iniciar_no_zero` (padrão `true`), `descricao`, `nota`, `fonte`.
  - As cores seguem automaticamente a ordem do manual: Azul Laplace, Petróleo, Turquesa, Ardósia…
- **`tabela`**: `colunas` e `linhas` (cada linha com uma célula por coluna). Opcional: `formatos`.
- **`imagem`**: `arquivo` (ex.: `imagens/minha-figura.png`), `descricao` (texto alternativo) e `legenda`.
  Útil para figuras exportadas do R ou do Python.
- **`destaque`**: caixa azul com a conclusão. Campos: `titulo` e `conteudo`.

**Atenção aos números:** escreva os números sem aspas e com **ponto** como separador decimal (`7.25`, não `"7,25"`).
O site formata para o padrão brasileiro sozinho. Nos `destaques`, o `valor` é texto livre (`"R$ 1.250"`).

### Exportando dados do Python ou do R

```python
# Python: transforma uma coluna do pandas em série do modelo
serie = {"nome": "2026", "valores": df["valor"].round(2).tolist()}
rotulos = df["mes"].astype(str).tolist()
```

```r
# R: jsonlite
jsonlite::toJSON(list(nome = "2026", valores = round(df$valor, 2)), auto_unbox = TRUE)
```

## Para quem publica (diretoria)

1. No GitHub, entre em `analises/arquivos/` → **Add file → Upload files**.
2. Suba o `.json`. Se houver imagens, suba-as em `analises/arquivos/imagens/`.
3. Faça o **Commit**. Em 1 a 2 minutos a análise aparece em laplacejunior.com.br/analises.
4. **Recomendado:** adicione o nome do arquivo também em `analises/arquivos/indice.json`. Essa lista
   é a reserva usada se o GitHub limitar as consultas automáticas.

Para tirar uma análise do ar, apague o arquivo dela. Arquivos com erro não aparecem no site, e o motivo
aparece no console do navegador e na página de prévia.
