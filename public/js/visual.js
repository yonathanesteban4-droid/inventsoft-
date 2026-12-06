/* ============================================================
   INVENTSOFT · CAPA VISUAL (presentación)
   Gráfico de movimientos en el dashboard, barras de nivel de
   stock, iniciales de colores en Responsable.
   Solo lee el DOM ya renderizado por app.js: no modifica la
   base de datos demo ni la lógica CRUD (se reaplica sola cada
   vez que las tablas cambian, vía MutationObserver).
   ============================================================ */
(function () {
  'use strict';

  var AV_COLORS = [
    ['#0a43a3', '#ffffff'],
    ['#2fc7a1', '#04352b'],
    ['#f0a836', '#3d2400'],
    ['#e57373', '#ffffff'],
    ['#6d5bd0', '#ffffff'],
    ['#0e7490', '#ffffff'],
    ['#c2410c', '#ffffff'],
    ['#334155', '#ffffff']
  ];

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function initials(name) {
    var parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (!parts.length) { return '?'; }
    if (parts.length === 1) { return parts[0].slice(0, 2).toUpperCase(); }
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function colorFor(name) {
    var h = 0;
    for (var i = 0; i < name.length; i++) { h = (h * 31 + name.charCodeAt(i)) >>> 0; }
    return AV_COLORS[h % AV_COLORS.length];
  }

  /* ---------- iniciales de colores en la columna Responsable ---------- */

  /* ---------- íconos en las tarjetas del panel ---------- */

  var KPI_ICONS = {
    'materiales registrados':
      '<path d="M12 3 3 7.5v9L12 21l9-4.5v-9L12 3Z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    'stock bajo':
      '<path d="M12 4 2.5 20h19L12 4Z"/><path d="M12 10v4.5M12 17.2v.3"/>',
    'agotados':
      '<circle cx="12" cy="12" r="8.5"/><path d="M8.5 8.5 15.5 15.5M15.5 8.5 8.5 15.5"/>',
    'disponibilidad':
      '<circle cx="12" cy="12" r="8.5"/><path d="m8.2 12.2 2.6 2.6 5-5.4"/>'
  };

  function addKpiIcons() {
    var k = document.getElementById('kpis');
    if (!k) { return; }
    Array.prototype.forEach.call(k.children, function (card) {
      if (card.classList.contains('has-kpi-icon')) { return; }
      var label = card.querySelector('.label');
      if (!label) { return; }
      var path = KPI_ICONS[label.textContent.trim().toLowerCase()];
      if (!path) { return; }
      card.classList.add('has-kpi-icon');
      var box = document.createElement('span');
      box.className = 'kpi-icon';
      box.setAttribute('aria-hidden', 'true');
      box.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" ' +
        'stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
      card.appendChild(box);
    });
  }

  function addAvatars() {
    var tables = document.querySelectorAll('table');
    Array.prototype.forEach.call(tables, function (t) {
      var headCells = t.querySelectorAll('thead th');
      var respIdx = -1;
      Array.prototype.forEach.call(headCells, function (th, i) {
        if (th.textContent.trim().toLowerCase().indexOf('responsable') !== -1) {
          respIdx = i;
        }
      });
      if (respIdx === -1) { return; }

      Array.prototype.forEach.call(t.tBodies, function (tb) {
        Array.prototype.forEach.call(tb.rows, function (row) {
          var td = row.cells[respIdx];
          if (!td || td.classList.contains('is-av-cell') || !td.textContent.trim()) { return; }
          var name = td.textContent.trim();
          var col = colorFor(name.toLowerCase());
          td.classList.add('is-av-cell');
          td.innerHTML =
            '<span class="av" style="background:' + col[0] + ';color:' + col[1] + '" aria-hidden="true">' +
              esc(initials(name)) +
            '</span>' + esc(name);
        });
      });
    });
  }

  /* ---------- barras de nivel de stock ---------- */

  function addStockBars() {
    var tables = document.querySelectorAll('table');
    Array.prototype.forEach.call(tables, function (t) {
      var ths = t.querySelectorAll('thead th');
      var stockIdx = -1, minIdx = -1;
      Array.prototype.forEach.call(ths, function (th, i) {
        var label = th.textContent.trim().toLowerCase();
        if (label === 'stock' || label === 'stock actual' || label === 'disponible') { stockIdx = i; }
        if (label === 'mínimo') { minIdx = i; }
      });
      if (stockIdx === -1 || minIdx === -1) { return; }

      Array.prototype.forEach.call(t.tBodies, function (tb) {
        Array.prototype.forEach.call(tb.rows, function (row) {
          var td = row.cells[stockIdx];
          if (!td || td.classList.contains('stock-cell')) { return; }

          var minCell = row.cells[minIdx];
          var stock = parseInt((td.textContent || '').replace(/[^\d]/g, ''), 10) || 0;
          var minInput = minCell ? minCell.querySelector('input[type="number"]') : null;
          var min = minInput
            ? (parseInt(minInput.value, 10) || 0)
            : (parseInt((minCell ? minCell.textContent : '0').replace(/[^\d]/g, ''), 10) || 0);

          var pct = min > 0 ? Math.round(stock / min * 100) : 100;
          if (pct > 100) { pct = 100; }

          var level = stock === 0 ? 'danger' : (pct < 100 ? 'warn' : 'ok');
          td.classList.add('stock-cell');
          td.innerHTML =
            '<b>' + stock + '</b>' +
            '<div class="cell-bar ' + level + '" title="Stock ' + stock + ' · mínimo ' + min + '">' +
              '<i style="width:' + pct + '%"></i>' +
            '</div>';
        });
      });
    });
  }

  /* ---------- gráfico de movimientos en el dashboard ---------- */

  function buildChart() {
    var body = document.body;
    if (!body || body.getAttribute('data-page') !== 'dashboard') { return; }

    var movBody = document.getElementById('tbl-mov');
    if (!movBody) { return; }

    var card = movBody.closest('.card');
    if (!card) { return; }

    var wrap = document.getElementById('viz-chart');
    if (!wrap) {
      wrap = document.createElement('div');
      wrap.id = 'viz-chart';
      wrap.className = 'card chart-card';
      card.parentNode.insertBefore(wrap, card); /* el gráfico se ve sin bajar */
    }

    var days = {};
    Array.prototype.forEach.call(movBody.rows, function (row) {
      if (row.cells.length < 5) { return; }
      var d = row.cells[0].textContent.trim();
      var tipo = row.cells[2].textContent.trim();
      var cant = parseInt((row.cells[3].textContent || '').replace(/[^\d]/g, ''), 10) || 0;
      var parts = d.split('/');
      var key = parts.length === 3 ? parts[2] + '-' + parts[1] + '-' + parts[0] : d;
      if (!days[key]) { days[key] = { label: d.slice(0, 5), in: 0, out: 0 }; }
      if (tipo === 'Entrada') { days[key].in += cant; } else { days[key].out += cant; }
    });

    var keys = Object.keys(days).sort(function (a, b) {
      return a < b ? -1 : (a > b ? 1 : 0);
    }).slice(-8);

    var max = 1;
    keys.forEach(function (k) {
      max = Math.max(max, days[k].in + days[k].out);
    });

    var cols = keys.map(function (k) {
      var d = days[k];
      var hIn = d.in ? Math.max(6, Math.round(d.in / max * 130)) : 0;
      var hOut = d.out ? Math.max(6, Math.round(d.out / max * 130)) : 0;
      return '<div class="chart-col">' +
        '<span class="chart-total">' + (d.in + d.out) + '</span>' +
        '<div class="chart-stack">' +
          (d.in ? '<div class="chart-seg in" style="height:' + hIn + 'px" title="Entradas: ' + d.in + '"></div>' : '') +
          (d.out ? '<div class="chart-seg out" style="height:' + hOut + 'px" title="Salidas: ' + d.out + '"></div>' : '') +
        '</div>' +
        '<span class="chart-day">' + esc(d.label) + '</span>' +
      '</div>';
    }).join('');

    wrap.innerHTML =
      '<div class="card-title">' +
        '<h2>Movimientos por día</h2>' +
        '<span class="chart-legend">' +
          '<span class="lg-in">Entradas</span>' +
          '<span class="lg-out">Salidas</span>' +
        '</span>' +
      '</div>' +
      '<div class="chart-bars">' + (cols || '<span class="muted">Sin movimientos para graficar.</span>') + '</div>';
  }

  /* ---------- orquestación ---------- */

  var pending = null;

  function schedule() {
    if (pending) { clearTimeout(pending); }
    pending = setTimeout(function () {
      pending = null;
      try { buildChart(); } catch (e) { /* presentación: nunca romper la app */ }
      try { addKpiIcons(); } catch (e) { /* noop */ }
      try { addAvatars(); } catch (e) { /* noop */ }
      try { addStockBars(); } catch (e) { /* noop */ }
    }, 60);
  }

  function observe() {
    var ids = ['tbl-mov', 'tbl-kardex', 'tbl-inv', 'tbl-stock', 'tbl-niv', 'tbl-ped', 'kpis'];
    var mo = new MutationObserver(schedule);
    ids.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) { mo.observe(el, { childList: true, subtree: true, characterData: true }); }
    });
  }

  function run() {
    schedule();
    observe();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(run, 180); });
    setTimeout(run, 600);
  } else {
    setTimeout(run, 180);
    setTimeout(run, 600);
  }
})();
