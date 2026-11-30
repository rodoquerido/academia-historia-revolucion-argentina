# Academia de Historia – Revolución Argentina

Videojuego retro (pixel art) para estudiar historia argentina. Al empezar, el profesor
**Felipe Viña** ofrece dos temas:

- **Debilidades de la democracia (1955–1966)** – cap. 8 del libro (6 pruebas + banco de 24 para la final).
- **Revolución Argentina (1966–1976)** – cap. 12 del libro (12 pruebas + banco de 28 para la final).

Felipe toma pruebas multiple choice, las corrige con nota sobre 10
(se aprueba con **más de 8**) y explica cada error.

## Cómo jugar
Online: https://rodoquerido.github.io/academia-historia-revolucion-argentina/

O local: abrir `juego/index.html` en el navegador (doble clic).

- **Prueba rápida**: una prueba de 10 preguntas.
- **¡Vamos por todo!**: 3 pruebas de práctica + la **Gran Prueba Final Épica** (14 preguntas). Aprobándola, se completa el juego.
- **Cambiar de tema**: volver a elegir entre los dos temas.
- **No estudiar**: probalo... tres veces.

Cada pregunta tiene 3 opciones serias (una correcta) y una cuarta que siempre es falsa y absurda.

## Contenido
- `juego/pruebas.js` – Revolución Argentina: 12 pruebas (10 preguntas c/u) y banco de 28 preguntas de la final.
- `juego/pruebas-debilidades.js` – Debilidades de la democracia: 6 pruebas y banco de 24 preguntas de la final.
- `juego/logica.js` – notas, mezcla de opciones y rotación de pruebas.
- `juego/juego.js` – flujo del juego, corrección y festejo final.
- `juego/pruebas.html` – versión imprimible, con opción de ver las respuestas (`?tema=debilidades` o `?tema=revolucion`).
- `juego/img/` – imágenes del profesor (reducidas).
- El material de estudio original (fotos del libro, caps. 8 y 12, y los resúmenes) no se incluye en el repositorio por derechos de autor.
- `docs/superpowers/` – diseño y plan.

Las prácticas de cada tema no se repiten hasta haberlas hecho todas (se guarda en el navegador).
Para ver directo la pantalla final: `juego/index.html?festejo`.

## Tests
```bash
tests/correr.sh
```
Usa JavaScriptCore, que ya viene con macOS.
