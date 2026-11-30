/* =====================================================================
   ACADEMIA DE HISTORIA – juego del profesor Felipe Viña
   Temas: Revolución Argentina (1966–1976) · Debilidades de la democracia (1955–1966)
   Menú: Prueba rápida · ¡Vamos por todo! (3 prácticas + Gran Prueba Final Épica) · Cambiar de tema · No estudiar
   ===================================================================== */
(function () {
'use strict';

const STORE = 'academiaHistoria.v1';
const L = Logica;
const $ = id => document.getElementById(id);
const stage = $('stage'), pic = $('pic'), imgA = $('imgA'), side = $('side'), dialog = $('dialog'),
      txt = $('txt'), choices = $('choices'), sheet = $('sheet');
const IMG = n => 'img/' + n + '.jpg';
const esc = L.esc, fmt = L.fmtNota;
const pad = n => String(n).padStart(2, '0');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------------- almacenamiento (si falla, el juego sigue igual) ---------------- */
function load() { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } }
function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
const state = Object.assign({ name: '', hist: {} }, load());
if (!state.hist || typeof state.hist !== 'object' || Array.isArray(state.hist)) state.hist = {};
if (Array.isArray(state.history)) { if (!state.hist.revolucion) state.hist.revolucion = state.history; delete state.history; }  // versión anterior
if (typeof state.name !== 'string') state.name = '';

/* ---------------- temas ---------------- */
const TEMAS = {
  revolucion: {
    id: 'revolucion', nombre: 'Revolución Argentina', fechas: '1966 – 1976',
    boton: 'Revolución Argentina (1966–1976)', pruebas: PRUEBAS, banco: BANCO_FINAL,
    chips: ['Onganía', 'Cordobazo', 'Perón'],
    intro: 'La Revolución Argentina: de Onganía al golpe del 76. ¡Vamos!'
  },
  debilidades: {
    id: 'debilidades', nombre: 'Debilidades de la democracia', fechas: '1955 – 1966',
    boton: 'Debilidades de la democracia (1955–1966)', pruebas: PRUEBAS_DEB, banco: BANCO_FINAL_DEB,
    chips: ['Libertadora', 'Frondizi', 'Illia'],
    intro: 'Las debilidades de la democracia: de la caída de Perón en 1955 al golpe contra Illia en 1966. ¡Tema nuevo!'
  }
};
let tema = TEMAS.revolucion;
const hist = () => { const h = state.hist[tema.id]; return Array.isArray(h) ? h : (state.hist[tema.id] = []); };
function usarTema(t) {
  tema = t;
  $('logo').textContent = '★ ACADEMIA DE HISTORIA · ' + t.nombre.toUpperCase();
  $('lnkPruebas').href = 'pruebas.html?tema=' + t.id;
}
let noEstudiar = 0;             // veces que tocó "No estudiar" en esta sesión

/* ---------------- sonido 8-bit ---------------- */
let soundOn = true, actx = null;
function blip(freq, dur, type, vol) {
  if (!soundOn) return;
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    const o = actx.createOscillator(), g = actx.createGain();
    o.type = type || 'square'; o.frequency.value = freq;
    g.gain.value = vol || 0.025;
    g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + (dur || 0.05));
    o.connect(g); g.connect(actx.destination); o.start(); o.stop(actx.currentTime + (dur || 0.05));
  } catch (e) {}
}
function jingle(ok) {
  const notes = ok ? [523, 659, 784, 1047] : [392, 330, 262, 196];
  notes.forEach((n, i) => setTimeout(() => blip(n, 0.18, 'square', 0.04), i * 150));
}
function fanfarria() {
  [523, 523, 523, 659, 784, 659, 784, 1047].forEach((n, i) => setTimeout(() => blip(n, 0.16, 'square', 0.045), i * 140));
}
$('snd').onclick = () => { soundOn = !soundOn; $('snd').textContent = soundOn ? '♪ ON' : '♪ OFF'; };

/* ---------------- profesor ---------------- */
function face(n) { imgA.src = IMG(n); }
function shake() { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); }
function panel(html) {
  if (!html) { side.classList.remove('on'); return; }
  side.innerHTML = html; side.classList.add('on');
}

