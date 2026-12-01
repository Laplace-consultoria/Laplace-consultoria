/* ==========================================================================
   Laplace · páginas de trabalhos (minicursos, palestras, dashboards)
   Cada página lê trabalhos/dados/<tipo>.json e mostra:
   - a lista (sem # no endereço)
   - a página de um trabalho (endereço terminando em #slug)
   Como adicionar um trabalho: veja trabalhos/COMO_ADICIONAR.md
   ========================================================================== */
(function () {
  'use strict';
  var ROOT = window.LAPLACE_ROOT || '../';
  var tipo = document.body.getAttribute('data-pagina');
  var WHATSAPP = 'https://wa.me/553432309450';
  var MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function mes(aaaamm) {
    var m = /^(\d{4})-(\d{2})/.exec(aaaamm || ''); if (!m) return aaaamm || '';
    var n = MESES[+m[2] - 1] || ''; return n.charAt(0).toUpperCase() + n.slice(1) + ' de ' + m[1];
  }
  function dataLonga(t) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(t || '');
    if (m) return +m[3] + ' de ' + MESES[+m[2] - 1] + ' de ' + m[1];
    return /^\d{4}-\d{2}$/.test(t || '') ? mes(t) : (t || '');
  }
  function nomes(l) { l = (Array.isArray(l) ? l : [l]).filter(Boolean); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function texto(t) {
    return String(t || '').split(/\n\s*\n/).map(function (p) {
      return '<p>' + esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>') + '</p>';
    }).join('');
  }
  function iniciais(n) { var p = String(n).trim().split(/\s+/); return ((p[0] || '').charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase(); }
  function pierre(n) { return ROOT + 'assets/imagens/pierre/' + n + '.webp'; }

  var ICO = {
    cal: '<svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    rel: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>',
    pin: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    pess: '<svg class="ico" viewBox="0 0 24 24"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 20c0-2 1-3.5 2-4 2 0 4 1.6 4 4"/></svg>',
    mic: '<svg class="ico" viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg>',
    ext: '<svg class="ico" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    tela: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    livro: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z"/></svg>',
    seta: '<svg class="ico" viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    ok: '<svg class="ico" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 10"/></svg>',
    aspas: '<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M0 36V20C0 8 7 1 19 0v7c-6 1-10 5-10 11h10v18zm27 0V20c0-12 7-19 19-20v7c-6 1-10 5-10 11h10v18z"/></svg>'
  };

  var CONFIG = {
    minicursos: { pierre: 'pierre-calculando', vazio: 'Os primeiros minicursos chegam em breve.', cta: 'Quer este minicurso na sua turma, escola ou empresa?' },
    palestras: { pierre: 'pierre-apresentando', vazio: 'Ainda não publicamos nenhuma palestra. As primeiras estão a caminho!', cta: 'Quer uma palestra da Laplace no seu evento?' },
    dashboards: { pierre: 'pierre-stonks' }
  }[tipo];

  var raiz = document.getElementById('conteudo');
  var lista = document.getElementById('vista-lista');
  var itens = [];

  /* ----------------------------------------------------------- galeria */
  function galeria(fotos) {
    if (!fotos || !fotos.length) return '';
    return '<section class="bloco-trab"><h2>Fotos</h2><div class="galeria" data-n="' + fotos.length + '">' +
      fotos.map(function (f, i) {
        return '<button class="galeria-item foto" data-i="' + i + '" aria-label="Ampliar foto ' + (i + 1) + '">' +
          '<img loading="lazy" src="' + esc(f.arquivo) + '" alt="' + esc(f.legenda || '') + '"' + (f.posicao ? ' style="object-position:' + esc(f.posicao) + '"' : '') + ' />' +
          (f.legenda ? '<span>' + esc(f.legenda) + '</span>' : '') + '</button>';
      }).join('') + '</div></section>';
  }
  function ativarGaleria(fotos) {
    var cx = document.getElementById('lightbox');
    if (!cx || !fotos || !fotos.length) return;
    var atual = 0;
    function mostrar(i) {
      atual = (i + fotos.length) % fotos.length;
      cx.querySelector('img').src = fotos[atual].arquivo;
      cx.querySelector('img').alt = fotos[atual].legenda || '';
      cx.querySelector('p').textContent = (fotos[atual].legenda || '') + '  ·  ' + (atual + 1) + '/' + fotos.length;
      cx.hidden = false; document.body.style.overflow = 'hidden';
    }
    function fechar() { cx.hidden = true; document.body.style.overflow = ''; }
    raiz.querySelectorAll('.galeria-item').forEach(function (b) { b.addEventListener('click', function () { mostrar(+b.dataset.i); }); });
    cx.querySelector('.lb-fechar').onclick = fechar;
    cx.querySelector('.lb-ant').onclick = function () { mostrar(atual - 1); };
    cx.querySelector('.lb-prox').onclick = function () { mostrar(atual + 1); };
    cx.onclick = function (e) { if (e.target === cx) fechar(); };
    document.onkeydown = function (e) {
      if (cx.hidden) return;
      if (e.key === 'Escape') fechar();
      if (e.key === 'ArrowLeft') mostrar(atual - 1);
      if (e.key === 'ArrowRight') mostrar(atual + 1);
    };
  }

  function seloExemplo(i) { return i.exemplo ? '<span class="selo-exemplo">Exemplo</span>' : ''; }
  function capa(i, pierreNome) {
    if (i.capa) return '<img src="' + esc(i.capa) + '" alt="" loading="lazy"' + (i.capa_posicao ? ' style="object-position:' + esc(i.capa_posicao) + '"' : '') + ' />';
    return '<span class="capa-arte"><img src="' + pierre(i.pierre || pierreNome) + '" alt="" loading="lazy" /></span>';
  }
  function vazio(msg) {
    return '<div class="vazio-trab"><img src="' + pierre('pierre-duvida') + '" alt="" /><div><b>Nada por aqui… ainda!</b><p>' + esc(msg) + '</p>' +
      '<a class="btn btn--primario" href="' + WHATSAPP + '" target="_blank" rel="noopener">Fale com a gente</a></div></div>';
  }
  function chamada(txt) {
    return '<aside class="chamada-trab"><img src="' + pierre('pierre-acenando') + '" alt="" /><div><b>' + esc(txt) + '</b>' +
      '<p>Conte o que você precisa e montamos uma proposta.</p></div>' +
      '<a class="btn btn--destaque" href="' + WHATSAPP + '" target="_blank" rel="noopener">Falar no WhatsApp</a></aside>';
  }
  function navTrab(i) {
    var ant = itens[i + 1], prox = itens[i - 1];
    if (!ant && !prox) return '';
    var t = function (x) { return esc(x.titulo || x.tema || x.nome); };
    return '<nav class="nav-analises">' +
      (ant ? '<a href="#' + esc(ant.slug) + '"><small>← Anterior</small>' + t(ant) + '</a>' : '<span></span>') +
      (prox ? '<a class="dir" href="#' + esc(prox.slug) + '"><small>Próximo →</small>' + t(prox) + '</a>' : '<span></span>') + '</nav>';
  }

  /* ------------------------------------------------- próxima turma */
  function proximaTurma(m) {
    var t = m.proxima_turma;
    if (!t) return '';
    var data = dataLonga(t.data);
    var link = t.inscricao;
    return '<section class="proxima-turma">' +
      '<img src="' + pierre('pierre-estudando') + '" alt="" />' +
      '<div class="pt-info"><span class="rotulo rotulo--claro">Próxima turma</span>' +
      '<b class="pt-data">' + (data ? esc(data) : 'Em breve') + '</b>' +
      '<span class="pt-det">' + [t.horario, t.local].filter(Boolean).map(esc).join(' · ') +
      (!data ? 'Estamos definindo a data. Siga a Laplace para saber primeiro!' : '') + '</span></div>' +
      '<div class="pt-acao">' + (link
        ? '<a class="btn btn--destaque" href="' + esc(link) + '" target="_blank" rel="noopener">' + ICO.ext + 'Fazer inscrição</a>'
        : '<span class="btn btn--desativado" aria-disabled="true">Inscrições em breve</span>' +
          '<a class="pt-insta" href="https://www.instagram.com/laplace.consultoria/" target="_blank" rel="noopener">Avisos no @laplace.consultoria</a>') +
      '</div></section>';
  }
  function seloTurma(m) {
    var t = m.proxima_turma; if (!t) return '';
    var d = dataLonga(t.data);
    return '<span class="selo-turma">' + ICO.cal + (d ? 'Próxima turma: ' + esc(d) : 'Próxima turma: em breve') + '</span>';
  }

  /* ========================================================= MINICURSOS */
  function cartaoMinicurso(m) {
    var n = (m.modulos || []).length;
    return '<a class="cartao-trab revela" href="#' + esc(m.slug) + '">' + seloExemplo(m) +
      '<div class="cartao-capa foto">' + capa(m, 'pierre-estudando') + (m.data ? '<span class="selo">' + esc(mes(m.data)) + '</span>' : '') + '</div>' +
      '<div class="corpo"><span class="rotulo">' + esc(m.publico || 'Minicurso') + '</span><h3>' + esc(m.titulo) + '</h3><p>' + esc(m.resumo) + '</p>' +
      '<div class="meta-trab">' + (m.carga_horaria ? '<span>' + ICO.rel + esc(m.carga_horaria) + '</span>' : '') +
      (n ? '<span>' + ICO.livro + n + (n > 1 ? ' módulos' : ' módulo') + '</span>' : '') + '</div>' + seloTurma(m) + '</div></a>';
  }
  function detalheMinicurso(m, i) {
    var mods = (m.modulos || []).map(function (md, k) {
      return '<li class="modulo"><span class="num">' + (k + 1) + '</span><div><h3>' + esc(md.titulo) + '</h3>' +
        (md.topicos && md.topicos.length ? '<ul>' + md.topicos.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        (md.descricao ? '<p>' + esc(md.descricao) + '</p>' : '') + '</div></li>';
    }).join('');
    var mats = (m.materiais || []).map(function (x) { return '<a class="btn btn--contorno" href="' + esc(x.link) + '" target="_blank" rel="noopener">' + ICO.ext + esc(x.nome) + '</a>'; }).join('');
    return '<article class="trab">' +
      '<a class="voltar" href="#">← Todos os minicursos</a>' +
      '<header class="trab-cabeca"><div>' + (m.exemplo ? '<span class="selo-exemplo estatico">Exemplo · conteúdo ilustrativo</span>' : '') +
      '<span class="rotulo">Minicurso' + (m.data ? ' · ' + esc(mes(m.data)) : '') + '</span>' +
      '<h1>' + esc(m.titulo) + '</h1><p class="trab-resumo">' + esc(m.resumo) + '</p>' +
      '<ul class="fatos">' +
      (m.carga_horaria ? '<li>' + ICO.rel + '<span><small>Carga horária</small>' + esc(m.carga_horaria) + '</span></li>' : '') +
      (m.publico ? '<li>' + ICO.pess + '<span><small>Público</small>' + esc(m.publico) + '</span></li>' : '') +
      (m.local ? '<li>' + ICO.pin + '<span><small>Local</small>' + esc(m.local) + '</span></li>' : '') +
      (m.ministrantes && m.ministrantes.length ? '<li>' + ICO.mic + '<span><small>' + (m.ministrantes.length > 1 ? 'Ministrantes' : 'Ministrado por') + '</small>' + esc(nomes(m.ministrantes)) + '</span></li>' : '') +
      (m.data ? '<li>' + ICO.cal + '<span><small>Última edição</small>' + esc(dataLonga(m.data)) + (m.horario ? ', ' + esc(m.horario) : '') + '</span></li>' : '') +
      '</ul>' +
      (m.extras && m.extras.length ? '<div class="extras">' + m.extras.map(function (x) { return '<span>' + ICO.ok + esc(x) + '</span>'; }).join('') + '</div>' : '') +
      '</div>' +
      '<div class="trab-capa foto">' + capa(m, 'pierre-estudando') + '</div></header>' +
      proximaTurma(m) +
      (m.descricao ? '<section class="bloco-trab texto-trab">' + texto(m.descricao) + '</section>' : '') +
      (mods ? '<section class="bloco-trab lousa"><span class="rotulo rotulo--claro">Conteúdo</span><h2>O que ensinamos</h2><ol class="modulos">' + mods + '</ol></section>' : '') +
      (mats ? '<section class="bloco-trab"><h2>Materiais</h2><div class="materiais">' + mats + '</div></section>' : '') +
      galeria(m.fotos) + chamada(CONFIG.cta) + navTrab(i) + '</article>';
  }

  /* ========================================================== PALESTRAS */
  function cartaoPalestra(p) {
    return '<a class="cartao-trab revela" href="#' + esc(p.slug) + '">' + seloExemplo(p) +
      '<div class="cartao-capa foto">' + capa(p, 'pierre-apresentando') + (p.data ? '<span class="selo">' + esc(mes(p.data)) + '</span>' : '') + '</div>' +
      '<div class="corpo"><span class="rotulo">' + esc(p.evento || 'Palestra') + '</span><h3>' + esc(p.tema) + '</h3><p>' + esc(p.resumo) + '</p>' +
      '<div class="meta-trab">' + (p.palestrantes && p.palestrantes.length ? '<span>' + ICO.mic + esc(nomes(p.palestrantes)) + '</span>' : '') + '</div></div></a>';
  }
  function detalhePalestra(p, i) {
    var tops = (p.topicos || []).map(function (t, k) { return '<li><span class="num">' + (k + 1) + '</span>' + esc(t) + '</li>'; }).join('');
    return '<article class="trab">' +
      '<a class="voltar" href="#">← Todas as palestras</a>' +
      '<header class="trab-cabeca"><div>' + (p.exemplo ? '<span class="selo-exemplo estatico">Exemplo</span>' : '') +
      '<span class="rotulo">Palestra' + (p.data ? ' · ' + esc(mes(p.data)) : '') + '</span>' +
      '<h1>' + esc(p.tema) + '</h1><p class="trab-resumo">' + esc(p.resumo) + '</p>' +
      '<ul class="fatos">' +
      (p.evento ? '<li>' + ICO.cal + '<span><small>Evento</small>' + esc(p.evento) + '</span></li>' : '') +
      (p.local ? '<li>' + ICO.pin + '<span><small>Local</small>' + esc(p.local) + '</span></li>' : '') +
      (p.palestrantes && p.palestrantes.length ? '<li>' + ICO.mic + '<span><small>Palestrantes</small>' + esc(nomes(p.palestrantes)) + '</span></li>' : '') +
      '</ul></div><div class="trab-capa foto">' + capa(p, 'pierre-apresentando') + '</div></header>' +
      (p.descricao ? '<section class="bloco-trab texto-trab"><h2>Sobre a palestra</h2>' + texto(p.descricao) + '</section>' : '') +
      (tops ? '<section class="bloco-trab palco"><span class="rotulo rotulo--claro">Roteiro</span><h2>O que foi abordado</h2><ol class="topicos-palestra">' + tops + '</ol></section>' : '') +
      (p.video ? '<section class="bloco-trab"><a class="btn btn--primario" href="' + esc(p.video) + '" target="_blank" rel="noopener">' + ICO.ext + 'Assistir à gravação</a></section>' : '') +
      galeria(p.fotos) + chamada(CONFIG.cta) + navTrab(i) + '</article>';
  }

  /* ========================================================= DASHBOARDS */
  function cartaoDashboard(d) {
    return '<a class="cartao-dash revela" href="#' + esc(d.slug) + '">' + seloExemplo(d) +
      '<div class="janela"><span class="pontos"><i></i><i></i><i></i></span><span class="url">' + esc((d.link || '').replace(/^https?:\/\//, '')) + '</span></div>' +
      '<div class="dash-capa">' + (d.capa ? '<img class="foto" src="' + esc(d.capa) + '" alt="" />' : graficoDecorativo() + '<img class="dash-pierre" src="' + pierre(d.pierre || 'pierre-stonks') + '" alt="" />') + '</div>' +
      '<div class="corpo"><span class="rotulo">' + esc(d.area || 'Dashboard público') + '</span><h3>' + esc(d.nome) + '</h3><p>' + esc(d.resumo) + '</p>' +
      '<span class="link-seta">Abrir dashboard ' + ICO.seta + '</span></div></a>';
  }
  function graficoDecorativo() {
    var h = [38, 62, 48, 80, 66, 92, 74];
    return '<svg class="graf-deco" viewBox="0 0 280 120" aria-hidden="true">' +
      h.map(function (v, k) { return '<rect x="' + (14 + k * 38) + '" y="' + (112 - v) + '" width="24" height="' + v + '" rx="5" fill="' + ['#0F2F56', '#007682', '#1FBBB1', '#79828D'][k % 4] + '" opacity=".9"/>'; }).join('') +
      '<polyline points="26,70 64,52 102,60 140,30 178,42 216,18 254,28" fill="none" stroke="#0F2F56" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }
  function cartaoFeedback(d) {
    var f = d.feedback || {};
    return '<figure class="feedback revela">' + seloExemplo(d) + '<span class="aspas">' + ICO.aspas + '</span>' +
      '<blockquote>' + esc(f.texto) + '</blockquote>' +
      '<figcaption><span class="avatar-emp">' + esc(iniciais(d.empresa)) + '</span><span><b>' + esc(d.empresa) + '</b>' +
      (f.autor ? '<small>' + esc(f.autor) + (f.cargo ? ' · ' + esc(f.cargo) : '') + '</small>' : '') +
      (d.area ? '<small>' + esc(d.area) + '</small>' : '') + '</span></figcaption></figure>';
  }
  function detalheDashboard(d, i) {
    var url = d.link || '';
    return '<article class="trab trab--largo">' +
      '<a class="voltar" href="#">← Todos os dashboards</a>' +
      '<header class="trab-cabeca trab-cabeca--dash"><div>' + (d.exemplo ? '<span class="selo-exemplo estatico">Exemplo</span>' : '') +
      '<span class="rotulo">Dashboard público' + (d.area ? ' · ' + esc(d.area) : '') + '</span>' +
      '<h1>' + esc(d.nome) + '</h1><p class="trab-resumo">' + esc(d.resumo) + '</p>' +
      '<div class="acoes-dash"><a class="btn btn--destaque" href="' + esc(url) + '" target="_blank" rel="noopener">' + ICO.tela + 'Abrir em tela cheia</a>' +
      (d.pagina_extra ? '<a class="btn btn--contorno" href="' + esc(d.pagina_extra.link) + '">' + esc(d.pagina_extra.nome) + '</a>' : '') + '</div></div>' +
      '<img class="dash-pierre-grande" src="' + pierre(d.pierre || 'pierre-stonks') + '" alt="" /></header>' +
      (d.incorporar !== false && url ?
        '<div class="moldura-dash"><div class="janela"><span class="pontos"><i></i><i></i><i></i></span><span class="url">' + esc(url.replace(/^https?:\/\//, '')) + '</span></div>' +
        '<iframe src="' + esc(url) + '" title="' + esc(d.nome) + '" loading="lazy" allow="fullscreen; clipboard-write" allowfullscreen></iframe>' +
        '<p class="dica-dash">Não carregou? <a href="' + esc(url) + '" target="_blank" rel="noopener">Abra o dashboard em uma nova aba</a>.</p></div>' : '') +
      (d.descricao ? '<section class="bloco-trab texto-trab"><h2>Sobre o projeto</h2>' + texto(d.descricao) + '</section>' : '') +
      chamada('Quer um dashboard como este para a sua empresa?') + '</article>';
  }

  /* ----------------------------------------------------- lista e rotas */
  function desenharLista() {
    var alvo = document.getElementById('grade');
    if (tipo === 'dashboards') {
      var pub = itens.filter(function (d) { return d.tipo === 'publico'; });
      var priv = itens.filter(function (d) { return d.tipo === 'privado'; });
      alvo.innerHTML = pub.length ? '<div class="grade-dash">' + pub.map(cartaoDashboard).join('') + '</div>' : vazio('Nossos dashboards públicos aparecem aqui.');
      var fb = document.getElementById('grade-privados');
      fb.innerHTML = priv.length ? '<div class="grade-feedback">' + priv.map(cartaoFeedback).join('') + '</div>' :
        '<div class="vazio-trab vazio-trab--suave"><img src="' + pierre('pierre-cafe') + '" alt="" /><div><b>Os primeiros depoimentos chegam em breve</b>' +
        '<p>Projetos para empresas são confidenciais. Aqui mostramos apenas o nome do cliente e o que ele achou do nosso trabalho.</p></div></div>';
    } else {
      alvo.innerHTML = itens.length ? '<div class="grade-trab">' + itens.map(tipo === 'minicursos' ? cartaoMinicurso : cartaoPalestra).join('') + '</div>' : vazio(CONFIG.vazio);
    }
    if (window.LAPLACE_REVELA) window.LAPLACE_REVELA();
  }

  function rota() {
    var slug = decodeURIComponent(location.hash.replace(/^#/, ''));
    if (!slug) { raiz.hidden = true; lista.hidden = false; document.title = document.body.getAttribute('data-titulo'); return; }
    var lst = tipo === 'dashboards' ? itens.filter(function (d) { return d.tipo === 'publico'; }) : itens;
    var i = lst.findIndex(function (x) { return x.slug === slug; });
    lista.hidden = true; raiz.hidden = false; window.scrollTo(0, 0);
    if (i < 0) { raiz.innerHTML = '<article class="trab"><a class="voltar" href="#">← Voltar</a>' + vazio('Não encontramos esta página. O link pode estar desatualizado.') + '</article>'; return; }
    var item = lst[i];
    raiz.innerHTML = tipo === 'minicursos' ? detalheMinicurso(item, i) : tipo === 'palestras' ? detalhePalestra(item, i) : detalheDashboard(item, i);
    document.title = (item.titulo || item.tema || item.nome) + ' · Laplace Consultoria';
    ativarGaleria(item.fotos);
  }

  window.LAPLACE_JSON(ROOT + 'trabalhos/dados/' + tipo + '.json').then(function (dados) {
    itens = (dados || []).slice().sort(function (a, b) { return String(b.data || '').localeCompare(String(a.data || '')); });
  }).catch(function (e) { console.warn('[Laplace] Não consegui ler os dados de ' + tipo, e); itens = []; })
    .then(function () { desenharLista(); rota(); });
  window.addEventListener('hashchange', rota);
})();
