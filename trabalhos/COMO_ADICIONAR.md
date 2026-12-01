# Como adicionar minicursos, palestras e dashboards

Cada tipo de trabalho tem **um arquivo de dados** em `trabalhos/dados/`:

| Arquivo | Página |
|---|---|
| `minicursos.json` | laplacejunior.com.br/trabalhos/minicursos.html |
| `palestras.json` | laplacejunior.com.br/trabalhos/palestras.html |
| `dashboards.json` | laplacejunior.com.br/trabalhos/dashboards.html |

Cada arquivo é uma **lista** `[ ... ]`. Para adicionar um trabalho, copie um bloco `{ ... }`, cole depois
de uma vírgula e troque os textos. O trabalho aparece sozinho na lista, no menu "Trabalhos" e ganha
uma página própria em `...html#slug`.

> **slug**: o "apelido" do trabalho no endereço. Use minúsculas, sem acento e com hífens, por exemplo `pre-calculo-2026`.
> Ele não pode se repetir.

## Fotos

Suba as fotos em `trabalhos/fotos/<tipo>/<slug>/`, por exemplo `trabalhos/fotos/minicursos/pre-calculo-2026/01.jpg`.
No JSON, escreva o caminho a partir da pasta `trabalhos/`: `"fotos/minicursos/pre-calculo-2026/01.jpg"`.
As bordas arredondadas são aplicadas automaticamente. Prefira JPG com até 1600 px de largura.
A **primeira foto** da lista aparece maior na galeria.

## Minicurso

```json
{
  "slug": "pre-calculo-2026",
  "titulo": "Pré-Cálculo para calouros",
  "data": "2026-03-14",
  "horario": "9h às 13h",
  "extras": ["Certificado de participação", "Coffee break"],
  "local": "IME-UFU, Uberlândia",
  "carga_horaria": "8 horas (4 encontros)",
  "publico": "Ingressantes de Matemática e Estatística",
  "ministrantes": ["Nome Sobrenome", "Outra Pessoa"],
  "resumo": "Uma ou duas frases que aparecem no cartão.",
  "descricao": "Opcional: texto mais longo. Parágrafos separados por linha em branco.",
  "capa": "fotos/minicursos/pre-calculo-2026/capa.jpg",
  "fotos": [
    {"arquivo": "fotos/minicursos/pre-calculo-2026/01.jpg", "legenda": "Primeiro encontro"}
  ],
  "modulos": [
    {"titulo": "Funções", "topicos": ["Domínio e imagem", "Composição"]}
  ],
  "materiais": [
    {"nome": "Slides", "link": "https://..."}
  ],
  "proxima_turma": {
    "data": "2027-03-15",
    "horario": "14h às 17h",
    "local": "Sala 3Q206",
    "inscricao": "https://forms.gle/..."
  }
}
```

`data` e `horario` são da última vez que o minicurso aconteceu (aparecem como "Última edição").

**Próxima turma:** quando não houver data, deixe `"data": ""`. O site mostra "Em breve".
Sem link em `"inscricao"`, o botão vira "Inscrições em breve". Assim que abrir o formulário, cole o link
e o botão "Fazer inscrição" aparece. A data pode ser `"AAAA-MM-DD"`, `"AAAA-MM"` ou um texto livre.
Para escolher que parte de uma foto aparece no recorte, use `"posicao": "center 30%"` na foto
(ou `"capa_posicao"` para a capa). O número é a altura, de 0% (topo) a 100% (base).

## Palestra

```json
{
  "slug": "estatistica-no-dia-a-dia",
  "tema": "Estatística no dia a dia",
  "data": "2026-05",
  "evento": "Semana da Matemática do IME",
  "local": "UFU, Campus Santa Mônica",
  "palestrantes": ["Nome Sobrenome"],
  "resumo": "Uma ou duas frases.",
  "descricao": "Opcional: resumo mais completo do que foi abordado.",
  "topicos": ["Média e mediana", "Como ler um gráfico", "Pesquisas eleitorais"],
  "capa": "fotos/palestras/estatistica-no-dia-a-dia/capa.jpg",
  "fotos": [],
  "video": "Opcional: link da gravação"
}
```

## Dashboard

**Público**: aparece com acesso completo, aberto dentro do site.

```json
{
  "slug": "copa-e-dados",
  "tipo": "publico",
  "nome": "Copa & Dados",
  "area": "Esportes",
  "resumo": "Frase curta para o cartão.",
  "descricao": "Texto da página do dashboard.",
  "link": "https://dashboard.laplacejunior.com.br",
  "incorporar": true,
  "capa": "Opcional: fotos/dashboards/copa.png (print do painel)"
}
```

Use `"incorporar": false` se o painel não abrir dentro de outra página (alguns serviços bloqueiam).
Aí o site mostra só o botão "Abrir em tela cheia".

**Privado**: só o nome da empresa e o feedback. Peça autorização do cliente antes de publicar.

```json
{
  "slug": "cliente-x-2026",
  "tipo": "privado",
  "empresa": "Nome da Empresa",
  "area": "Varejo",
  "feedback": {
    "texto": "O que o cliente disse, com as palavras dele.",
    "autor": "Nome de quem deu o feedback",
    "cargo": "Cargo"
  }
}
```

## Conferindo antes de publicar

JSON não aceita vírgula sobrando no fim da lista nem aspas “curvas”. Se a página ficar vazia depois do upload,
cole o arquivo em jsonlint.com para achar o erro.
