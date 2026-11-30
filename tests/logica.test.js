// Tests de la lógica pura (corre con tests/correr.sh)
function eq(a, b, msg) { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(msg + ': esperaba ' + JSON.stringify(b) + ' y fue ' + JSON.stringify(a)); }
function ok(c, msg) { if (!c) throw new Error(msg); }
const L = Logica;
const items = n => Array.from({ length: n }, () => ({ correcta: 0 }));
const resp = (n, bien) => Array.from({ length: n }, (_, i) => (i < bien ? 0 : 1));

// corregir + nota
let r = L.corregir(items(10), resp(10, 9)); eq([r.aciertos, r.total, r.nota, r.aprobado], [9, 10, 9, true], '9/10');
r = L.corregir(items(10), resp(10, 8)); eq([r.nota, r.aprobado], [8, false], '8/10 desaprueba');
r = L.corregir(items(14), resp(14, 12)); ok(r.aprobado, '12/14 aprueba'); eq(L.fmtNota(r.nota), '8,6', '12/14 nota');
r = L.corregir(items(14), resp(14, 11)); ok(!r.aprobado, '11/14 desaprueba'); eq(L.fmtNota(r.nota), '7,9', '11/14 nota');
eq(L.fmtNota(10), '10', 'fmt 10'); eq(L.fmtNota(0), '0', 'fmt 0');
r = L.corregir(items(3), [0, null, 3]);
eq(r.aciertos, 1, 'null y 3 son error'); eq(r.errores.map(e => [e.i, e.marcada, e.chiste]), [[1, null, false], [2, 3, true]], 'errores');

// mezclar
const P = PRUEBAS[0].preguntas[0]; const vistas = new Set();
for (let k = 0; k < 1000; k++) {
  const m = L.mezclar(P);
  eq(m.ops.length, 4, '4 opciones'); eq(m.ops[3], P.chiste, 'la 4 es el chiste');
  eq(m.ops[m.correcta], P.ok, 'correcta apunta a ok'); ok(m.correcta >= 0 && m.correcta <= 2, 'correcta en 0..2');
  eq([...m.ops.slice(0, 3)].sort(), [P.ok, ...P.mal].sort(), 'ops 1-3 = ok + mal'); vistas.add(m.correcta);
}
eq(vistas.size, 3, 'la correcta pasa por las 3 posiciones');

// elegirPracticas
let e = L.elegirPracticas([], 3); eq(e.length, 3, '3 prácticas'); eq(new Set(e).size, 3, 'sin repetir');
ok(e.every(n => n >= 1 && n <= 12), 'n válidos');
e = L.elegirPracticas([1,2,3,4,5,6,7,8,9,10,11,12], 3); eq([...e].sort((a, b) => a - b), [1, 2, 3], 'las más viejas primero');
e = L.elegirPracticas([1,2,3,4,5,6,7,8,9,10,11], 3); ok(e.includes(12), 'la nunca usada primero');
e = L.elegirPracticas([5,5,5,1,2,3,4,6,7,8,9,10,11,12,5], 4); ok(!e.includes(5), 'usa el último uso de cada una'); eq(new Set(e).size, 4, 'sin repetir con historial repetido');

e = L.elegirPracticas({ roto: true }, 3); eq(e.length, 3, 'historial corrupto no rompe');

// armarFinal
const f = L.armarFinal(); eq(f.length, 14, 'final 14'); eq(new Set(f).size, 14, 'final sin repetir'); ok(f.every(p => BANCO_FINAL.includes(p)), 'final del banco');

// esc
eq(L.esc('<b>"&'), '&lt;b&gt;&quot;&amp;', 'esc'); eq(L.esc(null), '', 'esc null');
// otro tema: las funciones aceptan su lista de pruebas y su banco
e = L.elegirPracticas([], 3, Math.random, PRUEBAS_DEB); eq(new Set(e).size, 3, 'deb: 3 sin repetir'); ok(e.every(n => n >= 1 && n <= 6), 'deb: n válidos');
e = L.elegirPracticas([1,2,3,4,5], 1, Math.random, PRUEBAS_DEB); eq(e, [6], 'deb: la nunca usada primero');
const fd = L.armarFinal(Math.random, BANCO_FINAL_DEB); eq(fd.length, 14, 'deb final 14'); ok(fd.every(p => BANCO_FINAL_DEB.includes(p)), 'deb final del banco');
print('OK logica');
