/* ==========================================================================
   Laplace Análises · motor do painel
   --------------------------------------------------------------------------
   Cada análise é UM arquivo .json dentro de analises/arquivos/.
   O painel descobre os arquivos sozinho (pela API pública do GitHub) e,
   se isso falhar, usa a lista de analises/arquivos/indice.json.
   Formato do arquivo: veja analises/modelo/modelo-analise.json e
   analises/COMO_ENVIAR_ANALISE.md.
   ========================================================================== */
(function () {
  'use strict';

  var CONFIG = {
    repositorio: 'Laplace-consultoria/Laplace-consultoria',
    ramo: 'main',
    pasta: 'analises/arquivos'
  };

  // Pasta onde este script está (funciona na home e no painel)
  var BASE = (function () {
    var s = document.currentScript && document.currentScript.src;
    return s ? s.replace(/[^/]*$/, '') : './analises/';
  })();
  var URL_ARQUIVOS = BASE + 'arquivos/';

  // Paleta dos gráficos, na ordem do manual
  var CORES = ['#0F2F56', '#007682', '#1FBBB1', '#79828D', '#296872', '#006D5D', '#90F1F1', '#00494B', '#3F4A59', '#B7C3CC'];
  var SIMBOLOS = ['Σ', 'μ', 'σ', 'x̄', 'Δ', 'π', '∫', 'R²', '√', '∞', 'ƒ(x)', '≈'];
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  var TIPOS_GRAFICO = ['barras', 'barras_horizontais', 'linha', 'area', 'pizza', 'rosca', 'dispersao'];

  /* ---------------------------------------------------------------- util */
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // Texto simples com: **negrito**, *itálico*, ==grifo==, [link](url), listas com "- "
  function formatarInline(t) {
    return esc(t)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/==(.+?)==/g, '<span class="grifo">$1</span>')
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>')
      .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');
  }
  function formatarTexto(conteudo) {
    var blocos = Array.isArray(conteudo) ? conteudo : String(conteudo || '').split(/\n\s*\n/);
    return blocos.map(function (b) {
      var linhas = String(b).split('\n').filter(function (l) { return l.trim(); });
      if (linhas.length && linhas.every(function (l) { return /^\s*[-•]\s+/.test(l); })) {
        return '<ul>' + linhas.map(function (l) { return '<li>' + formatarInline(l.replace(/^\s*[-•]\s+/, '')) + '</li>'; }).join('') + '</ul>';
      }
      return '<p>' + formatarInline(linhas.join(' ')) + '</p>';
    }).join('');
  }
  function nomeMes(aaaamm, curto) {
    var m = /^(\d{4})-(\d{2})$/.exec(aaaamm || '');
    if (!m) return aaaamm || '';
    var nome = MESES[parseInt(m[2], 10) - 1] || m[2];
    if (curto) return nome.slice(0, 3) + '/' + m[1];
    return nome.charAt(0).toUpperCase() + nome.slice(1) + ' de ' + m[1];
  }
  function listaAutores(a) { return (Array.isArray(a) ? a : [a]).filter(Boolean); }
  function textoAutores(a) {
    var l = listaAutores(a);
    if (l.length <= 1) return l.join('');
    return l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1];
  }
  function hashTexto(t) { var h = 0; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) >>> 0; return h; }
  function normalizar(t) { return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }
  function caminhoArquivo(analise, arq) {
    if (!arq) return '';
    if (/^(https?:)?\/\//.test(arq) || arq.charAt(0) === '/') return arq;
    return URL_ARQUIVOS + arq;
  }

  function formatador(formato, casas) {
    var c = (casas == null) ? undefined : casas;
    var nf = function (min, max) { return new Intl.NumberFormat('pt-BR', { minimumFractionDigits: min, maximumFractionDigits: max }); };
    switch (formato) {
      case 'porcentagem': { var f = nf(c == null ? 0 : c, c == null ? 1 : c); return function (v) { return v == null ? '–' : f.format(v) + '%'; }; }
      case 'moeda': { var m = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: c == null ? 2 : c, maximumFractionDigits: c == null ? 2 : c }); return function (v) { return v == null ? '–' : m.format(v); }; }
      default: { var n = nf(c == null ? 0 : c, c == null ? 2 : c); return function (v) { return v == null ? '–' : (typeof v === 'number' ? n.format(v) : String(v)); }; }
    }
  }

  /* ----------------------------------------------------------- validação */
  // Devolve { erros: [], avisos: [] }. Usado na página de prévia e no painel.
  function validar(a) {
    var erros = [], avisos = [];
    if (!a || typeof a !== 'object' || Array.isArray(a)) { return { erros: ['O arquivo precisa ser um objeto JSON (começar com { e terminar com }).'], avisos: [] }; }
    ['titulo', 'autores', 'mes', 'area', 'resumo'].forEach(function (c) {
      if (a[c] == null || (typeof a[c] === 'string' && !a[c].trim()) || (Array.isArray(a[c]) && !a[c].length)) erros.push('Campo obrigatório vazio ou ausente: "' + c + '".');
    });
    if (a.mes && !/^\d{4}-(0[1-9]|1[0-2])$/.test(a.mes)) erros.push('"mes" deve estar no formato AAAA-MM (ex.: "2026-11").');
    if (a.resumo && a.resumo.length > 320) avisos.push('"resumo" está longo (' + a.resumo.length + ' caracteres). Ideal: até 280.');
    if (!Array.isArray(a.secoes) || !a.secoes.length) erros.push('"secoes" precisa ser uma lista com pelo menos uma seção.');
    if (a.destaques && !Array.isArray(a.destaques)) erros.push('"destaques" precisa ser uma lista.');
    (a.destaques || []).forEach(function (d, i) {
      if (!d || d.valor == null || !d.rotulo) erros.push('Destaque ' + (i + 1) + ': precisa de "valor" e "rotulo".');
    });
    if (Array.isArray(a.destaques) && a.destaques.length > 4) avisos.push('Mais de 4 destaques: o ideal é até 4 números.');
    if (!a.fonte) avisos.push('Sem "fonte" geral dos dados. Pelo manual, a fonte deve sempre aparecer.');

    (a.secoes || []).forEach(function (s, i) {
      var n = 'Seção ' + (i + 1) + (s && s.titulo ? ' ("' + s.titulo + '")' : '');
      if (!s || !s.tipo) { erros.push(n + ': falta o campo "tipo".'); return; }
      if (s.tipo === 'texto' || s.tipo === 'destaque') {
        if (!s.conteudo && !s.texto) erros.push(n + ': falta "conteudo".');
      } else if (s.tipo === 'grafico') {
        if (TIPOS_GRAFICO.indexOf(s.grafico) < 0) erros.push(n + ': "grafico" deve ser um de: ' + TIPOS_GRAFICO.join(', ') + '.');
        if (!Array.isArray(s.series) || !s.series.length) { erros.push(n + ': precisa de "series" com pelo menos uma série.'); return; }
        if (s.grafico === 'dispersao') {
          s.series.forEach(function (se, j) {
            if (!Array.isArray(se.pontos)) erros.push(n + ', série ' + (j + 1) + ': gráfico de dispersão usa "pontos": [[x, y], ...].');
          });
        } else {
          if (!Array.isArray(s.rotulos) || !s.rotulos.length) erros.push(n + ': precisa de "rotulos" (as categorias ou datas do eixo).');
          s.series.forEach(function (se, j) {
            if (!Array.isArray(se.valores)) { erros.push(n + ', série ' + (j + 1) + ': falta "valores".'); return; }
            if (s.rotulos && se.valores.length !== s.rotulos.length) erros.push(n + ', série "' + (se.nome || j + 1) + '": tem ' + se.valores.length + ' valores, mas há ' + s.rotulos.length + ' rótulos.');
            if (se.valores.some(function (v) { return v !== null && typeof v !== 'number'; })) erros.push(n + ', série "' + (se.nome || j + 1) + '": os valores devem ser números sem aspas (use ponto como decimal: 2.5).');
          });
          if ((s.grafico === 'pizza' || s.grafico === 'rosca') && s.series.length > 1) avisos.push(n + ': pizza/rosca usa só a primeira série.');
        }
        if (!s.fonte && !a.fonte) avisos.push(n + ': sem "fonte" dos dados.');
      } else if (s.tipo === 'tabela') {
        if (!Array.isArray(s.colunas) || !Array.isArray(s.linhas)) erros.push(n + ': tabela precisa de "colunas" e "linhas".');
        else s.linhas.forEach(function (l, j) { if (!Array.isArray(l) || l.length !== s.colunas.length) erros.push(n + ', linha ' + (j + 1) + ': deve ter ' + s.colunas.length + ' células.'); });
      } else if (s.tipo === 'imagem') {
        if (!s.arquivo) erros.push(n + ': falta "arquivo" da imagem.');
        if (!s.descricao) avisos.push(n + ': adicione "descricao" (texto alternativo para acessibilidade).');
      } else {
        erros.push(n + ': tipo "' + s.tipo + '" não existe. Use: texto, destaque, grafico, tabela ou imagem.');
      }
    });
    return { erros: erros, avisos: avisos };
  }

  /* -------------------------------------------------------- carregamento */
  var cacheLista = null;
  function buscarJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status + ' em ' + url);
      return r.json();
    });
  }
  function nomesPelaAPI() {
    var url = 'https://api.github.com/repos/' + CONFIG.repositorio + '/contents/' + CONFIG.pasta + '?ref=' + CONFIG.ramo;
    return buscarJSON(url).then(function (itens) {
      return itens.filter(function (i) { return i.type === 'file' && /\.json$/i.test(i.name) && i.name !== 'indice.json'; })
        .map(function (i) { return i.name; });
    });
  }
  function nomesPeloIndice() {
    return buscarJSON(URL_ARQUIVOS + 'indice.json').then(function (j) { return Array.isArray(j) ? j : (j.arquivos || []); });
  }
  function noSiteOficial() { return /(^|\.)laplacejunior\.com\.br$|github\.io$/.test(location.hostname); }

  function listar() {
    if (cacheLista) return cacheLista;
    var nomes = noSiteOficial()
      ? nomesPelaAPI().catch(nomesPeloIndice)
      : nomesPeloIndice().catch(nomesPelaAPI);
    cacheLista = nomes.then(function (lista) {
      return Promise.all(lista.map(function (nome) {
        return buscarJSON(URL_ARQUIVOS + nome).then(function (a) {
          a._id = nome.replace(/\.json$/i, '');
          a._arquivo = nome;
          a._validacao = validar(a);
          return a;
        }).catch(function (e) { console.warn('[Laplace Análises] Não consegui ler ' + nome + ':', e); return null; });
      }));
    }).then(function (todas) {
      return todas.filter(function (a) { return a && !a._validacao.erros.length; })
        .sort(function (x, y) { return (y.mes || '').localeCompare(x.mes || '') || String(x.titulo).localeCompare(String(y.titulo)); });
    }).catch(function (e) { console.warn('[Laplace Análises]', e); return []; });
    return cacheLista;
  }

  /* -------------------------------------------------------------- cartões */
  function htmlCapa(a) {
    var s = SIMBOLOS[hashTexto(a.titulo || '') % SIMBOLOS.length];
    var img = a.capa ? '<img src="' + esc(caminhoArquivo(a, a.capa)) + '" alt="" loading="lazy" />' : '<span class="circ"></span><span class="simbolo">' + esc(s) + '</span>';
    return '<div class="capa">' + img + '<span class="selo">' + esc(nomeMes(a.mes, true)) + '</span></div>';
  }
  function htmlCartao(a, linkBase) {
    var tags = (a.tags || []).slice(0, 4).map(function (t) { return '<span class="etiqueta">' + esc(t) + '</span>'; }).join('');
    return '<a class="cartao-analise" href="' + esc(linkBase) + '#' + encodeURIComponent(a._id) + '" style="position:relative">' +
      (a.exemplo ? '<span class="selo-exemplo">Exemplo</span>' : '') +
      htmlCapa(a) +
      '<div class="corpo"><span class="rotulo">' + esc(a.area) + '</span>' +
      '<h3>' + esc(a.titulo) + '</h3><p>' + esc(a.resumo) + '</p>' +
      (tags ? '<div class="etiquetas">' + tags + '</div>' : '') +
      '<div class="rodape-cartao"><span>' + esc(textoAutores(a.autores)) + '</span><b>Abrir →</b></div></div></a>';
  }
  function renderizarCartoes(alvo, lista, linkBase) {
    if (!alvo) return;
    if (!lista.length) { alvo.innerHTML = '<div class="vazio">As primeiras análises chegam em breve.</div>'; return; }
    alvo.innerHTML = lista.map(function (a) { return htmlCartao(a, linkBase || ''); }).join('');
  }

  /* ------------------------------------------------------------- detalhe */
  var graficosAtivos = [];
  function destruirGraficos() { graficosAtivos.forEach(function (g) { g.destroy(); }); graficosAtivos = []; }

  function csvDe(colunas, linhas) {
    var q = function (v) { v = v == null ? '' : String(v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '﻿' + [colunas].concat(linhas).map(function (l) { return l.map(q).join(';'); }).join('\n');
  }
  function baixar(nome, conteudo) {
    var blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 100);
  }
  function slug(t) { return normalizar(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'dados'; }

  function dadosTabularesGrafico(s) {
    if (s.grafico === 'dispersao') {
      var cols = ['série', s.eixo_x || 'x', s.eixo_y || 'y'];
      var linhas = [];
      s.series.forEach(function (se) { (se.pontos || []).forEach(function (p) { linhas.push([se.nome || '', p[0], p[1]]); }); });
      return { colunas: cols, linhas: linhas };
    }
    var series = (s.grafico === 'pizza' || s.grafico === 'rosca') ? s.series.slice(0, 1) : s.series;
    return {
      colunas: [s.eixo_x || 'categoria'].concat(series.map(function (se, i) { return se.nome || ('série ' + (i + 1)); })),
      linhas: s.rotulos.map(function (r, i) { return [r].concat(series.map(function (se) { return se.valores[i]; })); })
    };
  }

  function htmlSecao(s, i, a) {
    var titulo = s.titulo ? '<h2>' + esc(s.titulo) + '</h2>' : '';
    var fonte = s.fonte ? '<p class="fonte-dados">Fonte: ' + formatarInline(s.fonte) + '</p>' : '';
    var nota = s.nota ? '<p class="nota">' + formatarInline(s.nota) + '</p>' : '';
    switch (s.tipo) {
      case 'texto':
        return '<section class="bloco bloco-texto">' + titulo + formatarTexto(s.conteudo || s.texto) + '</section>';
      case 'destaque':
        return '<section class="bloco bloco-destaque">' + (s.titulo ? '<span class="rotulo">' + esc(s.titulo) + '</span>' : '') + formatarTexto(s.conteudo || s.texto) + '</section>';
      case 'grafico':
        return '<section class="bloco bloco-grafico" data-secao="' + i + '">' +
          '<div class="bloco-cabeca">' + (titulo || '<span></span>') +
          '<div class="bloco-acoes">' +
          '<button class="mini-btn" data-acao="alternar" data-secao="' + i + '" title="Ver os dados em tabela">Tabela</button>' +
          '<button class="mini-btn" data-acao="csv" data-secao="' + i + '" title="Baixar os dados (CSV)">CSV ↓</button>' +
          '</div></div>' +
          (s.descricao ? '<p class="descricao">' + formatarInline(s.descricao) + '</p>' : '') +
          '<div class="area-grafico tipo-' + esc(s.grafico) + '"><canvas id="graf-' + i + '" role="img" aria-label="' + esc(s.titulo || 'Gráfico') + '"></canvas></div>' +
          '<div class="tabela-alternativa" hidden></div>' +
          nota + fonte + '</section>';
      case 'tabela':
        return '<section class="bloco bloco-tabela" data-secao="' + i + '">' +
          '<div class="bloco-cabeca">' + (titulo || '<span></span>') +
          '<div class="bloco-acoes"><button class="mini-btn" data-acao="csv" data-secao="' + i + '">CSV ↓</button></div></div>' +
          (s.descricao ? '<p class="descricao">' + formatarInline(s.descricao) + '</p>' : '') +
          '<div class="rolagem-tabela">' + htmlTabela(s.colunas, s.linhas, s.formatos, true) + '</div>' + nota + fonte + '</section>';
      case 'imagem':
        return '<section class="bloco bloco-imagem">' + titulo +
          '<figure><img loading="lazy" src="' + esc(caminhoArquivo(a, s.arquivo)) + '" alt="' + esc(s.descricao || s.titulo || '') + '" onerror="this.outerHTML=\'<div class=&quot;img-faltando&quot;>Imagem não encontrada: ' + esc(esc(s.arquivo)) + '<br><small>Na prévia isso é normal. No site, suba a imagem em analises/arquivos/' + esc(esc(s.arquivo)) + '</small></div>\'" />' +
          (s.legenda ? '<figcaption>' + formatarInline(s.legenda) + '</figcaption>' : '') + '</figure>' + nota + fonte + '</section>';
      default:
        return '';
    }
  }

  function htmlTabela(colunas, linhas, formatos, ordenavel) {
    var fmts = (colunas || []).map(function (_, j) {
      var f = formatos && formatos[j];
      return f ? formatador(f.formato || f, f.casas) : formatador('numero');
    });
    return '<table class="tabela' + (ordenavel ? ' ordenavel' : '') + '"><thead><tr>' +
      colunas.map(function (c, j) { return '<th data-col="' + j + '">' + esc(c) + (ordenavel ? '<span class="seta"></span>' : '') + '</th>'; }).join('') +
      '</tr></thead><tbody>' +
      linhas.map(function (l) {
        return '<tr>' + l.map(function (v, j) {
          var num = typeof v === 'number';
          return '<td' + (num ? ' class="num" data-valor="' + v + '"' : '') + '>' + esc(num ? fmts[j](v) : v) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }

  function ativarOrdenacao(raiz) {
    raiz.querySelectorAll('table.ordenavel th').forEach(function (th) {
      th.addEventListener('click', function () {
        var tabela = th.closest('table'), corpo = tabela.tBodies[0], col = +th.dataset.col;
        var asc = th.dataset.ordem !== 'asc';
        tabela.querySelectorAll('th').forEach(function (o) { delete o.dataset.ordem; });
        th.dataset.ordem = asc ? 'asc' : 'desc';
        var linhas = Array.prototype.slice.call(corpo.rows);
        linhas.sort(function (x, y) {
          var a = x.cells[col], b = y.cells[col];
          var va = a.dataset.valor != null ? +a.dataset.valor : a.textContent;
          var vb = b.dataset.valor != null ? +b.dataset.valor : b.textContent;
          var r = (typeof va === 'number' && typeof vb === 'number') ? va - vb : String(va).localeCompare(String(vb), 'pt-BR', { numeric: true });
          return asc ? r : -r;
        });
        linhas.forEach(function (l) { corpo.appendChild(l); });
      });
    });
  }

  function corComTransparencia(hex, alfa) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + alfa + ')';
  }

  function criarGrafico(canvas, s) {
    if (!window.Chart) { canvas.parentNode.innerHTML = '<p class="nota">Não foi possível carregar a biblioteca de gráficos.</p>'; return; }
    var Chart = window.Chart;
    Chart.defaults.font.family = '"Roboto Condensed", "Arial Narrow", sans-serif';
    Chart.defaults.font.size = 13;
    Chart.defaults.color = '#3F4A59';

    var fmt = formatador(s.formato, s.casas);
    var tipo = s.grafico;
    var horizontal = tipo === 'barras_horizontais';
    var circular = tipo === 'pizza' || tipo === 'rosca';
    var tipoChart = { barras: 'bar', barras_horizontais: 'bar', linha: 'line', area: 'line', pizza: 'pie', rosca: 'doughnut', dispersao: 'scatter' }[tipo];

    var datasets;
    if (circular) {
      var se = s.series[0];
      datasets = [{ label: se.nome || '', data: se.valores, backgroundColor: s.rotulos.map(function (_, i) { return se.cores ? se.cores[i] : CORES[i % CORES.length]; }), borderColor: '#fff', borderWidth: 2, hoverOffset: 8 }];
    } else {
      datasets = s.series.map(function (se, i) {
        var cor = se.cor || CORES[i % CORES.length];
        var d = {
          label: se.nome || ('Série ' + (i + 1)),
          data: tipo === 'dispersao' ? (se.pontos || []).map(function (p) { return { x: p[0], y: p[1] }; }) : se.valores,
          backgroundColor: tipo === 'area' ? corComTransparencia(cor, 0.18) : (tipo === 'dispersao' ? corComTransparencia(cor, 0.7) : cor),
          borderColor: cor
        };
        if (tipoChart === 'line') { d.borderWidth = 2.5; d.tension = 0.25; d.pointRadius = s.rotulos.length > 40 ? 0 : 3; d.pointHoverRadius = 5; d.fill = tipo === 'area'; }
        if (tipoChart === 'bar') { d.borderRadius = 6; d.maxBarThickness = 48; }
        if (tipo === 'dispersao') { d.pointRadius = 4; d.pointHoverRadius = 6; }
        return d;
      });
    }

    var multiplas = datasets.length > 1 || circular;
    var grade = { color: '#E8EEF1' };
    var eixoValor = { beginAtZero: s.iniciar_no_zero !== false, grid: grade, ticks: { callback: function (v) { return fmt(v); } }, stacked: !!s.empilhado, title: { display: !!s.eixo_y, text: s.eixo_y || '' } };
    var eixoCat = { grid: { display: false }, stacked: !!s.empilhado, title: { display: !!s.eixo_x, text: s.eixo_x || '' } };

    var opcoes = {
      responsive: true, maintainAspectRatio: false,
      indexAxis: horizontal ? 'y' : 'x',
      interaction: circular ? undefined : { mode: tipo === 'dispersao' ? 'nearest' : 'index', intersect: tipo === 'dispersao' },
      plugins: {
        legend: { display: multiplas, position: circular ? 'right' : 'top', align: circular ? 'center' : 'start', labels: { usePointStyle: true, pointStyle: 'circle', pointStyleWidth: 10, boxWidth: 8, boxHeight: 8, padding: 16 } },
        tooltip: {
          backgroundColor: '#0F2F56', padding: 12, cornerRadius: 8, titleFont: { weight: '600' },
          callbacks: {
            label: function (ctx) {
              if (tipo === 'dispersao') return (ctx.dataset.label ? ctx.dataset.label + ': ' : '') + '(' + formatador('numero', s.casas)(ctx.parsed.x) + '; ' + fmt(ctx.parsed.y) + ')';
              var v = circular ? ctx.parsed : (horizontal ? ctx.parsed.x : ctx.parsed.y);
              var extra = '';
              if (circular) { var tot = ctx.dataset.data.reduce(function (p, c) { return p + (c || 0); }, 0); if (tot && s.formato !== 'porcentagem') extra = ' (' + formatador('porcentagem', 1)(v / tot * 100) + ')'; }
              return ' ' + (circular ? ctx.label : ctx.dataset.label) + ': ' + fmt(v) + extra;
            }
          }
        }
      }
    };
    if (!circular) {
      if (tipo === 'dispersao') {
        opcoes.scales = { x: { type: 'linear', grid: grade, title: { display: !!s.eixo_x, text: s.eixo_x || '' } }, y: eixoValor };
        eixoValor.beginAtZero = s.iniciar_no_zero === true;
      } else {
        opcoes.scales = horizontal ? { x: eixoValor, y: eixoCat } : { x: eixoCat, y: eixoValor };
      }
    } else if (tipo === 'rosca') { opcoes.cutout = '62%'; }

    var g = new Chart(canvas, { type: tipoChart, data: { labels: circular || tipo !== 'dispersao' ? s.rotulos : undefined, datasets: datasets }, options: opcoes });
    graficosAtivos.push(g);
  }

  function renderizarDetalhe(alvo, a, opcoes) {
    opcoes = opcoes || {};
    destruirGraficos();
    var autores = listaAutores(a.autores);
    var destaques = (a.destaques || []).map(function (d) {
      return '<div class="kpi"><span class="kpi-valor">' + esc(d.valor) + '</span><span class="kpi-rotulo">' + esc(d.rotulo) + '</span>' +
        (d.detalhe ? '<span class="kpi-detalhe">' + esc(d.detalhe) + '</span>' : '') + '</div>';
    }).join('');

    var nav = '';
    if (opcoes.anterior || opcoes.proxima) {
      nav = '<nav class="nav-analises">' +
        (opcoes.anterior ? '<a href="#' + encodeURIComponent(opcoes.anterior._id) + '"><small>← Anterior</small>' + esc(opcoes.anterior.titulo) + '</a>' : '<span></span>') +
        (opcoes.proxima ? '<a class="dir" href="#' + encodeURIComponent(opcoes.proxima._id) + '"><small>Próxima →</small>' + esc(opcoes.proxima.titulo) + '</a>' : '<span></span>') +
        '</nav>';
    }

    alvo.innerHTML =
      '<article class="analise">' +
      '<header class="analise-cabeca">' +
      (opcoes.voltar ? '<a class="voltar" href="' + esc(opcoes.voltar) + '">← Todas as análises</a>' : '') +
      (a.exemplo ? '<span class="selo-exemplo" style="position:static;display:inline-block;margin-bottom:12px">Exemplo · dados fictícios</span><br>' : '') +
      '<span class="rotulo">' + esc(a.area) + ' · ' + esc(nomeMes(a.mes)) + '</span>' +
      '<h1>' + esc(a.titulo) + '</h1>' +
      '<p class="analise-resumo">' + formatarInline(a.resumo) + '</p>' +
      '<div class="analise-meta">' +
      '<span class="autores"><span class="avatares">' + autores.map(function (n) { return '<span class="avatar" title="' + esc(n) + '">' + esc(iniciais(n)) + '</span>'; }).join('') +
      '</span><span>Por <b>' + esc(textoAutores(a.autores)) + '</b></span></span>' +
      ((a.tags && a.tags.length) ? '<span class="etiquetas" style="margin:0">' + a.tags.map(function (t) { return '<span class="etiqueta">' + esc(t) + '</span>'; }).join('') + '</span>' : '') +
      '</div></header>' +
      (destaques ? '<div class="kpis">' + destaques + '</div>' : '') +
      '<div class="analise-corpo">' + (a.secoes || []).map(function (s, i) { return htmlSecao(s, i, a); }).join('') + '</div>' +
      (a.fonte ? '<footer class="analise-fonte"><b>Fonte dos dados:</b> ' + formatarInline(a.fonte) + (a.metodologia ? '<br><b>Metodologia:</b> ' + formatarInline(a.metodologia) : '') + '</footer>' : '') +
      nav +
      '</article>';

    (a.secoes || []).forEach(function (s, i) {
      if (s.tipo === 'grafico') { var c = alvo.querySelector('#graf-' + i); if (c) criarGrafico(c, s); }
    });
    ativarOrdenacao(alvo);

    alvo.querySelectorAll('[data-acao]').forEach(function (b) {
      b.addEventListener('click', function () {
        var s = a.secoes[+b.dataset.secao];
        var dados = s.tipo === 'tabela' ? { colunas: s.colunas, linhas: s.linhas } : dadosTabularesGrafico(s);
        if (b.dataset.acao === 'csv') {
          baixar(slug(a._id || a.titulo) + '_' + slug(s.titulo || ('secao-' + (+b.dataset.secao + 1))) + '.csv', csvDe(dados.colunas, dados.linhas));
        } else {
          var bloco = b.closest('.bloco'), area = bloco.querySelector('.area-grafico'), tab = bloco.querySelector('.tabela-alternativa');
          var mostrarTabela = tab.hidden;
          if (mostrarTabela && !tab.innerHTML) {
            var fmts = dados.colunas.map(function (_, j) { return j === 0 ? null : { formato: s.formato, casas: s.casas }; });
            tab.innerHTML = '<div class="rolagem-tabela">' + htmlTabela(dados.colunas, dados.linhas, fmts, true) + '</div>';
            ativarOrdenacao(tab);
          }
          tab.hidden = !mostrarTabela; area.hidden = mostrarTabela;
          b.textContent = mostrarTabela ? 'Gráfico' : 'Tabela';
        }
      });
    });
  }
  function iniciais(n) { var p = String(n).trim().split(/\s+/); return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }

  window.LaplaceAnalises = {
    config: CONFIG,
    listar: listar,
    validar: validar,
    renderizarCartoes: renderizarCartoes,
    htmlCartao: htmlCartao,
    renderizarDetalhe: renderizarDetalhe,
    nomeMes: nomeMes,
    textoAutores: textoAutores,
    listaAutores: listaAutores,
    normalizar: normalizar,
    esc: esc
  };
})();
