# Academia de Historia – Revolución Argentina · Diseño

## Para qué
Videojuego para que León estudie **Revolución Argentina (1966–1976)** para su prueba de historia,
aprendiendo mientras se divierte. Hermano de *Prueba León Inglés* (misma estética pixel-art,
mismo esquema de profesor + diálogo + hoja de prueba). El profesor es **Felipe Viña**, de la
*Academia de Historia*: quiere que el alumno se divierta, pero sobre todo que **aprenda**.

**Éxito:** León juega, se ríe con la opción 4, y al terminar sabe explicar el período.
**Anti-objetivo:** que se pueda aprobar adivinando o por posición; que una explicación diga algo falso.

## Fuentes
- `PARA ESTUDIAR.../IMG_*.jpg`: cap. 12 del libro (Santillana, págs. 140–150). **Fuente principal.**
- `Resumen.docx` (Gemini): apoyo. Error detectado: dice congelamiento salarial de 24 meses; el libro dice **20**. Manda el libro.
- `PRUEBA EON HISTORIA - GUERRA FRIA 01/02.jpeg`: modelo de cómo pregunta el colegio. 4 preguntas
  abiertas de 4 tipos: (a) explicar qué pasó en un período, (b) características de un bloque/actor,
  (c) elegir un hecho de una etapa y explicarlo, (d) función/rol de organismos o conceptos.

## Flujo del juego
1. Pantalla con `PROFE HISTORIA BÁSICO`. Felipe se presenta y pide el **nombre** (se guarda).
2. Tres botones:
   - **Prueba rápida** → 1 prueba de práctica (10 preguntas) → resultado → vuelve al menú.
   - **¡Vamos por todo!** → 3 prácticas + **Gran Prueba Final Épica**. Se completa el juego solo aprobando la final.
   - **No estudiar** → Felipe ENOJADO + temblor de pantalla:
     - 1ª: "No tenés esa chance. ¿Qué te pasa? ¿Estás loco? Vamos a estudiar."
     - 2ª: "¿Otra vez? ¿En serio querés zafar de esta? Voy a ir a buscarte a tu casa si no te ponés a estudiar ahora."
     - 3ª: "¿En serio? ¿Querés que llame a tu mamá y a tu papá? Espero que no. No toques más el botón de no estudiar."
     - Después de la 3ª el botón desaparece (durante esa sesión).
3. Final aprobada → **pantalla de festejo** (abajo). Final desaprobada → Felipe enojado, muestra corrección, ofrece volver a intentar "vamos por todo".

## Pruebas
- **12 pruebas de práctica** × **10 preguntas** = 120 preguntas, cada una vale 1 punto.
- **Gran Prueba Final Épica**: **14 preguntas** (+40%), presentada con bombo: "la gran prueba final épica que tenés que aprobar para ser un capo en historia". Nota = aciertos/14 × 10.
  Se arma al azar de un **banco propio de 28 preguntas exclusivas de la final** (no repetidas con las 12), así cada intento es distinto. *(Decisión del constructor.)*
- **Aprobado: nota > 8** → práctica 9 o 10; final 12/14 o más (8,6). Nota con un decimal, coma decimal.
- **Rotación:** las prácticas no se repiten hasta haber usado las 12 (localStorage, como en Inglés). En "vamos por todo" las 3 prácticas son distintas entre sí.
- Cada prueba cubre **todo el capítulo** y mezcla los 4 tipos de pregunta del colegio, adaptados a multiple choice (p. ej. "¿Qué caracterizó al plan de Krieger Vasena?", "¿Cuál era la función de la Triple A?", "¿Qué ocurrió en el Cordobazo?").

### Formato de pregunta
- Opciones **1, 2, 3**: exactamente **una correcta** y dos incorrectas verosímiles. La posición de la correcta varía (se mezcla en cada partida).
- Opción **4**: siempre en 4º lugar, **siempre falsa**, con tono serio pero absurda, usando Dragon Ball Z, Minecraft, Spider-Man o X-Men '97 (ej.: "El Cordobazo terminó cuando Vegeta convenció a Krieger Vasena de descongelar los salarios con un Final Flash").
- Cada pregunta trae una **explicación** breve basada en el libro.
- Durante la prueba no se muestra si acertó. Se puede cambiar la respuesta antes de entregar. Si hay preguntas sin responder, Felipe avisa y pregunta si entrega igual.

### Corrección (al entregar)
- Felipe "corrige" (animación corta), muestra nota grande + sello APROBADO/DESAPROBADO, imagen CONTENTO o ENOJADO.
- Lista de errores: qué marcó ✗, cuál era la correcta ✓, **por qué**. Si marcó la 4, línea extra de Felipe con humor ("Magneto no estuvo en Ezeiza") y luego la explicación real.
- Las bien respondidas aparecen colapsadas ("ver por qué está bien").