/* ---------------- diálogo con máquina de escribir ---------------- */
let typing = null;
function typeText(text) {
  return new Promise(res => {
    if (typing) { clearInterval(typing); typing = null; }
    dialog.classList.remove('done');
    txt.textContent = '';
    let i = 0; const chars = [...text];
    const finish = () => { clearInterval(typing); typing = null; txt.textContent = text; dialog.classList.add('done'); res(); };
    typing = setInterval(() => {
      txt.textContent += chars[i];
      if (i % 2 === 0 && chars[i] !== ' ') blip(420 + Math.random() * 140, 0.03);
      if (++i >= chars.length) finish();
    }, 24);
    dialog._skip = () => { if (typing) finish(); };
  });
}
// En un campo de texto Enter/Espacio escriben; en un botón suelto (♪, INICIO) igual avanzan el diálogo.
const isField = e => /INPUT|TEXTAREA/.test((e.target || {}).tagName || '');
dialog.addEventListener('click', () => dialog._skip && dialog._skip());
document.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && !isField(e) && !e.repeat && typing) { e.preventDefault(); dialog._skip(); } });
function waitClick() {
  return new Promise(res => {
    const go = () => { dialog.removeEventListener('click', go); document.removeEventListener('keydown', key); res(); };
    const key = e => { if ((e.key === 'Enter' || e.key === ' ') && !isField(e) && !e.repeat) { e.preventDefault(); go(); } };
    setTimeout(() => { dialog.addEventListener('click', go); document.addEventListener('keydown', key); }, 0);
  });
}
async function say(text, f) {
  if (f) face(f);
  choices.innerHTML = '';
  await typeText(text);
  await waitClick();
  blip(880, 0.05);
}
// opts: [{label, cls}] o strings. Devuelve el label elegido.
async function ask(text, opts, f) {
  if (f) face(f);
  choices.innerHTML = '';
  await typeText(text);
  dialog.classList.remove('done');
  return new Promise(res => {
    opts.forEach((o, i) => {
      const op = typeof o === 'string' ? { label: o } : o;
      const b = document.createElement('button');
      b.className = 'btn' + (op.cls ? ' ' + op.cls : (i ? ' alt' : ''));
      b.textContent = '▶ ' + op.label;
      b.onclick = () => { blip(880, 0.06); choices.innerHTML = ''; res(op.label); };
      choices.appendChild(b);
    });
    choices.querySelector('button').focus({ preventScroll: true });
  });
}
async function askName() {
  face('basico');
  choices.innerHTML = '';
  await typeText('¡Hola! Bienvenido a la Academia de Historia. Antes de empezar... ¿cómo te llamás?');
  dialog.classList.remove('done');
  return new Promise(res => {
    choices.innerHTML = `<input class="name-in" id="nm" maxlength="24" placeholder="Tu nombre" aria-label="Tu nombre" value="${esc(state.name)}"><button class="btn" id="nmok">▶ LISTO</button>`;
    const nm = $('nm'); nm.focus();
    const ok = () => { const v = nm.value.trim(); if (!v) { nm.focus(); shake(); return; } blip(880, 0.06); choices.innerHTML = ''; res(v); };
    $('nmok').onclick = ok; nm.onkeydown = e => { if (e.key === 'Enter') ok(); };
  });
}

/* ---------------- HOJA DE PRUEBA ---------------- */
// items: [{q, ops[4], correcta, p}] · meta: {titulo, label, final}
function renderExam(items, meta) {
  let h = `<div class="exhead"><div><div class="ttl">${esc(meta.titulo)}</div>
    <div class="sub">Alumno: <b>${esc(state.name)}</b> · ${esc(meta.label)} · ${items.length} preguntas</div></div>
    <div class="badge${meta.final ? ' epic' : ''}">${meta.final ? '★ FINAL ÉPICA ★' : esc(tema.nombre.toUpperCase())}</div></div>`;
  items.forEach((it, i) => {
    h += `<div class="qcard" id="q${i}"><div class="qn">PREGUNTA ${i + 1} DE ${items.length}</div><div class="qt">${esc(it.q)}</div><div class="ops" role="radiogroup" aria-label="Pregunta ${i + 1}">`;
    it.ops.forEach((o, k) => { h += `<button class="op" role="radio" aria-checked="false" data-i="${i}" data-k="${k}"><span class="n">${k + 1}</span><span>${esc(o)}</span></button>`; });
    h += `</div></div>`;
  });
  h += `<div class="submit"><button class="btn" id="entregar">▶ ENTREGAR PRUEBA</button></div>`;
  sheet.innerHTML = h; sheet.classList.add('on');
}
function examPanel(meta, resp) {
  const n = resp.filter(r => r != null).length;
  panel(`<div class="k">${esc(meta.titulo)}</div><div class="t">${esc(meta.label)}</div><div class="big" style="font-size:3.4cqw">${n}/${resp.length}</div><div class="k">RESPONDIDAS</div>`);
}

