/* FLORIANA · temática de Navidad.
   Fondo negro con lucecitas nítidas de distintos tamaños que se encienden y se apagan al azar,
   como el centelleo de la torre Eiffel por la noche. Muchas en el menú y unas pocas en los
   demás apartados oscuros, para que toda la página comparta el mismo cielo de luces.
   Se activa con  tema: 'navidad'  en datos.js. Para quitarla basta con cambiar esa línea. */
(function () {
  const R = window.RESTAURANTE || {};
  if (R.tema !== 'navidad') return;
  document.documentElement.classList.add('navidad');
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const azar = (a, z) => a + Math.random() * (z - a);
  const tonos = ['255,250,235', '255,244,214', '255,232,180', '250,214,140'];

  // densidad: 1 = cielo completo (menú); valores bajos = unas pocas luces sueltas
  function luces(sec, densidad, clase) {
    if (!sec) return;
    sec.classList.add(clase);
    const cv = document.createElement('canvas');
    cv.className = 'luces-navidad';
    cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, lista = [], visible = true, pedido = 0, espera;

    const destello = (l, t) => { l.inicio = t + azar(0.2, 4); l.dura = azar(0.18, 0.7); };

    function crear() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = sec.clientWidth; H = sec.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(1400, (W * H) / 900) * densidad);
      const t = performance.now() / 1000;
      lista = [];
      for (let i = 0; i < n; i++) {
        const g = Math.random();
        const l = {
          x: Math.random() * W, y: Math.random() * H,
          r: g < 0.65 ? azar(0.7, 1.2) : g < 0.93 ? azar(1.2, 1.9) : azar(1.9, 2.7),
          tono: tonos[Math.floor(Math.random() * tonos.length)],
          fondo: Math.random() < 0.55 ? azar(0.12, 0.4) : 0,
        };
        destello(l, t - azar(0, 4));
        lista.push(l);
      }
    }

    function brillo(l, t) {
      const p = (t - l.inicio) / l.dura;
      if (p < 0) return l.fondo;
      if (p > 1) { destello(l, t); return l.fondo; }
      const e = p < 0.15 ? p / 0.15 : Math.pow(1 - (p - 0.15) / 0.85, 2);
      return Math.max(l.fondo, e);
    }

    function pintar(ms) {
      const t = ms / 1000;
      ctx.clearRect(0, 0, W, H);
      for (const l of lista) {
        const a = quieto ? Math.max(l.fondo, 0.35) : brillo(l, t);
        if (a < 0.02) continue;
        ctx.fillStyle = 'rgba(' + l.tono + ',' + a + ')';
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.2832); ctx.fill();
        if (a > 0.5) {
          ctx.fillStyle = 'rgba(' + l.tono + ',' + (a - 0.5) * 0.35 + ')';
          ctx.beginPath(); ctx.arc(l.x, l.y, l.r * 2.6, 0, 6.2832); ctx.fill();
        }
      }
      if (!quieto && visible) pedido = requestAnimationFrame(pintar);
    }

    const arrancar = () => { cancelAnimationFrame(pedido); pedido = requestAnimationFrame(pintar); };
    crear(); arrancar();
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { crear(); arrancar(); }, 150); }).observe(sec);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(sec);
  }

  /* Papá Noel en su trineo hace un viaje por el menú: entra por la izquierda, da una vuelta
     alrededor de cada paso, del primero al último, y al terminar se pierde por la derecha
     entre las luces. Sale cuando el primer paso está a la vista y repite cada cierto tiempo. */
  function viajeros(sec) {
    if (!sec || quieto) return;
    const cv = document.createElement('canvas');
    cv.className = 'cielo-viajeros';
    cv.setAttribute('aria-hidden', 'true');
    sec.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, visible = false, pedido = 0, actual = null, chispas = [], antes = 0;
    let siguiente = performance.now() / 1000 + 2.5;   // el primero, a los pocos segundos de ver el menú

    function medir() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = sec.clientWidth; H = sec.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function primerPasoALaVista() {
      const p = sec.querySelector('.mg-paso');
      if (!p) return false;
      const r = p.getBoundingClientRect();
      return r.top > 60 && (r.bottom < window.innerHeight - 40 || r.top < window.innerHeight * 0.35);
    }

    // en el móvil los pasos van en una columna: Papá Noel baja haciendo eses suaves, pasando por el
    // hueco libre al lado de cada paso (a la derecha si el texto va a la izquierda, y al revés)
    function rutaMovil(P) {
      const g = [[-70, P[0].T - 70], [W * 0.35, P[0].T - 40]];
      let lado = 1;
      P.forEach((p) => {
        if (p.cx < W * 0.45) lado = 1; else if (p.cx > W * 0.55) lado = -1; else lado = -lado;
        const x = lado > 0 ? W - 20 : 20;
        g.push([x, p.T + p.h * 0.2], [x - lado * 6, p.cy], [x, p.B - p.h * 0.15]);
      });
      return g;
    }

    // ruta dibujada por el cliente, pasada a limpio: rodea el I entero, sube por el II, da la vuelta
    // al III, gira alrededor del IV, del V y del VI y sale por la derecha. Los puntos se calculan
    // a partir de dónde está cada paso, así se adapta a cualquier pantalla, y se unen con una curva
    // suave (Catmull-Rom centrípeta: sin picos ni bucles raros).
    function ruta() {
      const rs = sec.getBoundingClientRect();
      const P = [...sec.querySelectorAll('.mg-paso')].map((el) => {
        const r = el.getBoundingClientRect();
        const L = r.left - rs.left, T = r.top - rs.top;
        return { L, T, R: L + r.width, B: T + r.height, cx: L + r.width / 2, cy: T + r.height / 2, w: r.width, h: r.height };
      });
      if (P.length < 6) return null;
      const [I, II, III, IV, V, VI] = P, m = Math.min(60, W * 0.05);
      const g = W < 700 ? rutaMovil(P) : [
        [-80, I.B + 110], [W * 0.05, I.B + 45],                                   // entra por la izquierda, por debajo del I
        [I.cx, I.B + 30], [I.R + m, I.cy + I.h * 0.15], [I.R + m * 0.6, I.T + I.h * 0.1],
        [I.cx, I.T - m * 0.5], [I.L - m * 0.8, I.cy - I.h * 0.1], [I.L - m * 0.2, I.B - 5],
        [I.cx + I.w * 0.1, I.B + 20],                                              // vuelta completa al I
        [(I.R + II.L) / 2, Math.max(I.B, II.B) + 5],                               // cruza hacia el II
        [II.cx, II.B + 35], [II.R + m * 0.8, II.cy], [II.cx + II.w * 0.2, II.T - m * 0.5],
        [II.L - m * 0.3, II.T + II.h * 0.3], [II.L - m * 0.4, II.B + 20],          // rodea el II y baja por su izquierda
        [III.R + m * 0.6, III.T + III.h * 0.3], [III.R + m * 0.4, III.B - 5],
        [III.cx, III.B + 30], [III.L - m * 0.7, III.cy], [III.cx, III.T - m * 0.5],
        [III.R + m * 0.9, III.cy + III.h * 0.1], [III.R + m * 0.6, III.B + 30],    // vuelta al III
        [IV.R + m * 0.5, IV.T - 20], [IV.cx, IV.T - m * 0.6], [IV.L - m * 0.8, IV.cy],
        [IV.cx, IV.B + 30],                                                        // gira alrededor del IV
        [(IV.R + V.L) / 2, (IV.B + V.T) / 2], [V.L, V.T - m * 0.4], [V.cx, V.T - m * 0.6],
        [V.R + m * 0.7, V.cy], [V.cx, V.B + 35],                                   // gira alrededor del V
        [(VI.R + V.L) / 2, (V.B + VI.T) / 2], [VI.cx, VI.T - m * 0.5], [VI.L - m * 0.8, VI.cy],
        [VI.cx, VI.B + 30], [VI.R + m, VI.B + 10],                                 // gira alrededor del VI
      ];
      const salida0 = g.length;
      if (W < 700) g.push([W * 0.55, VI.B + 60], [W + 90, VI.B + 20]);
      else g.push([W * 0.85, VI.cy + 10], [W + 120, VI.cy - 40]);                       // y se pierde por la derecha
      // Catmull-Rom centrípeta
      const dist = (p, q) => Math.max(1e-3, Math.sqrt(Math.hypot(q[0] - p[0], q[1] - p[1])));
      const cr = (p0, p1, p2, p3, u) => {
        const t1 = dist(p0, p1), t2 = t1 + dist(p1, p2), t3 = t2 + dist(p2, p3), t = t1 + (t2 - t1) * u;
        const lerp = (p, q, ta, tb) => [0, 1].map((i) => ((tb - t) * p[i] + (t - ta) * q[i]) / (tb - ta));
        const A1 = lerp(p0, p1, 0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3);
        const B1 = lerp(A1, A2, 0, t2), B2 = lerp(A2, A3, t1, t3);
        return lerp(B1, B2, t1, t2);
      };
      const pts = [];
      let marcaSalida = 0;
      for (let i = 0; i < g.length - 1; i++) {
        const p0 = i ? g[i - 1] : [2 * g[0][0] - g[1][0], 2 * g[0][1] - g[1][1]];
        const p3 = i + 2 < g.length ? g[i + 2] : [2 * g[i + 1][0] - g[i][0], 2 * g[i + 1][1] - g[i][1]];
        if (i === salida0 - 1) marcaSalida = pts.length;
        for (let k = 0; k < 40; k++) pts.push(cr(p0, g[i], g[i + 1], p3, k / 40));
      }
      pts.push(g[g.length - 1]);
      const L = [0];
      for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      return { pts, L, total: L[L.length - 1], salida: L[marcaSalida] };
    }

    function punto(r, d) {
      let lo = 0, hi = r.L.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.L[m] < d) lo = m; else hi = m; }
      const seg = r.L[hi] - r.L[lo] || 1, u = (d - r.L[lo]) / seg;
      return [r.pts[lo][0] + (r.pts[hi][0] - r.pts[lo][0]) * u, r.pts[lo][1] + (r.pts[hi][1] - r.pts[lo][1]) * u];
    }

    // cada pieza (dos renos y el trineo) se dibuja en su sitio de la curva y mirando hacia donde va
    function pieza(x, y, ang, s, a, dibujo) {
      ctx.save();
      ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
      ctx.globalAlpha = a;
      ctx.fillStyle = ctx.strokeStyle = '#ffe2a0';
      ctx.shadowColor = 'rgba(255, 205, 110, .95)'; ctx.shadowBlur = 14;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      dibujo();
      ctx.restore();
    }

    const W_GALOPE = 8.5;
    function reno(t, i) {
      const f = t * W_GALOPE + i * 1.7;
      const by = Math.sin(f * 2) * 1.6, inc = Math.sin(f) * 0.06;
      ctx.translate(0, by); ctx.rotate(inc);
      ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, 6.2832); ctx.fill();
      ctx.lineWidth = 2.1;
      const pata = (hx, fase, delantera) => {
        const g = Math.sin(f + fase);
        const a1 = Math.PI / 2 + (delantera ? -0.15 - 0.75 * g : 0.15 + 0.7 * g);
        const kx = hx + Math.cos(a1) * 7.5, ky = 3 + Math.sin(a1) * 7.5;
        const dobla = delantera ? 0.25 + 1.1 * Math.max(0, Math.sin(f + fase + 1.2)) : -(0.25 + 1.0 * Math.max(0, Math.sin(f + fase - 1.2)));
        const a2 = a1 + dobla;
        ctx.beginPath(); ctx.moveTo(hx, 3); ctx.lineTo(kx, ky); ctx.lineTo(kx + Math.cos(a2) * 7.5, ky + Math.sin(a2) * 7.5); ctx.stroke();
      };
      pata(9, 0, true); pata(12, 0.5, true); pata(-9, 3.1, false); pata(-12, 3.6, false);
      ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(-15, -2); ctx.quadraticCurveTo(-19, -4 + Math.sin(f * 2) * 2, -21, -7 + Math.sin(f * 2) * 2); ctx.stroke();
      const cab = Math.sin(f + 0.8) * 1.8, hx = 21, hy = -13 + cab;
      ctx.lineWidth = 4.2; ctx.beginPath(); ctx.moveTo(10, -2); ctx.quadraticCurveTo(15, -5, hx - 2, hy + 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx, hy, 6, 3.3, 0.25 + cab * 0.04, 0, 6.2832); ctx.fill();
      ctx.lineWidth = 1.5; ctx.beginPath();
      ctx.moveTo(hx - 3, hy - 2); ctx.quadraticCurveTo(hx - 7, hy - 8, hx - 6, hy - 13); ctx.moveTo(hx - 5.4, hy - 8); ctx.lineTo(hx - 10, hy - 10);
      ctx.moveTo(hx - 1, hy - 3); ctx.quadraticCurveTo(hx, hy - 9, hx + 2, hy - 13); ctx.moveTo(hx + 0.3, hy - 8.5); ctx.lineTo(hx + 4.5, hy - 10.5);
      ctx.stroke();
    }

    function trineoSolo(t) {
      const m = Math.sin(t * 2.2) * 0.04;                 // el trineo se mece un poco
      ctx.rotate(m);
      ctx.beginPath(); ctx.moveTo(-28, -12); ctx.lineTo(20, -12); ctx.quadraticCurveTo(30, -12, 30, -3); ctx.lineTo(30, 2); ctx.lineTo(-20, 2); ctx.quadraticCurveTo(-30, 2, -28, -12); ctx.fill();
      ctx.lineWidth = 2.4; ctx.beginPath();
      ctx.moveTo(-34, 10); ctx.lineTo(26, 10); ctx.quadraticCurveTo(38, 10, 35, 0);
      ctx.moveTo(-18, 2); ctx.lineTo(-18, 10); ctx.moveTo(14, 2); ctx.lineTo(14, 10);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(-22, -18, 8.5, 0, 6.2832); ctx.fill();               // saco
      // Papá Noel gordito: cuerpo y cabeza en una sola forma redonda, como una pera
      const resp = 1 + Math.sin(t * 2.6) * 0.03;                                    // respira y rebota un poco
      ctx.save(); ctx.translate(3, -6); ctx.scale(1 / resp, resp);
      ctx.beginPath(); ctx.moveTo(-15, 0);
      ctx.bezierCurveTo(-23, -14, -13, -36, 2, -36);
      ctx.bezierCurveTo(17, -36, 26, -14, 18, 0);
      ctx.quadraticCurveTo(1.5, 5, -15, 0); ctx.fill();
      // cinturón y carita (en un tono más oscuro para que se lea la silueta)
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(120, 78, 28, .55)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-18, -9); ctx.quadraticCurveTo(1.5, -5, 21, -9); ctx.stroke();
      ctx.fillStyle = 'rgba(110, 70, 25, .7)';
      ctx.beginPath(); ctx.arc(5, -25, 1.5, 0, 6.2832); ctx.fill(); ctx.beginPath(); ctx.arc(11, -25, 1.5, 0, 6.2832); ctx.fill();
      ctx.fillStyle = ctx.strokeStyle = '#ffe2a0'; ctx.shadowBlur = 14;
      // gorro que ondea, con pompón
      const gorro = Math.sin(t * 3) * 1.8;
      ctx.beginPath(); ctx.moveTo(-9, -32); ctx.quadraticCurveTo(3, -39, 14, -32); ctx.quadraticCurveTo(2, -46, -12 + gorro, -47); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(-12 + gorro, -47, 2.8, 0, 6.2832); ctx.fill();
      // bracito regordete con las riendas
      ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(16, -14); ctx.quadraticCurveTo(22, -11, 24, -14); ctx.stroke();
      ctx.restore();
    }

    // dónde está y hacia dónde mira cada pieza, a una distancia d de la curva
    function sitio(r, d) {
      const dd = Math.max(0, Math.min(r.total, d));
      const [x, y] = punto(r, dd), [xa, ya] = punto(r, Math.max(0, dd - 10)), [xb, yb] = punto(r, Math.min(r.total, dd + 10));
      return { x, y, ang: Math.atan2(yb - ya, xb - xa) };
    }
    const enMundo = (p, s, lx, ly) => [p.x + (Math.cos(p.ang) * lx - Math.sin(p.ang) * ly) * s, p.y + (Math.sin(p.ang) * lx + Math.cos(p.ang) * ly) * s];

    function pintar(ms) {
      const t = ms / 1000, dt = Math.min(0.25, t - antes); antes = t;
      ctx.clearRect(0, 0, W, H);
      if (!actual && t >= siguiente && primerPasoALaVista()) {
        const r = ruta();
        if (r) actual = { r, d: 0, vel: W < 700 ? 85 : 150, base: W < 700 ? 0.42 : 0.8, estela: [] };
      }
      if (actual) {
        actual.d += actual.vel * dt;
        const { r, d } = actual;
        if (d - 160 * actual.base >= r.total) { actual = null; siguiente = t + azar(12, 20); }
        else {
          const fin = d > r.salida ? Math.min(1, (d - r.salida) / (r.total - r.salida)) : 0;   // al salir se aleja y se apaga
          const s = actual.base * (1 - 0.6 * fin);
          const a = Math.min(1, d / 200) * (1 - fin);
          const r1 = sitio(r, d), r2 = sitio(r, d - 47 * s), tr = sitio(r, d - 152 * s);
          // línea luminosa que va dejando: se desvanece detrás
          const cola = enMundo(tr, s, -34, 8);
          actual.estela.push({ x: cola[0], y: cola[1], t });
          actual.estela = actual.estela.filter((e) => t - e.t < 1.6);
          ctx.lineCap = 'round';
          for (let i = 1; i < actual.estela.length; i++) {
            const e0 = actual.estela[i - 1], e1 = actual.estela[i], q = 1 - (t - e1.t) / 1.6;
            ctx.strokeStyle = 'rgba(255, 226, 160,' + q * 0.55 * a + ')'; ctx.lineWidth = 0.6 + q * 2.2;
            ctx.beginPath(); ctx.moveTo(e0.x, e0.y); ctx.lineTo(e1.x, e1.y); ctx.stroke();
          }
          // riendas: curvas flexibles entre las piezas
          const mano = enMundo(tr, s, 24, -18), pecho2 = enMundo(r2, s, 12, -3), cola1 = enMundo(r1, s, -12, -3), pecho1 = enMundo(r1, s, 12, -3);
          ctx.strokeStyle = 'rgba(255, 226, 160,' + 0.8 * a + ')'; ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.moveTo(mano[0], mano[1]);
          ctx.quadraticCurveTo((mano[0] + pecho2[0]) / 2, (mano[1] + pecho2[1]) / 2 + 4 * s, pecho2[0], pecho2[1]);
          ctx.moveTo(pecho2[0], pecho2[1]); ctx.quadraticCurveTo((pecho2[0] + cola1[0]) / 2, (pecho2[1] + cola1[1]) / 2 + 3 * s, pecho1[0], pecho1[1]);
          ctx.stroke();
          pieza(tr.x, tr.y, tr.ang, s, a, () => trineoSolo(t));
          pieza(r2.x, r2.y, r2.ang, s, a, () => reno(t, 0));
          pieza(r1.x, r1.y, r1.ang, s, a, () => reno(t, 1));
          for (let k = 0; k < 2; k++) chispas.push({ x: cola[0] + azar(-4, 4), y: cola[1] + azar(-4, 4), t0: t, vida: azar(0.8, 1.6), r: azar(0.6, 1.6), a });
        }
      }
      chispas = chispas.filter((c) => t - c.t0 < c.vida);
      for (const c of chispas) {
        const q = 1 - (t - c.t0) / c.vida;
        ctx.fillStyle = 'rgba(255,232,170,' + q * c.a + ')';
        ctx.beginPath(); ctx.arc(c.x, c.y + (1 - q) * 6, c.r * q + 0.3, 0, 6.2832); ctx.fill();
      }
      if (visible) pedido = requestAnimationFrame(pintar);
    }

    medir();
    let espera;
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(medir, 150); }).observe(sec);
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(pedido);
      if (visible) { antes = performance.now() / 1000; if (!actual) siguiente = Math.max(siguiente, antes + 2); pedido = requestAnimationFrame(pintar); }
    }, { threshold: [0, 0.15, 0.3] }).observe(sec);
  }

  /* Adornos del menú: guirnaldas de bombillas arriba, bolas de Navidad colgando a los lados,
     destellos dorados y una nevada muy ligera. Van por detrás del texto. */
  function adornos(sec, colgantes = true) {
    if (!sec) return;
    const cv = document.createElement('canvas');
    cv.className = 'adornos-navidad';
    cv.setAttribute('aria-hidden', 'true');
    sec.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, visible = true, pedido = 0, espera;
    let bombillas = [], bolas = [], destellos = [], copos = [];
    const colores = [['#fff3d1', '#e8c27a', '#8a5a22'], ['#f6e7c8', '#cbb08a', '#6e5236'], ['#ffe6a6', '#c9953e', '#5c3a12']];

    function crear() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = sec.clientWidth; H = sec.clientHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const movil = W < 700;
      // guirnaldas: tramos colgando de punta a punta, con bombillas
      bombillas = [];
      const tramos = !colgantes ? 0 : movil ? 2 : 4, cuelga = movil ? 34 : 52;
      for (let k = 0; k < tramos; k++) {
        const x0 = (k / tramos) * W, x1 = ((k + 1) / tramos) * W, n = Math.round((x1 - x0) / (movil ? 20 : 24));
        for (let i = 0; i <= n; i++) {
          const p = i / n, x = x0 + (x1 - x0) * p, y = 6 + Math.sin(p * Math.PI) * cuelga;
          bombillas.push({ x, y, fase: azar(0, 6.28), vel: azar(1.2, 2.6), oro: i % 2 === 0, tramo: k, p });
        }
      }
      bombillas.tramos = tramos; bombillas.cuelga = cuelga;
      // bolas colgando de hilos a los lados (no tapan el título)
      const xs = movil ? [0.07, 0.17, 0.83, 0.93] : [0.045, 0.11, 0.18, 0.82, 0.89, 0.955];
      bolas = (colgantes ? xs : []).map((fx, i) => ({
        x: fx * W, hilo: azar(movil ? 50 : 80, movil ? 130 : 230), r: azar(movil ? 9 : 13, movil ? 13 : 21),
        fase: azar(0, 6.28), col: colores[i % colores.length], estria: Math.random() < 0.5,
      }));
      // destellos dorados de cuatro puntas a los lados, a lo largo del menú
      destellos = [];
      const nd = movil ? 6 : 12;
      for (let i = 0; i < nd; i++) {
        const lado = i % 2 ? azar(0.02, 0.16) : azar(0.84, 0.98);
        destellos.push({ x: lado * W, y: azar(0.18, 0.95) * H, r: azar(5, 11), fase: azar(0, 6.28), vel: azar(0.5, 1.1) });
      }
      // nevada ligera
      copos = [];
      const nc = Math.round(Math.min(90, (W * H) / 16000));
      for (let i = 0; i < nc; i++) copos.push({ x: Math.random() * W, y: Math.random() * H, r: azar(0.8, 2), v: azar(10, 26), osc: azar(0, 6.28), a: azar(0.25, 0.6) });
    }

    // estrellas doradas de línea fina colgando de un hilo: giran despacio y se mecen
    function bola(b, t) {
      const ang = Math.sin(t * 0.8 + b.fase) * 0.05;
      const x = b.x + Math.sin(ang) * b.hilo, y = Math.cos(ang) * b.hilo;
      ctx.strokeStyle = 'rgba(240, 207, 134, .4)'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.moveTo(b.x, 0); ctx.lineTo(x, y - b.r); ctx.stroke();
      const puntas = b.estria ? 5 : 8, giro = t * 0.25 + b.fase, interior = b.estria ? 0.42 : 0.5;
      const brillo = 0.7 + 0.3 * Math.sin(t * 1.3 + b.fase);
      ctx.save();
      ctx.translate(x, y); ctx.rotate(Math.sin(giro) * 0.5);
      ctx.shadowColor = 'rgba(255, 210, 120, .8)'; ctx.shadowBlur = 10;
      ctx.strokeStyle = 'rgba(244, 214, 146,' + brillo + ')'; ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let k = 0; k <= puntas * 2; k++) {
        const rr = k % 2 ? b.r * interior : b.r, an = -Math.PI / 2 + (k * Math.PI) / puntas;
        k ? ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : ctx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      ctx.stroke();
      // segunda estrella interior, más pequeña, y un punto de luz en el centro
      ctx.globalAlpha = 0.55; ctx.beginPath();
      for (let k = 0; k <= puntas * 2; k++) {
        const rr = (k % 2 ? b.r * interior : b.r) * 0.5, an = -Math.PI / 2 + Math.PI / puntas + (k * Math.PI) / puntas;
        k ? ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr) : ctx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
      }
      ctx.stroke();
      ctx.globalAlpha = 1; ctx.fillStyle = 'rgba(255, 246, 220,' + brillo + ')';
      ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 6.2832); ctx.fill();
      ctx.restore();
    }

    function destello(d, t) {
      const k = 0.55 + 0.45 * Math.sin(t * d.vel + d.fase), r = d.r * k;
      ctx.fillStyle = 'rgba(255, 228, 160,' + (0.35 + 0.6 * k) + ')';
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - r); ctx.quadraticCurveTo(d.x, d.y, d.x + r * 0.7, d.y);
      ctx.quadraticCurveTo(d.x, d.y, d.x, d.y + r); ctx.quadraticCurveTo(d.x, d.y, d.x - r * 0.7, d.y);
      ctx.quadraticCurveTo(d.x, d.y, d.x, d.y - r); ctx.fill();
      ctx.beginPath(); ctx.arc(d.x, d.y, 1.2 + k, 0, 6.2832); ctx.fill();
    }

    let antes = performance.now() / 1000;
    function pintar(ms) {
      const t = ms / 1000, dt = Math.min(0.05, t - antes); antes = t;
      ctx.clearRect(0, 0, W, H);
      // cable de las guirnaldas
      ctx.strokeStyle = 'rgba(200, 160, 90, .35)'; ctx.lineWidth = 1;
      for (let k = 0; k < bombillas.tramos; k++) {
        const x0 = (k / bombillas.tramos) * W, x1 = ((k + 1) / bombillas.tramos) * W;
        ctx.beginPath(); ctx.moveTo(x0, 6); ctx.quadraticCurveTo((x0 + x1) / 2, 6 + bombillas.cuelga * 2, x1, 6); ctx.stroke();
      }
      for (const b of bombillas) {
        const a = quieto ? 0.85 : 0.55 + 0.45 * Math.sin(t * b.vel + b.fase);
        ctx.fillStyle = (b.oro ? 'rgba(255, 214, 130,' : 'rgba(255, 248, 228,') + a + ')';
        ctx.beginPath(); ctx.arc(b.x, b.y + 2.5, 2.6, 0, 6.2832); ctx.fill();
        ctx.fillStyle = (b.oro ? 'rgba(255, 214, 130,' : 'rgba(255, 248, 228,') + a * 0.16 + ')';
        ctx.beginPath(); ctx.arc(b.x, b.y + 2.5, 6.5, 0, 6.2832); ctx.fill();
      }
      bolas.forEach((b) => bola(b, quieto ? 0 : t));
      destellos.forEach((d) => destello(d, quieto ? 0 : t));
      ctx.fillStyle = '#fff8ea';
      for (const c of copos) {
        if (!quieto) { c.y += c.v * dt; c.x += Math.sin(t * 0.6 + c.osc) * 0.15; if (c.y > H + 4) { c.y = -4; c.x = Math.random() * W; } }
        ctx.globalAlpha = c.a; ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, 6.2832); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!quieto && visible) pedido = requestAnimationFrame(pintar);
    }

    const arrancar = () => { cancelAnimationFrame(pedido); antes = performance.now() / 1000; pedido = requestAnimationFrame(pintar); };
    crear(); arrancar();
    new ResizeObserver(() => { clearTimeout(espera); espera = setTimeout(() => { crear(); arrancar(); }, 150); }).observe(sec);
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) arrancar(); }).observe(sec);
  }

  // la entrada con el logo y el menú comparten el mismo cielo: guirnaldas y estrellas colgando
  // arriba del todo, y las luces siguen sin corte hasta el menú
  luces(document.getElementById('intro'), 1, 'intro-navidad');
  adornos(document.getElementById('intro'));
  luces(document.getElementById('menus'), 1, 'tema-navidad');
  adornos(document.getElementById('menus'), false);
  viajeros(document.getElementById('menus'));
  luces(document.getElementById('destacados'), 0.16, 'tema-luces');
  luces(document.querySelector('.pie'), 0.3, 'tema-luces');
})();
