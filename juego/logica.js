/* =====================================================================
   Lógica pura del juego (sin DOM): notas, mezcla de opciones y rotación.
   Por defecto usa los globals PRUEBAS y BANCO_FINAL de pruebas.js; se le
   puede pasar la lista de pruebas / el banco de otro tema.
   ===================================================================== */
const Logica = (function () {
  'use strict';
  const APROBADO = 8;          // se aprueba con nota MAYOR a 8
  const PREG_FINAL = 14;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function barajar(arr, rnd) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  // Opciones 1-3 = correcta + 2 incorrectas mezcladas; la 4 siempre es el chiste.
  function mezclar(p, rnd = Math.random) {
    const tres = barajar([p.ok, p.mal[0], p.mal[1]], rnd);
    return { q: p.q, ops: [...tres, p.chiste], correcta: tres.indexOf(p.ok), p };
  }

  // respuestas: índice 0..3 marcado, o null si quedó sin responder.
  function corregir(items, respuestas) {
    const errores = [];
    let aciertos = 0;
    items.forEach((it, i) => {
      const m = respuestas[i] == null ? null : respuestas[i];
      if (m === it.correcta) aciertos++;
      else errores.push({ i, marcada: m, chiste: m === 3 });
    });
    const total = items.length;
    const nota = total ? aciertos / total * 10 : 0;
    // se compara con la nota redondeada a 1 decimal, que es la que ve el alumno
    return { aciertos, total, nota, aprobado: Math.round(nota * 10) / 10 > APROBADO, errores };
  }

  const fmtNota = n => { const r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1).replace('.', ','); };

  // Primero las nunca usadas, después las usadas hace más tiempo. Desempate al azar.
  function elegirPracticas(historial, cant, rnd = Math.random, pruebas = PRUEBAS) {
    const ultimo = {};
    (Array.isArray(historial) ? historial : []).forEach((n, i) => { ultimo[n] = i; });
    const ids = barajar(pruebas.map(p => p.n), rnd);
    ids.sort((a, b) => (ultimo[a] ?? -1) - (ultimo[b] ?? -1));
    return ids.slice(0, cant);
  }

  const armarFinal = (rnd = Math.random, banco = BANCO_FINAL) => barajar(banco, rnd).slice(0, PREG_FINAL);

  return { APROBADO, PREG_FINAL, esc, mezclar, corregir, fmtNota, elegirPracticas, armarFinal };
})();
if (typeof module !== 'undefined') module.exports = Logica;