async function takeExam(items, meta) {
  const resp = items.map(() => null);
  renderExam(items, meta);
  face('basico');
  examPanel(meta, resp);
  sheet.onclick = e => {
    const b = e.target.closest('.op'); if (!b || b.disabled) return;
    const i = +b.dataset.i, k = +b.dataset.k;
    resp[i] = k; blip(660, 0.04);
    sheet.querySelectorAll(`.op[data-i="${i}"]`).forEach(x => { const on = +x.dataset.k === k; x.classList.toggle('sel', on); x.setAttribute('aria-checked', on); });
    examPanel(meta, resp);
  };
  choices.innerHTML = '';
  typeText(meta.intro);
  setTimeout(() => sheet.scrollIntoView({ behavior: 'smooth', block: 'start' }), 900);

  while (true) {
    await new Promise(res => { $('entregar').onclick = res; });
    const blancos = resp.filter(r => r == null).length;
    if (!blancos) break;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const r = await ask(`Tenés ${blancos} ${blancos === 1 ? 'pregunta' : 'preguntas'} sin responder. ¿Entregás igual?`, ['Seguir respondiendo', 'Entregar igual'], 'basico');
    if (r === 'Entregar igual') break;
    typeText('Bien. Una pregunta sin responder nunca suma.');
    const first = resp.findIndex(x => x == null);
    $('q' + first).scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  sheet.onclick = null;
  sheet.querySelectorAll('.op').forEach(b => b.disabled = true);
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // corrigiendo...
  choices.innerHTML = '';
  panel(`<div class="k">CORRIGIENDO</div><div class="big" style="font-size:3cqw">✎ ✎ ✎</div>`);
  await typeText('Mmm... a ver, a ver... dejame corregir...');
  for (let i = 0; i < 6; i++) { blip(300 + i * 40, 0.04, 'triangle', 0.03); await wait(300); }

  const g = L.corregir(items, resp);
  face(g.aprobado ? 'contento' : 'enojado');
  if (!g.aprobado) shake();
  jingle(g.aprobado);
  panel(`<div class="k">${esc(meta.titulo)}</div><div class="big ${g.aprobado ? 'ok' : 'bad'}">${fmt(g.nota)}</div><div class="t">sobre 10 · ${g.aciertos}/${g.total} bien</div><div class="stamp ${g.aprobado ? 'ok' : 'bad'}">${g.aprobado ? 'APROBADO' : 'DESAPROBADO'}</div>`);
  renderCorrection(items, resp, g, meta);
  const seguir = new Promise(res => { $('seguir').onclick = res; });   // activo desde ya, aunque Felipe siga hablando

  const chistes = g.errores.filter(e => e.chiste).length;
  let msg;
  if (g.aciertos === g.total) msg = `¡Un ${fmt(g.nota)}, ${state.name}! Perfecto. Sabés más que yo... bueno, casi.`;
  else if (g.aprobado) msg = `Sacaste ${fmt(g.nota)}. ¡Aprobado! Muy bien, ${state.name}. Igual mirá la corrección: siempre se aprende algo.`;
  else msg = `Sacaste ${fmt(g.nota)}. Desaprobado: necesitás más de 8. Leé la corrección con atención, ahí está todo lo que tenés que repasar.`;
  if (chistes) msg += ` Y marcaste ${chistes === 1 ? 'una vez' : chistes + ' veces'} la opción 4... ¡no te creas todo lo que leés!`;
  let listo = false; seguir.then(() => { listo = true; });
  await Promise.race([typeText(msg), seguir]);
  if (!listo) {
    choices.innerHTML = `<button class="btn" id="vercor">▼ VER CORRECCIÓN</button>`;
    $('vercor').onclick = () => sheet.scrollIntoView({ behavior: 'smooth' });
  }
  await seguir;
  if (typing) dialog._skip();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  sheet.classList.remove('on');
  return g;
}

/* ---------------- CORRECCIÓN ---------------- */
function renderCorrection(items, resp, g, meta) {
  const ok = g.aprobado;
  let h = `<div class="exhead"><div><div class="ttl">CORRECCIÓN · ${esc(meta.titulo)}</div><div class="sub">Alumno: <b>${esc(state.name)}</b> · ${esc(meta.label)}</div></div><div class="badge">PROF. FELIPE VIÑA</div></div>`;
  h += `<div class="res"><div class="notaBox ${ok ? 'ok' : ''}">${fmt(g.nota)}/10</div><div class="info"><div class="st" style="color:${ok ? 'var(--green)' : 'var(--red)'}">${ok ? 'APROBADO' : 'DESAPROBADO'}</div><div class="sm">${g.aciertos} de ${g.total} bien · se aprueba con más de 8</div></div></div>`;
  if (g.errores.length) {
    h += `<div class="sec">✗ LO QUE TENÉS QUE REPASAR (${g.errores.length})</div>`;
    g.errores.forEach(e => {
      const it = items[e.i];
      h += `<div class="citem"><div class="h"><span class="mk b">✗</span>${e.i + 1}. ${esc(it.q)}</div>`;
      h += `<div class="line">Marcaste: ${e.marcada == null ? '<i>(sin responder)</i>' : `<span class="yours">${e.marcada + 1}. ${esc(it.ops[e.marcada])}</span>`}</div>`;
      if (e.chiste) h += `<div class="line felipe">Felipe: "${esc(it.p.burla)}"</div>`;
      h += `<div class="line">Correcta: <span class="fix">${it.correcta + 1}. ${esc(it.ops[it.correcta])}</span> ✓</div>`;
      h += `<div class="why"><b>¿Por qué?</b> ${esc(it.p.expl)}</div></div>`;
    });
  }
  const bien = items.map((it, i) => i).filter(i => !g.errores.some(e => e.i === i));
  if (bien.length) {
    h += `<details class="good-list"${g.errores.length ? '' : ' open'}><summary>✓ LAS QUE RESPONDISTE BIEN (${bien.length}) · ver por qué</summary>`;
    bien.forEach(i => {
      const it = items[i];
      h += `<div class="citem good"><div class="h"><span class="mk g">✓</span>${i + 1}. ${esc(it.q)}</div><div class="line"><span class="fix">${it.correcta + 1}. ${esc(it.ops[it.correcta])}</span></div><div class="why"><b>¿Por qué?</b> ${esc(it.p.expl)}</div></div>`;
    });
    h += `</details>`;
  }
  h += `<div class="submit"><button class="btn" id="seguir">▶ CONTINUAR</button></div>`;
  sheet.innerHTML = h; sheet.classList.add('on');
}

/* ---------------- tipos de prueba ---------------- */
function practica(n, label) {
  const t = tema.pruebas.find(p => p.n === n);
  hist().push(n); save();
  return takeExam(t.preguntas.map(p => L.mezclar(p)), {
    titulo: 'PRUEBA ' + pad(n), label,
    intro: `Acá tenés la Prueba ${pad(n)}: ${t.preguntas.length} preguntas. Elegí una opción en cada una y cuando termines, entregá. Ah, y la opción 4... bueno, ya vas a ver.`
  });
}
function finalEpica() {
  return takeExam(L.armarFinal(Math.random, tema.banco).map(p => L.mezclar(p)), {
    titulo: 'GRAN PRUEBA FINAL ÉPICA', label: 'Momento de la verdad', final: true,
    intro: `${L.PREG_FINAL} preguntas. Sin apuro, leé bien cada una. ¡A ser un capo en historia!`
  });
}

/* ---------------- flujos ---------------- */
async function pruebaRapida() {
  await say('¡Prueba rápida! Diez preguntas para calentar la memoria.', 'contento');
  const [n] = L.elegirPracticas(hist(), 1, Math.random, tema.pruebas);
  const g = await practica(n, 'Prueba rápida');
  if (g.aprobado) await say(`¡Bien ahí, ${state.name}! Cuando quieras, vamos por todo.`, 'contento');
  else await say('No pasa nada: para eso practicamos. Repasá la corrección y probá de nuevo.', 'basico');
}

async function vamosPorTodo() {
  await say('¡Así me gusta! Vamos por todo: tres pruebas de práctica y después... la Gran Prueba Final Épica.', 'contento');
  while (true) {
    const ronda = L.elegirPracticas(hist(), 3, Math.random, tema.pruebas);
    const notas = [];
    notas.push(await practica(ronda[0], 'Práctica 1 de 3'));
    await say('Vamos con la segunda práctica.', 'basico');
    notas.push(await practica(ronda[1], 'Práctica 2 de 3'));
    await say('Una más y llegamos a la final. Concentración.', 'basico');
    notas.push(await practica(ronda[2], 'Práctica 3 de 3'));

    panel(`<div class="k">TUS PRÁCTICAS</div><div class="row">${notas.map((n, i) => `<span class="chip">P${i + 1}: ${fmt(n.nota)}</span>`).join('')}</div><div class="stamp" style="color:var(--gold)">¡FINAL!</div>`);
    fanfarria();
    await say(`Llegó el momento, ${state.name}...`, 'basico');
    await say(`Esta es la GRAN PRUEBA FINAL ÉPICA: ${L.PREG_FINAL} preguntas. La que tenés que aprobar para ser un capo en historia.`, 'basico');
    await ask('¿Estás listo?', ['¡Estoy listo!'], 'contento');
    const fin = await finalEpica();

    if (fin.aprobado) { await festejo(); return; }
    shake();
    const mejora = fin.nota > notas[0].nota ? ` Igual subiste de ${fmt(notas[0].nota)} a ${fmt(fin.nota)}.` : '';
    await say(`Sacaste ${fmt(fin.nota)} en la final. Todavía no sos un capo en historia... pero lo vas a ser.${mejora}`, 'enojado');
    const r = await ask('¿Lo intentamos de nuevo?', ['¡Vamos por todo otra vez!', 'Volver al menú'], 'basico');
    if (r !== '¡Vamos por todo otra vez!') return;
    await say('¡Esa es la actitud! Te preparo pruebas que no hiciste hace rato.', 'contento');
  }
}

const RETOS = [
  'No tenés esa chance. ¿Qué te pasa? ¿Estás loco? Vamos a estudiar.',
  '¿Otra vez? ¿En serio querés zafar de esta? Voy a ir a buscarte a tu casa si no te ponés a estudiar ahora.',
  '¿En serio? ¿Querés que llame a tu mamá y a tu papá? Espero que no. No toques más el botón de no estudiar.'
];

async function menu() {
  panel(`<div class="k">HOY ESTUDIAMOS</div><div class="t">${esc(tema.nombre)}</div><div class="k" style="color:#fff">${esc(tema.fechas)}</div><div class="row">${tema.chips.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>`);
  const opts = [{ label: 'Prueba rápida' }, { label: '¡Vamos por todo!' }, { label: 'Cambiar de tema', cls: 'alt' }];
  if (noEstudiar < RETOS.length) opts.push({ label: 'No estudiar', cls: 'danger' });
  return ask(`¿Qué hacemos hoy, ${state.name}?`, opts, 'basico');
}

// Felipe ofrece los dos temas de prueba
async function elegirTema() {
  panel(`<div class="k">ELEGÍ EL TEMA</div><div class="row"><span class="chip">1955 – 1966</span><span class="chip">1966 – 1976</span></div><div class="k" style="color:#fff">DOS PRUEBAS</div>`);
  const lista = [TEMAS.debilidades, TEMAS.revolucion];
  const r = await ask('Tengo dos temas para tomarte prueba. ¿Cuál querés estudiar?',
    lista.map((t, i) => ({ label: t.boton, cls: i ? 'alt' : '' })), 'basico');
  usarTema(lista.find(t => t.boton === r));
  state.tema = tema.id; save();
  await say(tema.intro, 'contento');
}

async function main() {
  sheet.classList.remove('on');
  face('basico');
  panel(`<div class="k">ACADEMIA DE HISTORIA</div><div class="t">Prof. Felipe Viña</div><div class="k" style="color:#fff">HISTORIA ARGENTINA</div>`);
  if (!state.name) { state.name = await askName(); save(); }
  await say(`¡Hola, ${state.name}! Soy Felipe Viña, profesor de historia.`, 'contento');
  await say('Te prometo que te vas a divertir... pero sobre todo, vas a aprender.', 'basico');
  await elegirTema();
  while (true) {
    const r = await menu();
    if (r === 'Prueba rápida') await pruebaRapida();
    else if (r === '¡Vamos por todo!') await vamosPorTodo();
    else if (r === 'Cambiar de tema') await elegirTema();
    else { shake(); blip(140, 0.3, 'sawtooth', 0.05); await say(RETOS[noEstudiar++], 'enojado'); }
  }
}

/* ---------------- FESTEJO FINAL ---------------- */
function confeti(on) {
  pic.querySelectorAll('.confetti').forEach(c => c.remove());
  if (!on) return;
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#ff5d52', '#e8c170', '#6fe37a', '#7cc4ff', '#c58bff', '#ff9bd2'];
  for (let i = 0; i < 60; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.background = cols[i % cols.length];
    p.style.animationDuration = 2.5 + Math.random() * 3 + 's';
    p.style.animationDelay = -Math.random() * 5 + 's';
    c.appendChild(p);
  }
  pic.appendChild(c);
}
function corazones() {
  let c = pic.querySelector('.hearts');
  if (!c) { c = document.createElement('div'); c.className = 'hearts confetti'; pic.appendChild(c); }
  const h = document.createElement('i'); h.textContent = '♥';
  h.style.left = 20 + Math.random() * 25 + '%';
  c.appendChild(h); setTimeout(() => h.remove(), 2500);
}
async function cuadro(n, ms) { face(n); await wait(ms); }

async function festejo() {
  sheet.classList.remove('on'); choices.innerHTML = ''; panel(null);
  window.scrollTo({ top: 0, behavior: 'smooth' });
  fanfarria(); confeti(true);
  typeText(`¡¡¡APROBASTE LA GRAN PRUEBA FINAL ÉPICA, ${state.name.toUpperCase()}!!!`);
  for (let v = 0; v < 3; v++) {                 // champagne ×3
    await cuadro('sirve', 900); blip(700, 0.08);
    await cuadro('toma', 900);
    await cuadro('vacia', 900);
  }
  await cuadro('festejo2', 1500);
  await cuadro('baila', 1300);
  await cuadro('abrazo', 1300);
  await cuadro('beso2', 700);
  for (let v = 0; v < 5; v++) {                 // beso: ojos cerrados / abiertos
    corazones(); await cuadro('beso1', 450);
    corazones(); await cuadro('beso2', 450);
  }
  face('beso1');
  panel(`<div class="k">★ CAPO EN HISTORIA ★</div><div class="t">${esc(state.name)}</div><div class="stamp ok">APROBADO</div>`);
  await say(`El profesor está muy contento de que hayas terminado tu prueba con éxito, ${state.name}. Tal vez demasiado contento.`);
  await say('Muy, pero muy, pero muy, pero muy contento.');
  await say(`Gracias, ${state.name}. Si querés jugar de nuevo, ya sabés dónde encontrarme.`);
  confeti(false);
  choices.innerHTML = `<button class="btn" id="again">▶ JUGAR DE NUEVO</button>`;
  await new Promise(res => { $('again').onclick = res; });
  face('basico');
}

// Doble toque para volver al inicio (sin confirm(), que algunos visores bloquean)
let resetArmado = null;
$('reset').onclick = () => {
  if (resetArmado) { location.reload(); return; }
  $('reset').textContent = '¿SEGURO? TOCÁ OTRA VEZ';
  resetArmado = setTimeout(() => { resetArmado = null; $('reset').textContent = '↺ INICIO'; }, 3000);
};

tema = TEMAS[state.tema] || TEMAS.revolucion;   // el encabezado queda neutro hasta que Felipe pregunte el tema

// ?festejo en la URL muestra directo la pantalla final (para probarla)
if (/[?&]festejo\b/.test(location.search)) {
  (async () => { if (!state.name) state.name = 'León'; while (true) await festejo(); })();
} else {
  main();
}
})();
