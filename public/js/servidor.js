/* InventSoft - conexión con el servidor Node.js (login real con JWT).
   Si el sitio se abre sin el servidor, sigue funcionando el modo demostración. */
(function () {
  var conServidor = null;
  function servidorActivo() {
    if (conServidor !== null) return Promise.resolve(conServidor);
    if (location.protocol === 'file:') return Promise.resolve(conServidor = false);
    return fetch('/api/estado').then(function (r) { return conServidor = r.ok; }).catch(function () { return conServidor = false; });
  }
  function token() { return sessionStorage.getItem('inventsoft-token'); }
  function usuarioActual() { try { return JSON.parse(sessionStorage.getItem('inventsoft-usuario')); } catch (e) { return null; } }
  // Llamada a la API con el JWT en la cabecera (GET, POST, PUT, DELETE)
  function llamar(metodo, ruta, datos) {
    var op = { method: metodo, headers: { 'Content-Type': 'application/json' } };
    if (token()) op.headers.Authorization = 'Bearer ' + token();
    if (datos !== undefined) op.body = JSON.stringify(datos);
    return fetch(ruta, op).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        if (r.status === 401 && token()) { sessionStorage.clear(); location.href = 'login.html'; }
        if (!r.ok) throw new Error(j.error || 'Error del servidor');
        return j;
      });
    });
  }
  window.InventSoftAPI = { activo: servidorActivo, token: token, usuario: usuarioActual, llamar: llamar };

  function api(ruta, datos) {
    return fetch(ruta, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || 'Error'); return j; }); });
  }
  function msg(id, texto) { var el = document.getElementById(id); if (el) el.textContent = texto; else alert(texto); }

  var publicas = ['', 'index.html', 'login.html', 'recuperar.html', 'restablecer.html', 'mapa-navegacion.html'];
  var pagina = location.pathname.split('/').pop();
  servidorActivo().then(function (ok) {
    if (ok && publicas.indexOf(pagina) === -1 && !sessionStorage.getItem('inventsoft-token')) location.href = 'login.html';
    if (ok && pagina === 'login.html') {
      // Con el servidor real no se muestran ni se precargan las credenciales de demostración
      var demo = document.querySelector('.demo'); if (demo) demo.style.display = 'none';
      ['correo', 'clave'].forEach(function (id) { var el = document.getElementById(id); if (el) el.value = ''; });
    }
  });

  document.addEventListener('submit', function (e) {
    var f = e.target; if (['login-form', 'rec-form', 'reset-form'].indexOf(f.id) === -1) return;
    if (conServidor === false) return; // modo demo: lo maneja app.js
    e.preventDefault(); e.stopImmediatePropagation();
    servidorActivo().then(function (ok) {
      if (!ok) return msg('login-error', 'No hay conexión con el servidor.');
      if (f.id === 'login-form') {
        api('/api/login', { correo: document.getElementById('correo').value.trim(), password: document.getElementById('clave').value })
          .then(function (r) { sessionStorage.setItem('inventsoft-token', r.token); sessionStorage.setItem('inventsoft-usuario', JSON.stringify(r.usuario)); location.href = 'dashboard.html'; })
          .catch(function (err) { msg('login-error', err.message); });
      } else if (f.id === 'rec-form') {
        api('/api/recuperar', { correo: document.getElementById('rec-correo').value.trim() })
          .then(function (r) { alert(r.message || r.mensaje); f.reset(); }).catch(function (err) { alert(err.message); });
      } else {
        var q = new URLSearchParams(location.search), p1 = document.getElementById('nueva').value, p2 = document.getElementById('confirmar').value;
        if (p1 !== p2) return msg('reset-msg', 'Las contraseñas no coinciden.');
        api('/api/restablecer', { id: q.get('id'), token: q.get('token'), password: p1 })
          .then(function () { msg('reset-msg', 'Contraseña actualizada. Ya puedes iniciar sesión.'); setTimeout(function () { location.href = 'login.html'; }, 1500); })
          .catch(function (err) { msg('reset-msg', err.message); });
      }
    });
  }, true);
  document.addEventListener('click', function (e) { var a = e.target.closest('a[href="login.html"]'); if (a) sessionStorage.clear(); });
  window.InventSoftSalir = function () { sessionStorage.clear(); location.href = 'login.html'; };
})();
