// Valida el banco de preguntas (corre con tests/correr.sh, después de cargar juego/pruebas.js)
const errs = [];
const TEMAS = ['onganía','krieger','seguridad','bastones','sindical','cordobazo','guerrilla','levingston','lanusse','cámpora','perón','isabel'];
const vistos = new Set();
function chk(p, where) {
  for (const k of ['q','ok','chiste','burla','expl','tema']) if (typeof p[k] !== 'string' || !p[k].trim()) errs.push(`${where}: falta ${k}`);
  if (!Array.isArray(p.mal) || p.mal.length !== 2 || p.mal.some(m => typeof m !== 'string' || !m.trim())) errs.push(`${where}: mal debe tener 2 textos`);
  else if (new Set([p.ok, ...p.mal, p.chiste]).size !== 4) errs.push(`${where}: opciones repetidas`);
  if (p.tema && !TEMAS.includes(p.tema)) errs.push(`${where}: tema desconocido ${p.tema}`);
  if (vistos.has(p.q)) errs.push(`${where}: pregunta repetida "${p.q}"`); vistos.add(p.q);
  if (JSON.stringify(p).includes('24 meses')) errs.push(`${where}: dice 24 meses (el libro dice 20)`);
}
if (!Array.isArray(PRUEBAS) || PRUEBAS.length !== 12) errs.push('Debe haber 12 pruebas');
(PRUEBAS || []).forEach((t, i) => {
  if (t.n !== i + 1) errs.push(`Prueba ${i + 1}: n=${t.n}`);
  if (!t.preguntas || t.preguntas.length !== 10) errs.push(`Prueba ${t.n}: ${t.preguntas && t.preguntas.length} preguntas (deben ser 10)`);
  (t.preguntas || []).forEach((p, j) => chk(p, `P${t.n}.${j + 1}`));
  const temas = new Set((t.preguntas || []).map(p => p.tema));
  if (temas.size < 6) errs.push(`Prueba ${t.n}: solo ${temas.size} temas`);
});
if (!Array.isArray(BANCO_FINAL) || BANCO_FINAL.length !== 28) errs.push(`BANCO_FINAL: ${BANCO_FINAL && BANCO_FINAL.length} (deben ser 28)`);
(BANCO_FINAL || []).forEach((p, j) => chk(p, `F${j + 1}`));
// Anti-trampa: elegir siempre la opción más larga no debe alcanzar para aprobar.
const masLarga = p => p.ok.length > Math.max(p.mal[0].length, p.mal[1].length);
const grupos = [...(PRUEBAS || []).map(t => ['Prueba ' + t.n, t.preguntas || []]), ['Banco final', BANCO_FINAL || []]];
grupos.forEach(([nom, ps]) => {
  const k = ps.filter(masLarga).length;
  if (k > Math.floor(ps.length * 0.4)) errs.push(`${nom}: la correcta es la más larga en ${k}/${ps.length} (máximo 40%)`);
});
if (errs.length) throw new Error('\n' + errs.join('\n'));
print(`OK ${vistos.size} preguntas`);
