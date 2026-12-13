/* Apartado Eventos de Floriana: pinta los tipos de evento y los próximos eventos desde datos.js (no hace falta tocarlo) */
(() => {
  const R = window.RESTAURANTE || {}; const E = R.eventos || {};
  const L = () => document.documentElement.lang || R.idiomaPorDefecto || 'es';
  const T = (v) => (v && typeof v === 'object' ? (v[L()] ?? v[R.idiomaPorDefecto] ?? Object.values(v)[0] ?? '') : v || '');
  const TXT = { es: { proximos: 'Próximos eventos', volver: '← Volver a la carta', ninguno: 'Pronto anunciaremos nuevas fechas.' }, en: { proximos: 'Upcoming events', volver: '← Back to the menu', ninguno: 'New dates coming soon.' } };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  function pintar() {
    const t = TXT[L()] || TXT.es;
    document.querySelectorAll('[data-ui="proximos"]').forEach((n) => { n.textContent = t.proximos; });
    document.querySelectorAll('[data-ui="volver"]').forEach((n) => { n.textContent = t.volver; });
    const tipos = document.getElementById('tipos');
    if (tipos) { tipos.replaceChildren(); (E.tipos || []).forEach((x) => { const c = el('article', 'tipo'); c.append(el('svg'), el('h3', null, T(x.nombre)), el('p', null, T(x.texto))); c.firstChild.remove(); tipos.appendChild(c); }); }
    const ul = document.getElementById('lista-proximos');
    if (ul) {
      ul.replaceChildren();
      const lista = E.proximos || [];
      if (!lista.length) ul.appendChild(el('li', 'prox-vacio', t.ninguno));
      lista.forEach((x) => { const li = el('li', 'prox'); const d = el('div', 'prox-fecha', T(x.fecha)); const b = el('div'); b.append(el('h3', null, T(x.nombre)), el('p', null, T(x.texto))); li.append(d, b); ul.appendChild(li); });
    }
  }
  window.addEventListener('DOMContentLoaded', () => setTimeout(pintar, 0));
  document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('.idioma')) setTimeout(pintar, 0); });
})();
