# Academia de Historia Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Videojuego web pixel-art donde el profesor Felipe Viña toma pruebas multiple choice de Revolución Argentina (1966–1976).

**Architecture:** HTML + JS vanilla sin build, como `../Prueba León Inglés/juego`. Datos (`pruebas.js`), lógica pura testeable (`logica.js`), flujo/UI (`juego.js`). Tests con `node` sin dependencias.

**Tech Stack:** HTML/CSS/JS ES2017, Google Fonts (Press Start 2P, Pixelify Sans), WebAudio, localStorage, `node` para tests.

**Spec:** `docs/superpowers/specs/2026-11-28-academia-historia-design.md`

## Global Constraints
- Se abre con doble clic en `juego/index.html` (sin servidor obligatorio, sin dependencias).
- Práctica: 10 preguntas. Final: 14 preguntas, de banco exclusivo de 28.
- Nota = aciertos/total×10, 1 decimal, coma decimal. Aprobado si nota **> 8**.
- Opciones 1–3: 1 correcta + 2 incorrectas, mezcladas. Opción 4: siempre 4ª, siempre falsa, chiste con DBZ / Minecraft / Spider-Man / X-Men '97.
- Contenido fiel al libro (cap. 12): salarios congelados **20 meses**.
- Textos en español rioplatense (voseo). Nombre del profesor: **Felipe Viña**.
- Proyecto no es repo git: sin commits (pasos de commit omitidos).

## Review Focus
- Nombre vacío o con `<script>` → se rechaza vacío; se escapa al mostrar (test `esc`).
- Entregar con preguntas sin responder → aviso, y si entrega igual cuentan como error (test `corregir` con `null`).
- localStorage bloqueado (modo privado) → el juego funciona igual (try/catch; test `elegirPracticas` con historial vacío).
- Agotar las 12 prácticas → la rotación vuelve a empezar por las más viejas, nunca repite dentro de una vuelta de "vamos por todo" (test).
- Celular 375 px: opciones apiladas, sin scroll horizontal (verificación en navegador, Task 4).

---

### Task 1: Banco de preguntas + validador

**Files:**
- Create: `juego/pruebas.js`, `tests/validar.js`

**Interfaces:**
- Produces: globals `PRUEBAS` (array de 12 `{n:1..12, preguntas:[Pregunta×10]}`) y `BANCO_FINAL` (array de 28 `Pregunta`).
  `Pregunta = {q:string, ok:string, mal:[string,string], chiste:string, burla:string, expl:string, tema:string}`.
  `ok` = correcta; `mal` = 2 incorrectas verosímiles; `chiste` = opción 4; `burla` = línea de Felipe si marcó la 4; `expl` = por qué (del libro).
  Al final del archivo: `if (typeof module !== 'undefined') module.exports = { PRUEBAS, BANCO_FINAL };`

- [ ] **Step 1: Escribir `tests/validar.js`** que con `require('../juego/pruebas.js')` asegure: 12 pruebas con n 1..12; cada una 10 preguntas; BANCO_FINAL 28; todos los campos string no vacíos; `mal.length===2`; ok/mal/chiste distintos entre sí; ningún `q` repetido en todo el banco (140+28); cada prueba toca ≥6 `tema` distintos; ningún texto contiene "24 meses". Imprime `OK 148 preguntas` o los errores y `process.exit(1)`.
- [ ] **Step 2:** `node tests/validar.js` → FAIL (no existe el archivo).
- [ ] **Step 3: Escribir las 148 preguntas** cubriendo la lista de temas del spec, mezclando los 4 tipos del colegio (explicar período, características, elegir hecho, función/rol). `tema` ∈ {onganía, krieger, seguridad, bastones, sindical, cordobazo, guerrilla, levingston, lanusse, cámpora, perón, isabel}.
- [ ] **Step 4:** `node tests/validar.js` → `OK 148 preguntas`.

### Task 2: Lógica pura

**Files:**
- Create: `juego/logica.js`, `tests/logica.test.js`

**Interfaces:**
- Consumes: `Pregunta` (Task 1).
- Produces (global `Logica` + `module.exports`):
  - `esc(s:string): string` — escapa `& < > "`.
  - `mezclar(p:Pregunta, rnd=Math.random): {q, ops:[string×4], correcta:0|1|2, p}` — ops[0..2] = ok+mal barajados, ops[3] = chiste.
  - `corregir(items:Array<{correcta}>, respuestas:Array<number|null>): {aciertos, total, nota, aprobado, errores:[{i, marcada, chiste:boolean}]}`.
  - `fmtNota(n:number): string` — `8.57→"8,6"`, `10→"10"`.
  - `elegirPracticas(historial:number[], cant:number, rnd): number[]` — n de pruebas, nunca usadas primero, luego las más viejas; sin repetidos.
  - `armarFinal(rnd): Pregunta[]` — 14 distintas de BANCO_FINAL.

