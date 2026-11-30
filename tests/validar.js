// Valida los bancos de preguntas de los dos temas (corre con tests/correr.sh,
// después de cargar juego/pruebas.js y juego/pruebas-debilidades.js)
const errs = [];
const SETS = [
  { nom: 'Revolución Argentina', pruebas: PRUEBAS, banco: BANCO_FINAL, cant: 12, banco_n: 28,
    temas: ['onganía','krieger','seguridad','bastones','sindical','cordobazo','guerrilla','levingston','lanusse','cámpora','perón','isabel'] },
  { nom: 'Debilidades', pruebas: PRUEBAS_DEB, banco: BANCO_FINAL_DEB, cant: 6, banco_n: 24,
    temas: ['crisis','libertadora','decreto','economia','resistencia','valle','frondizi','desarrollismo','golpe62','guido','illia','vandor','cultura'] }
];
let total = 0;
SETS.forEach(S => {
  const vistos = new Set();
  function chk(p, where) {
    where = S.nom + ' ' + where;
    for (const k of ['q','ok','chiste','burla','expl','tema']) if (typeof p[k] !== 'string' || !p[k].trim()) errs.push(`${where}: falta ${k}`);
    if (!Array.isArray(p.mal) || p.mal.length !== 2 || p.mal.some(m => typeof m !== 'string' || !m.trim())) errs.push(`${where}: mal debe tener 2 textos`);
    else if (new Set([p.ok, ...p.mal, p.chiste]).size !== 4) errs.push(`${where}: opciones repetidas`);
    if (p.tema && !S.temas.includes(p.tema)) errs.push(`${where}: tema desconocido ${p.tema}`);
    if (vistos.has(p.q)) errs.push(`${where}: pregunta repetida "${p.q}"`); vistos.add(p.q);
    if (JSON.stringify(p).includes('24 meses')) errs.push(`${where}: dice 24 meses (el libro dice 20)`);
  }
  if (!Array.isArray(S.pruebas) || S.pruebas.length !== S.cant) errs.push(`${S.nom}: debe haber ${S.cant} pruebas`);
  (S.pruebas || []).forEach((t, i) => {
    if (t.n !== i + 1) errs.push(`${S.nom} prueba ${i + 1}: n=${t.n}`);
    if (!t.preguntas || t.preguntas.length !== 10) errs.push(`${S.nom} prueba ${t.n}: ${t.preguntas && t.preguntas.length} preguntas (deben ser 10)`);
    (t.preguntas || []).forEach((p, j) => chk(p, `P${t.n}.${j + 1}`));
    const temas = new Set((t.preguntas || []).map(p => p.tema));
    if (temas.size < 6) errs.push(`${S.nom} prueba ${t.n}: solo ${temas.size} temas`);
  });
  if (!Array.isArray(S.banco) || S.banco.length !== S.banco_n) errs.push(`${S.nom} banco final: ${S.banco && S.banco.length} (deben ser ${S.banco_n})`);
  (S.banco || []).forEach((p, j) => chk(p, `F${j + 1}`));
  // Anti-trampa: elegir siempre la opción más larga no debe alcanzar para aprobar.
  const masLarga = p => p.ok.length > Math.max(p.mal[0].length, p.mal[1].length);
  const grupos = [...(S.pruebas || []).map(t => ['prueba ' + t.n, t.preguntas || []]), ['banco final', S.banco || []]];
  grupos.forEach(([nom, ps]) => {
    const k = ps.filter(masLarga).length;
    if (k > Math.floor(ps.length * 0.4)) errs.push(`${S.nom} ${nom}: la correcta es la más larga en ${k}/${ps.length} (máximo 40%)`);
  });
  total += vistos.size;
});
if (errs.length) throw new Error('\n' + errs.join('\n'));
print(`OK ${total} preguntas`);
