# Academia de Historia – Revolución Argentina

Videojuego retro (pixel art) para estudiar **Revolución Argentina (1966–1976)**.
El profesor **Felipe Viña** toma pruebas multiple choice, las corrige con nota sobre 10
(se aprueba con **más de 8**) y explica cada error.

## Cómo jugar
Online: https://rodoquerido.github.io/academia-historia-revolucion-argentina/

O local: abrir `juego/index.html` en el navegador (doble clic).

- **Prueba rápida**: una prueba de 10 preguntas.
- **¡Vamos por todo!**: 3 pruebas de práctica + la **Gran Prueba Final Épica** (14 preguntas). Aprobándola, se completa el juego.
- **No estudiar**: probalo... tres veces.

Cada pregunta tiene 3 opciones serias (una correcta) y una cuarta que siempre es falsa y absurda.

## Contenido
- `juego/pruebas.js` – las 12 pruebas (10 preguntas c/u) y el banco de 28 preguntas de la final, con explicaciones.
- `juego/logica.js` – notas, mezcla de opciones y rotación de pruebas.
- `juego/juego.js` – flujo del juego, corrección y festejo final.
- `juego/pruebas.html` – versión imprimible, con opción de ver las respuestas.
- `juego/img/` – imágenes del profesor (reducidas).
- El material de estudio original (fotos del libro, cap. 12) no se incluye en el repositorio por derechos de autor.
- `docs/superpowers/` – diseño y plan.

Las prácticas no se repiten hasta haber hecho las 12 (se guarda en el navegador).
Para ver directo la pantalla final: `juego/index.html?festejo`.

## Tests
```bash
tests/correr.sh
```
Usa JavaScriptCore, que ya viene con macOS.
