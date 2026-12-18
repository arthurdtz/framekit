/*
 * curvas.js · biblioteca de curvas de movimento do estúdio
 * Data: 2026-12-06 · fonte: Editor de Curvas do dono (presets "Da casa") · método: .agents/skills/framekit/references/curvas.md
 *
 * Uso em HTML / HyperFrames / GSAP (copie o arquivo para a pasta do projeto):
 *   <script src="curvas.js"></script>
 *   gsap.to(el, { x: 600, duration: 0.9, ease: CURVAS.pico });
 *   gsap.to(cam, { z: -300, duration: 2.4, ease: CURVAS.picoSuave });
 *   gsap.to(el, { y: 0, duration: 0.8, ease: CURVAS.freio });          // entrada que chega e freia
 *   gsap.to(el, { x: 1400, duration: 0.6, ease: CURVAS.arranque });    // saída arremessada
 *   gsap.to(el, { x: 900, duration: 6, ease: CURVAS.multi.avancaRespira }); // várias chaves, sem parar
 * Uso em Remotion: interpolate(frame, [a, b], [v0, v1], { easing: CURVAS.pico })
 * Uso em CSS: transition: transform .9s CURVAS.css.pico  (veja CURVAS.css)
 * After Effects: CURVAS.ae.pico dá a influência de saída/entrada das chaves (velocidade 0).
 *
 * Toda função recebe p de 0 a 1 (tempo) e devolve a fração do caminho (0 a 1).
 */
