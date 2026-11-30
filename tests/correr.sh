#!/bin/sh
# Corre todos los tests con JavaScriptCore (viene con macOS, no hace falta instalar nada).
cd "$(dirname "$0")/.." || exit 1
JSC=/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc
"$JSC" juego/pruebas.js juego/pruebas-debilidades.js tests/validar.js || exit 1
"$JSC" juego/pruebas.js juego/pruebas-debilidades.js juego/logica.js tests/logica.test.js || exit 1
echo "TODO OK"
