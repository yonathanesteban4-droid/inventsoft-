/* =========================================================
   INVENTSOFT · capa de presentación
   Solo mejora el aspecto (iconos, rótulos, contadores).
   No modifica datos, formularios ni la lógica CRUD.
   ========================================================= */
(function () {
  'use strict';

  var ICONS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    inventario: '<path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/>',
    entradas: '<path d="M4 12h13"/><path d="M13 7l5 5-5 5"/><path d="M20 4v16"/>',
    stock: '<path d="M4 5h16v14H4z"/><path d="M4 10h16"/><path d="M9 5v14"/>',
    alertas: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    pedidos: '<circle cx="9" cy="20" r="1.6"/><circle cx="18" cy="20" r="1.6"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.6L22 7H6"/>',
    reportes: '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/><path d="M22 20H2"/>',
    usuarios: '<circle cx="12" cy="8" r="3.4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/>',
    niveles: '<path d="M12 3v18"/><path d="M5 8h14"/><circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/>',
    exportar: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 20h16"/>',
    'mapa-navegacion': '<rect x="3" y="3" width="6" height="6" rx="1.5"/><rect x="15" y="15" width="6" height="6" rx="1.5"/><path d="M6 9v6h9"/>',
    login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="M10 17l5-5-5-5"/><path d="M15 12H3"/>',
    registro: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 10h8"/><path d="M8 14h5"/>',
    recuperar: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>'
  };

  function svg(name) {
    var p = ICONS[name];
    if (!p) return '';
    return '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" ' +
      'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg></span>';
  }

  function pageKey() {
    var f = (location.pathname.split('/').pop() || 'index.html').replace('.html', '');
    return f || 'index';
  }

  function titleOf() {
    var h = document.querySelector('.page-head h1');
    if (h) return h.textContent.trim();
    var t = document.querySelector('.topbar h2');
    if (t) return t.textContent.trim();
    var d = document.querySelector('.hero h1');
    if (d) return 'Inicio';
    return (document.title || '').split('-')[0].trim();
  }

  /* --- iconos en el menú lateral --- */
  function decorateNav() {
    var nav = document.querySelector('.nav');
    if (!nav) return;
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) {
      if (a.querySelector('.ico')) return;
      var key = (a.getAttribute('href') || '').replace('.html', '').replace('./', '');
      var mark = svg(key);
      if (mark) a.insertAdjacentHTML('afterbegin', mark);
    });
  }

  /* --- rótulo superior (kicker) en el encabezado de cada pantalla --- */
  function addKicker() {
    var head = document.querySelector('.page-head');
    if (!head || head.querySelector('.kicker')) return;
    var k = document.createElement('span');
    k.className = 'kicker';
    k.textContent = 'InventSoft · ' + titleOf();
    var first = head.querySelector('.page-head-text') || head;
    if (first === head) head.insertBefore(k, head.firstChild);
    else first.insertBefore(k, first.firstChild);
  }

  /* --- logo blanco en la cabecera de la landing y del login --- */
  function addBrandLogo() {
    var page = pageKey();

    if (page === 'index') {
      var hero = document.querySelector('.hero');
      if (hero && !hero.querySelector('.brand-lockup')) {
        hero.insertAdjacentHTML('afterbegin',
          '<div class="brand-lockup hero-lockup"><img src="img/isotipo.png" alt="Logo de InventSoft"><div class="name">InventSoft</div><p class="slogan">Organiza, gestiona, produce.</p></div>');
      }
      var foot = document.querySelector('.footer');
      if (foot && foot.textContent.indexOf('Organiza') === -1) {
        foot.textContent = 'INVENTSOFT · Organiza, gestiona, produce. — Prototipo funcional del frontend · SENA ADSO';
      }
    }

    /* iconos en las tarjetas de módulos de la landing */
    Array.prototype.forEach.call(document.querySelectorAll('.card.module h3'), function (h) {
      if (h.querySelector('.ico')) return;
      var t = h.textContent.toLowerCase();
      var key = t.indexOf('inventario') === 0 ? 'inventario'
        : t.indexOf('entradas') > -1 ? 'entradas'
          : t.indexOf('stock') > -1 ? 'stock'
            : t.indexOf('alertas') > -1 ? 'alertas'
              : t.indexOf('pedidos') > -1 ? 'pedidos'
                : 'reportes';
      h.insertAdjacentHTML('afterbegin', '<span class="ico" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[key] + '</svg></span>');
    });
  }

  /* --- contador de registros bajo cada tabla --- */
  function addCounts() {
    Array.prototype.forEach.call(document.querySelectorAll('table'), function (t) {
      var body = t.querySelector('tbody');
      if (!body || body.getAttribute('data-counted')) return;
      var n = body.querySelectorAll('tr').length;
      if (!n) return;
      body.setAttribute('data-counted', '1');
      var chip = document.createElement('div');
      chip.className = 'table-count';
      chip.textContent = n + (n === 1 ? ' registro' : ' registros');
      var wrap = t.closest('.table-wrap') || t.parentElement;
      if (wrap && wrap.parentElement) wrap.parentElement.insertBefore(chip, wrap);
    });
  }

  /* --- encabezado de bloque en formularios sin título --- */
  function addFormTitles() {
    Array.prototype.forEach.call(document.querySelectorAll('form'), function (f) {
      if (f.classList.contains('login-box')) return;
      if (f.querySelector('.form-section-title')) return;
      var first = f.querySelector('label');
      if (!first) return;
      var h = document.createElement('h3');
      h.className = 'form-section-title';
      h.textContent = 'Datos del registro';
      f.insertBefore(h, f.firstChild);
    });
  }

  function run() {
    decorateNav();
    addKicker();
    addBrandLogo();
    addCounts();
    addFormTitles();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      run();
      window.setTimeout(run, 120);
    });
  } else {
    run();
    window.setTimeout(run, 120);
  }
})();