- [ ] **Step 1: Tests** (asserts con `node:assert`):
  - `corregir` 9/10 → nota 9, aprobado; 8/10 → 8, **no** aprobado; 12/14 → aprobado, `fmtNota`="8,6"; 11/14 → "7,9" no aprobado; respuesta `null` y `3` cuentan error, `3` → `chiste:true`.
  - `mezclar` 1000 veces: ops[3]===chiste siempre; `ops[correcta]===ok`; correcta toma los 3 valores.
  - `elegirPracticas([],3)` → 3 distintos; con historial `[1..12]` devuelve los más viejos (`[1,2,3]` en algún orden); con historial `[1..11]` incluye 12.
  - `armarFinal` → 14, sin repetidos, todos de BANCO_FINAL.
  - `esc('<b>"&')` → `&lt;b&gt;&quot;&amp;`.
- [ ] **Step 2:** `node tests/logica.test.js` → FAIL.
- [ ] **Step 3:** Implementar `juego/logica.js`.
- [ ] **Step 4:** `node tests/logica.test.js` → `OK`.

### Task 3: Escenario, menú y flujo de prueba

**Files:**
- Create: `juego/index.html`, `juego/juego.js`, `juego/img/*.jpg`, `.claude/launch.json`

**Interfaces:**
- Consumes: `PRUEBAS`, `BANCO_FINAL`, `Logica.*`.
- Imágenes: `sips -Z 1400` de los JPEG raíz a `img/`: `basico, contento, enojado, sirve, toma, vacia, festejo2, baila, abrazo, beso1 (ojos cerrados), beso2 (ojos abiertos)`.

- [ ] **Step 1:** Copiar estructura de escenario de Inglés (`.frame/.stage/.pic/.side/.dialog`, typewriter, `say/ask`, sonido, shake, ↺ INICIO). Nombre en diálogo: `PROF. FELIPE VIÑA`. Pide nombre (localStorage `academiaHistoria.v1`, try/catch).
- [ ] **Step 2: Menú** botones `▶ PRUEBA RÁPIDA`, `▶ ¡VAMOS POR TODO!`, `▶ NO ESTUDIAR`; textos exactos de "No estudiar" 1ª/2ª/3ª del spec con imagen enojado + shake; tras la 3ª el botón no se muestra más en la sesión.
- [ ] **Step 3: Hoja de prueba videojuego**: panel oscuro, borde pixel dorado, Press Start 2P títulos/números, Pixelify Sans texto; 4 botones de opción numerados por pregunta (seleccionable/cambiable), contador "respondidas X/N", `▶ ENTREGAR`. Sin responder → `ask('Tenés N sin responder. ¿Entregás igual?')`.
- [ ] **Step 4: Corrección**: animación "corrigiendo", nota grande + sello, imagen contento/enojado, jingle; lista de errores (marcaste ✗ / correcta ✓ / por qué; si `chiste` → `burla` antes); aciertos colapsados en `<details>`.
- [ ] **Step 5: Flujos**: rápida = 1 práctica → menú. Vamos por todo = 3 prácticas (`elegirPracticas(hist,3)`) → anuncio épico ("la gran prueba final épica que tenés que aprobar para ser un capo en historia") → final 14 → aprobado: Task 4; desaprobado: Felipe enojado + ofrecer reintentar.
- [ ] **Step 6: Verificar** con `preview_start` (`python3 -m http.server 8766 --directory juego`): jugar prueba rápida respondiendo todo bien → 10 aprobado; todo opción 4 → 0 con burlas; consola sin errores.

### Task 4: Festejo final, versión imprimible y README

**Files:**
- Modify: `juego/juego.js` (función `festejo()`), `juego/index.html`
- Create: `juego/pruebas.html`, `README.md`

- [ ] **Step 1: `festejo()`**: secuencia de imágenes en el escenario — (sirve→toma→vacia)×3 a 900 ms, festejo2 1500 ms, baila 1200, abrazo 1200, beso2, luego beso1/beso2 alternados 5 veces a 450 ms; terminar en beso1. Después typewriter con el texto exacto del spec con `{nombre}`; confeti CSS + jingle; botón `▶ JUGAR DE NUEVO`.
- [ ] **Step 2:** Atajo de depuración `?festejo` en la URL que lanza `festejo()` directo (para verificar).
- [ ] **Step 3: `pruebas.html`**: 12 pruebas + banco final imprimibles, checkbox "mostrar respuestas" (correcta + explicación).
- [ ] **Step 4: README** con cómo jugar y archivos.
- [ ] **Step 5: Verificar** en navegador: `?festejo` completo; vista 375 px sin scroll horizontal; `pruebas.html` renderiza 12+banco; `node tests/*.js` → OK.
