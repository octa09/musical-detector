# Detector de notas — contexto del proyecto

Este archivo es el traspaso entre sesiones de Claude. Léelo completo antes de cambiar algo.
Dueño: Octavio (GitHub `octa09`). Habla en **español de Chile**; respóndele en español, claro y sin tecnicismos innecesarios.

## Qué es

App web instalable (PWA) que detecta las notas musicales de una canción para **aprender a tocarla**.
- Página publicada: https://octa09.github.io/musical-detector/ (GitHub Pages, rama `main`, carpeta raíz).
- Se publica haciendo push a `main`. En cada cambio, sube el número de `CACHE='notas-vNN'` en `sw.js` para que los usuarios reciban la versión nueva.
- Sin compilación: todo es HTML/JS plano. El código principal está en `index.html` dentro de un único bloque `<script>{ … }</script>`.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Interfaz y lógica principal |
| `ai-worker.js` | Segundo plano: detector de tono rápido (saliencia armónica + Viterbi), separación de voz con IA (Kim_Vocal_2 / MDX-Net vía onnxruntime-web) y limpieza espectral |
| `bp-worker.js` | Segundo plano: transcripción de notas con IA (Basic Pitch de Spotify, desde jsDelivr) |
| `asr-worker.js` | Segundo plano: reconocimiento de letra (Whisper vía transformers.js) |
| `sw.js` | Service worker (sin conexión, recibir archivos/enlaces compartidos en Android) |
| `config.js` | URL y clave **pública** (anon) de Supabase. Nunca poner la clave service_role/secret |
| `supabase-setup.sql` | Tabla `canciones` + carpeta privada `canciones/<uid>/…` con reglas (RLS) por usuario. Ya fue ejecutado |

## Funciones actuales

- **Entrada de audio:** subir archivo (también videos MP4), grabar (micrófono; en Chrome de computador "Grabar lo que suena" = audio de pestaña, funciona con audífonos), buscar canción (catálogo Apple Music, vistas previas de 30 s), pegar enlaces (YouTube, Spotify, Audiomack, SoundCloud, Apple Music → reproductor + grabación de un toque). Compartir a "Notas" en Android.
- **Detección de notas:** modos *Melodía (IA)*, *Todas las notas (IA)* con nombres de acordes, y *Rápida*. Fuente: toda la canción o solo la voz (separa la voz con IA primero). En piano/guitarra la melodía es la voz superior (`topLine`); en canciones cantadas, la línea principal (`melodyPath`). `legato` une la melodía.
- **Notas exactas (MIDI):** botón "Notas exactas" → enlaces de búsqueda a MuseScore, Songsterr, Ultimate Guitar, Hooktheory, IMSLP; abrir archivo `.mid` con selección de pistas y "solo la melodía". Es el camino recomendado para aprender una canción con precisión.
- **Aprender:** rollo de piano, teclado de piano que ilumina las teclas, velocidad lenta (75 %/50 %), tocar una nota reproduce ese fragmento de la canción, sonido de instrumentos reales (muestras FluidR3 desde gleitz.github.io).
- **Instrumento:** reconocido con YAMNet (MediaPipe audio classifier); reglas propias como respaldo.
- **Instrumental:** quitar la voz con IA o método rápido; melodía guía opcional.
- **Letra:** letra exacta desde LRCLIB (con sincronización), o reconocimiento con IA como respaldo.
- **Cuentas (Supabase):** inicio de sesión con correo y contraseña, recuperar contraseña, sesión recordada, "Mis canciones" privado por usuario. Proyecto Supabase: `okyobbjjlarxrpvaztxs`. Si `config.js` está vacío, la app funciona sin cuentas.

## Preferencias del dueño (respetarlas)

- **No** agregar funciones o sonidos que no pidió. Se quitó el sonido "Voces" porque no le gustó; no volver a ponerlo.
- No mostrar vistas previas en el chat: subir los cambios directo a la página.
- Quiere que todo sea simple de usar, fluido y que las acciones no se interfieran entre sí.
- Objetivo final: **poder aprender una canción con las notas correctas**.

## Equipos del dueño

- Computador nuevo con Chrome (ahí funciona "Grabar lo que suena").
- Mac antiguo (MacBook Pro 2012, macOS Catalina 10.15, solo Firefox/Safari): no puede grabar audio de pestañas.

## Límites conocidos (decírselos con honestidad)

- Ninguna IA saca de forma perfecta la melodía de una canción completa con varios instrumentos. Para precisión total: archivo MIDI.
- Spotify/YouTube/Audiomack no permiten leer su audio desde otra app; solo grabarlo mientras suena o subir el archivo. No construir descargadores de música protegida.
- Los modelos de IA (Basic Pitch, YAMNet, Kim_Vocal_2, Whisper) **no se pudieron probar con descargas reales** desde la sesión de desarrollo (sin red); se probaron con simulaciones. Si algo de IA falla, pedir captura del mensaje de estado.

## Pendiente

- Confirmar con el dueño que crear cuenta, confirmar correo, iniciar sesión y "Mis canciones" funcionan con Supabase real.
- Confirmar en una canción real que la detección con IA carga (el estado debe decir "detectadas con IA").
- Posible mejora: abrir partituras MusicXML (además de MIDI).

## Cómo probar

Las pruebas se hicieron con Playwright + Chrome headless (`/usr/bin/google-chrome`), sirviendo los archivos del repo con `page.route` y simulando los servicios externos (Supabase, Basic Pitch, MediaPipe, Apple, LRCLIB) con módulos falsos. Revisar `node --check` del script principal antes de subir.
