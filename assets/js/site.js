/* ==========================================================================
   Laplace Consultoria · cabeçalho, rodapé e comportamentos comuns
   O cabeçalho e o rodapé são montados aqui para todas as páginas: para mudar
   um link do menu, mude só este arquivo.
   Cada página marca o item ativo com <body data-pagina="...">.
   ========================================================================== */
(function () {
  'use strict';

  // Raiz do site, descoberta a partir do endereço deste arquivo (assets/js/site.js)
  var script = document.currentScript;
  var ROOT = script ? script.src.replace(/assets\/js\/site\.js.*$/, '') : './';
  window.LAPLACE_ROOT = ROOT;

  var WHATSAPP = 'https://wa.me/553432309450';
  var pagina = document.body.getAttribute('data-pagina') || '';

  var ICO = {
    seta: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
    menu: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    wa: '<svg class="ico" viewBox="0 0 24 24"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/></svg>',
    ig: '<svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7v.01"/></svg>',
    li: '<svg class="ico" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6S16 11.2 16 13v3"/></svg>',
    pin: '<svg class="ico" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    mail: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>',
    tel: '<svg class="ico" viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>'
  };
  window.LAPLACE_ICO = ICO;

  // Tipos de trabalho do menu "Trabalhos"
  var TIPOS = [
    { id: 'minicursos', nome: 'Minicursos', pag: 'trabalhos/minicursos.html', img: 'pierre-calculando', desc: 'O que ensinamos, com fotos' },
    { id: 'palestras', nome: 'Palestras', pag: 'trabalhos/palestras.html', img: 'pierre-apresentando', desc: 'Temas e resumos' },
    { id: 'analises', nome: 'Análises', pag: 'analises/index.html', img: 'pierre-pensando', desc: 'Estudos mensais do time' },
    { id: 'dashboards', nome: 'Dashboards', pag: 'trabalhos/dashboards.html', img: 'pierre-stonks', desc: 'Painéis públicos e clientes' }
  ];
  window.LAPLACE_TIPOS = TIPOS;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ------------------------------------------------------------ cabeçalho */
  var topo = document.querySelector('header.topo');
  if (topo && !topo.children.length) {
    var ehTrabalho = TIPOS.some(function (t) { return t.id === pagina; });
    topo.innerHTML =
      '<div class="container">' +
      '<a class="marca" href="' + ROOT + 'index.html" aria-label="Laplace Consultoria, início">' +
      '<img src="' + ROOT + 'assets/imagens/marca/simbolo-L.png" alt="" /><span><b>LAPLACE</b><small>CONSULTORIA</small></span></a>' +
      '<button class="menu-toggle" aria-label="Abrir menu" aria-expanded="false">' + ICO.menu + '</button>' +
      '<nav class="menu" aria-label="Principal">' +
      '<a href="' + ROOT + 'index.html#sobre">Sobre</a>' +
      '<a href="' + ROOT + 'index.html#servicos">Serviços</a>' +
      '<div class="menu-sub' + (ehTrabalho ? ' ativo' : '') + '">' +
      '<button class="menu-sub-botao" aria-expanded="false" aria-haspopup="true">Trabalhos ' + ICO.seta + '</button>' +
      '<div class="submenu" role="menu">' +
      TIPOS.map(function (t) {
        return '<div class="sub-col" data-tipo="' + t.id + '">' +
          '<a class="sub-titulo' + (t.id === pagina ? ' atual' : '') + '" href="' + ROOT + t.pag + '">' +
          '<img src="' + ROOT + 'assets/imagens/pierre/' + t.img + '.webp" alt="" loading="lazy" />' +
          '<span><b>' + t.nome + '</b><small>' + t.desc + '</small></span></a>' +
          '<ul class="sub-lista"><li class="sub-vazio">Carregando…</li></ul>' +
          '<a class="sub-todos" href="' + ROOT + t.pag + '">Ver todos →</a></div>';
      }).join('') +
      '</div></div>' +
      '<a class="btn btn--primario" href="' + WHATSAPP + '" target="_blank" rel="noopener">' + ICO.wa + ' Fale conosco</a>' +
      '</nav></div>';
  }

  /* --------------------------------------------------------------- rodapé */
  var rodape = document.querySelector('footer.rodape');
  if (rodape && !rodape.children.length) {
    rodape.innerHTML =
      '<div class="container">' +
      '<div><img src="' + ROOT + 'assets/imagens/marca/logo-simplificada-branca.png" alt="Laplace Consultoria" />' +
      '<p>Empresa Júnior de Matemática e Estatística do IME-UFU. Análise de dados e otimização de processos para transformar o seu negócio.</p>' +
      '<div class="redes">' +
      '<a href="https://www.instagram.com/laplace.consultoria/" target="_blank" rel="noopener" aria-label="Instagram">' + ICO.ig + '</a>' +
      '<a href="https://www.linkedin.com/company/laplace-consultoria" target="_blank" rel="noopener" aria-label="LinkedIn">' + ICO.li + '</a>' +
      '<a href="' + WHATSAPP + '" target="_blank" rel="noopener" aria-label="WhatsApp">' + ICO.wa + '</a></div></div>' +
      '<div><h3>Nossos trabalhos</h3><ul>' +
      TIPOS.map(function (t) { return '<li><a href="' + ROOT + t.pag + '">' + t.nome + '</a></li>'; }).join('') +
      '</ul></div>' +
      '<div><h3>Contato</h3><ul>' +
      '<li>' + ICO.pin + ' Uberlândia, MG · Brasil</li>' +
      '<li>' + ICO.mail + ' <a href="mailto:laplaceconsultoriaej@gmail.com">laplaceconsultoriaej@gmail.com</a></li>' +
      '<li>' + ICO.tel + ' <a href="' + WHATSAPP + '" target="_blank" rel="noopener">(34) 3230-9450</a></li>' +
      '</ul></div></div>' +
      '<div class="base"><div class="container">' +
      '<span>© ' + new Date().getFullYear() + ' Laplace Consultoria. Todos os direitos reservados.</span>' +
      '<span><a href="' + ROOT + 'analises/previa.html">Área do time</a> · @laplace.consultoria</span>' +
      '</div></div>';
  }

  document.querySelectorAll('.ano-atual').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------- menu: abrir e fechar */
  var botao = document.querySelector('.menu-toggle');
  var menu = document.querySelector('.menu');
  if (botao && menu) {
    botao.addEventListener('click', function () {
      var aberto = menu.classList.toggle('aberto');
      botao.setAttribute('aria-expanded', aberto);
    });
  }
  var sub = document.querySelector('.menu-sub');
  if (sub) {
    var bs = sub.querySelector('.menu-sub-botao');
    bs.addEventListener('click', function (e) {
      e.stopPropagation();
      var aberto = sub.classList.toggle('aberto');
      bs.setAttribute('aria-expanded', aberto);
    });
    document.addEventListener('click', function (e) { if (!sub.contains(e.target)) { sub.classList.remove('aberto'); bs.setAttribute('aria-expanded', false); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { sub.classList.remove('aberto'); bs.setAttribute('aria-expanded', false); } });
  }
  if (menu) menu.addEventListener('click', function (e) {
    var a = e.target.closest('a'); if (!a) return;
    menu.classList.remove('aberto'); if (botao) botao.setAttribute('aria-expanded', false);
    if (sub) sub.classList.remove('aberto');
  });

  /* ------------------------------------------- menu: itens de cada tipo */
  function preencherColuna(tipo, itens) {
    var ul = document.querySelector('.sub-col[data-tipo="' + tipo + '"] .sub-lista');
    if (!ul) return;
    if (!itens.length) { ul.innerHTML = '<li class="sub-vazio">Em breve</li>'; return; }
    ul.innerHTML = itens.slice(0, 4).map(function (i) {
      return '<li><a href="' + esc(i.href) + '">' + esc(i.nome) + '</a></li>';
    }).join('');
  }
  function carregarJSON(url) { return fetch(url, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  window.LAPLACE_JSON = carregarJSON;

  ['minicursos', 'palestras', 'dashboards'].forEach(function (tipo) {
    if (!document.querySelector('.sub-col[data-tipo="' + tipo + '"]')) return;
    carregarJSON(ROOT + 'trabalhos/dados/' + tipo + '.json').then(function (lista) {
      lista = (lista || []).filter(function (i) { return tipo !== 'dashboards' || i.tipo === 'publico'; });
      preencherColuna(tipo, lista.map(function (i) {
        return { nome: i.titulo || i.nome, href: ROOT + 'trabalhos/' + tipo + '.html#' + i.slug };
      }));
    }).catch(function () { preencherColuna(tipo, []); });
  });

  function analisesNoMenu() {
    window.LaplaceAnalises.listar().then(function (lista) {
      preencherColuna('analises', lista.map(function (a) { return { nome: a.titulo, href: ROOT + 'analises/index.html#' + a._id }; }));
    });
  }
  if (document.querySelector('.sub-col[data-tipo="analises"]')) {
    if (window.LaplaceAnalises) analisesNoMenu();
    else {
      var s = document.createElement('script');
      s.src = ROOT + 'analises/painel.js';
      s.onload = analisesNoMenu;
      s.onerror = function () { preencherColuna('analises', []); };
      document.body.appendChild(s);
    }
  }

  /* -------------------------------------------- sombra e animação */
  function aoRolar() { if (topo) topo.classList.toggle('rolou', window.scrollY > 8); }
  window.addEventListener('scroll', aoRolar, { passive: true });
  aoRolar();

  function observarRevela() {
    var itens = document.querySelectorAll('.revela:not(.visivel)');
    if (!('IntersectionObserver' in window)) { itens.forEach(function (el) { el.classList.add('visivel'); }); return; }
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); } });
    }, { threshold: 0.12 });
    itens.forEach(function (el) { obs.observe(el); });
  }
  window.LAPLACE_REVELA = observarRevela;
  observarRevela();
})();