## Pantalla de festejo (final aprobada)
Animación a pantalla de escenario, cuadro por cuadro (~0,9 s por imagen, beso más rápido):
1. Champagne ×3: `SE SIRVE MÁS CHAMPAGNE` → `FESTEJO TOMA` → `FESTEJO COPA VACIA` (repetir 3 veces).
2. `FESTEJO 2` (muy alegre).
3. Aparece la chica: `CHICA BAILA` → `CHICA ABRAZO` → `CHICA BESO 2` (ojos abiertos) → alternar `BESO 1` (ojos cerrados) / `BESO 2` ~5 veces.
4. Texto (máquina de escribir): "El profesor está muy contento de que hayas terminado tu prueba con éxito, {nombre}. Tal vez demasiado contento. Muy, pero muy, pero muy, pero muy contento. Gracias, {nombre}. Si querés jugar de nuevo, ya sabés dónde encontrarme."
5. Botón "Jugar de nuevo". Confeti/sonido retro opcional.

Nota: `CHICA BAILA` y `CHICA BAILE 2` son el mismo archivo; se usa uno solo.

## Estética
- Igual marco/escenario que Inglés (imágenes 2752×1536, diálogo sobre la barra negra inferior, sonidos 8-bit con botón ON/OFF, "↺ INICIO").
- **Hoja de prueba estilo videojuego**, no papel: panel oscuro con borde pixelado dorado, opciones como botones grandes numerados 1–4.
- Tipografía: **Press Start 2P** para títulos, números, letras de opción y notas; **Pixelify Sans** (o VT323) para el texto de preguntas/opciones/explicaciones, por legibilidad.
- Funciona en celular (opciones apiladas, sin scroll horizontal).

## Construcción
- Mismo enfoque que Inglés: carpeta `juego/` con `index.html`, `juego.js`, `pruebas.js`, `img/` (imágenes reducidas a ~1400 px de ancho). Se abre con doble clic, sin instalar nada. Alternativas descartadas: un único HTML gigante (difícil de mantener), framework (innecesario).
- `pruebas.html`: versión imprimible de las 12 pruebas + banco final, con opción "mostrar respuestas" (como en Inglés). *(Decisión del constructor.)*
- `README.md` corto.

## Temas que deben cubrirse (cap. 12)
Golpe a Illia (jun. 1966) y Onganía; tres tiempos (económico, social, político); medidas (partidos prohibidos, intervención de sindicatos, medios, universidades; Congreso suspendido; Estatuto en lugar de la Constitución, sin límite de mandato) · Plan Krieger Vasena (devaluación 40%, retenciones, salarios congelados 20 meses, tasas altas, El Chocón, Atucha; ganadores/perdedores) · Doctrina de Seguridad Nacional (EE.UU., Guerra Fría, enemigo interno, fronteras ideológicas, CONASE, SIDE, censura) · Noche de los Bastones Largos (29/7/1966, UBA, exilio de científicos) · Movimiento obrero (vandorismo, CGT Azopardo/Vandor vs. CGT de los Argentinos/Ongaro, 1968; SITRAC-SITRAM, Luz y Fuerza; Vandor asesinado 1969; Rucci 1970) · Cordobazo (29–30/5/1969, "sábado inglés", Máximo Mena, Agustín Tosco, obreros y estudiantes) · Guerrillas: Montoneros (1970, secuestro y fusilamiento de Aramburu), ERP (PRT, trotskista), FAP (Taco Ralo, Tucumán), FAR (toma de Garín, fusión con Montoneros 1973); Sacerdotes para el Tercer Mundo (1967, Mugica) · Levingston (8/6/1970, Aldo Ferrer, "compre nacional", Viborazo) · Lanusse (22/3/1971, GAN, Hora del Pueblo, cláusula de residencia, ballotage) · Cámpora (FREJULI, 49,5%, "Cámpora al gobierno, Perón al poder", 25/5/1973; tendencia revolucionaria vs. peronismo tradicional/burocracia sindical; Ezeiza 20/6/1973; renuncia 12/7, Lastiri) · Tercer Perón (61%, 12/10/1973; Ley de Asociaciones Profesionales; Rucci asesinado; López Rega, Villar; Triple A, primer atentado nov. 1973 a Solari Yrigoyen; Pacto Social de Gelbard, crisis del petróleo; 1/5/1974; muerte 1/7/1974) · Isabel (López Rega, 358 homicidios de la Triple A en 1975, secuestro de los Born, Operativo Independencia en Tucumán, Monte Chingolo dic. 1975; Rodrigazo 1975 con Celestino Rodrigo; golpe 24/3/1976).