(function (g) {
  'use strict';

  // cubic-bezier igual ao CSS: resolve x(s) = p por bisseção + Newton e devolve y(s)
  function bezier(x1, y1, x2, y2) {
    const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    const X = s => ((ax * s + bx) * s + cx) * s;
    const dX = s => (3 * ax * s + 2 * bx) * s + cx;
    const Y = s => ((ay * s + by) * s + cy) * s;
    const f = p => {
      if (p <= 0) return 0;
      if (p >= 1) return 1;
      let lo = 0, hi = 1, s = p;
      for (let i = 0; i < 8; i++) {           // Newton
        const e = X(s) - p, d = dX(s);
        if (Math.abs(e) < 1e-7) return Y(s);
        if (Math.abs(d) < 1e-6) break;
        s -= e / d;
        if (s < 0 || s > 1) break;
      }
      for (let i = 0; i < 40; i++) {          // bisseção (seguro)
        s = (lo + hi) / 2;
        if (X(s) < p) lo = s; else hi = s;
      }
      return Y((lo + hi) / 2);
    };
    f.pontos = [x1, y1, x2, y2];
    return f;
  }

  /*
   * Curva por chaves no modelo do After Effects (o mesmo do Editor de Curvas).
   * D = duração de referência; K = [{t, v, is, ii, os, oi, hold}]
   *   t: tempo da chave (mesma unidade de D) · v: valor em % (0 a 100)
   *   is/os: velocidade de entrada/saída em %/unidade de tempo · ii/oi: influência (0 a 1)
   * Devolve f(p) com p de 0 a 1 e saída em fração (v/100).
   */
  function chaves(D, K) {
    const seg = i => {
      const a = K[i], b = K[i + 1], w = b.t - a.t;
      return [[a.t, a.v], [a.t + a.oi * w, a.v + a.os * a.oi * w],
              [b.t - b.ii * w, b.v - b.is * b.ii * w], [b.t, b.v]];
    };
    const bz = (P, s) => {
      const u = 1 - s, a = u * u * u, b = 3 * u * u * s, c = 3 * u * s * s, d = s * s * s;
      return [a * P[0][0] + b * P[1][0] + c * P[2][0] + d * P[3][0],
              a * P[0][1] + b * P[1][1] + c * P[2][1] + d * P[3][1]];
    };
    const f = p => {
      const t = Math.min(1, Math.max(0, p)) * D, n = K.length;
      if (t <= K[0].t) return K[0].v / 100;
      if (t >= K[n - 1].t) return K[n - 1].v / 100;
      for (let i = 0; i < n - 1; i++) {
        if (t <= K[i + 1].t) {
          if (K[i].hold) return K[i].v / 100;
          const P = seg(i);
          let lo = 0, hi = 1;
          for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; if (bz(P, m)[0] < t) lo = m; else hi = m; }
          return bz(P, (lo + hi) / 2)[1] / 100;
        }
      }
      return K[n - 1].v / 100;
    };
    f.D = D; f.K = K;
    return f;
  }
  const k = (t, v, is, ii, os, oi) => ({ t, v, is, ii, os, oi });
  function picos(n, d) {
    const K = [];
    for (let i = 0; i <= n; i++) K.push(k(i * d / n, i * 100 / n, 0, i > 0 ? 0.85 : 0, 0, i < n ? 0.825 : 0));
    return chaves(d, K);
  }

  const P = {
    // "Da casa": as curvas do dono. Pico é a padrão de qualquer deslocamento.
    pico:      [0.825, 0, 0.15, 1],   // S forte: pico 6,2x a média no meio. Padrão de deslocamento.
    picoSuave: [0.695, 0, 0.29, 1],   // S macio: pico 3,4x. Câmera, zoom, objeto grande, viagem longa.
    arranque:  [1, 0, 0.75, 1],       // arranque tardio: pico 4x a 85% do tempo. Saídas e "jogar fora".
    freio:     [0.35, 0, 0, 1],       // freio longo: pico 4,1x a 20%. Entradas que chegam e assentam.
    geo:       [0.37, 0, 0.33, 0.98], // Geo All Day: pico 2,2x a 34%, sem tranco. Deriva, fundo, UI.
    // Clássicas (referência; usar só quando a cena pedir)
    easy:      [1 / 3, 0, 2 / 3, 1],  // Easy Ease padrão do AE (influência 33%): mole, sem caráter
    suave:     [0.4, 0, 0.2, 1],
    entra:     [0.42, 0, 1, 1],       // ease-in
    sai:       [0, 0, 0.58, 1],       // ease-out
    estalo:    [0.16, 1, 0.3, 1],     // começa já rápido; parte do 1º quadro
    passaVolta:[0.34, 1.56, 0.64, 1]  // passa do alvo e volta (overshoot ~10%): só em elemento pequeno
  };

  const C = {};
  const css = {}, gsapStr = {}, ae = {};
  for (const n in P) {
    const [x1, y1, x2, y2] = P[n];
    C[n] = bezier(x1, y1, x2, y2);
    css[n] = `cubic-bezier(${x1}, ${y1}, ${x2}, ${y2})`;
    gsapStr[n] = `M0,0 C${x1},${y1} ${x2},${y2} 1,1`;          // CustomEase.create(n, gsapStr[n])
    ae[n] = { saida_influencia: Math.round(x1 * 1000) / 10, entrada_influencia: Math.round((1 - x2) * 1000) / 10 };
  }
  C.linear = p => p;
  C.bezier = bezier;
  C.chaves = chaves;
  C.css = css;
  C.gsap = gsapStr;
  C.ae = ae;
  C.pontos = P;

  // Várias chaves: movimento longo que não para no meio (ou para de propósito)
  C.multi = {
    // anda até 55%, segue a 12,5 %/s pela chave do meio (sem parar) e assenta. D 6
    avancaRespira: chaves(6, [k(0, 0, 0, 0, 0, 0.4), k(3, 55, 12.5, 0.4, 12.5, 0.4), k(6, 100, 0, 0.6, 0, 0)]),
    // dois / três passos com parada real em cada chave (influência 85/82,5)
    doisPicos: picos(2, 7),
    tresPicos: picos(3, 10),
    // vai a 50%, segura 1 s parado, termina
    seguraNoMeio: chaves(6, [k(0, 0, 0, 0, 0, 0.825), k(2.5, 50, 0, 0.85, 0, 0.4), k(3.5, 50, 0, 0.4, 0, 0.825), k(6, 100, 0, 0.85, 0, 0)]),
    // freia até 80% e deriva devagar até o fim (câmera que chega e continua viva)
    freiaDeriva: chaves(5, [k(0, 0, 0, 0, 0, 0.7), k(2.2, 80, 8, 0.5, 8, 0.5), k(5, 100, 0, 0.45, 0, 0)])
  };

  // Maior salto de um quadro (px) de um deslocamento: use para escolher duração e curva.
  C.saltoMaximo = (curva, distanciaPx, duracaoS, fps = 30) => {
    const n = Math.max(1, Math.round(duracaoS * fps));
    let m = 0;
    for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(curva((i + 1) / n) - curva(i / n)));
    return m * Math.abs(distanciaPx);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = C;
  g.CURVAS = C;
})(typeof window !== 'undefined' ? window : globalThis);
