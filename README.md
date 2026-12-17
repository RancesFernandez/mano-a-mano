# Mano a Mano

Plataforma barrial para pedir, ofrecer o intercambiar ayudas, objetos y habilidades. React + Vite + Firebase (Auth, Firestore, Storage).

## Puesta en marcha
1. Creá un proyecto en https://console.firebase.google.com
2. **Authentication** → activá *Correo/contraseña* y *Google*.
3. **Firestore Database** → crear base de datos (modo producción).
4. **Storage** → activalo (solo para fotos; las fotos son opcionales. Firebase puede exigir plan Blaze para Storage. Sin Storage la app funciona sin fotos: quitá el campo en `PostForm.jsx`).
5. Registrá una app Web y copiá la config a `.env` (usá `.env.example`).
6. Instalá y desplegá reglas:
   ```bash
   npm install
   npm i -g firebase-tools && firebase login && firebase use --add
   firebase deploy --only firestore:rules,firestore:indexes,storage
   npm run dev
   ```
7. Editá `src/config.js` → `BARRIOS` con los de tu zona.

## Modelo de datos
| Colección | Contenido | Quién lee |
|---|---|---|
| `users/{uid}` | nombre, barrio, bio | usuarios logueados |
| `posts/{id}` | publicación (`ofrezco`/`necesito`, estado `abierto → en_curso → resuelto/cerrado`) | usuarios logueados |
| `requests/{postId_uid}` | solicitud + contactos de ambas partes | **solo las dos partes** |
| `completions/{requestId}` | favor completado (base de insignias e historial) | usuarios logueados |
| `reviews/{requestId_uid}` | reseña corta con etiquetas | usuarios logueados |
| `reports/{postId_uid}` | reportes | nadie (se ven en la consola) |

## Cómo se cumple cada requisito
- **Dirección protegida**: solo se guarda el barrio como texto.
- **Contacto desbloqueado al aceptar**: el contacto de cada parte vive en `requests`, legible solo por ambos; el del dueño se escribe recién al aceptar.
- **Cierre automático**: cada parte confirma; la segunda confirmación (batch atómico) marca la solicitud `completada` y la publicación `resuelto`. Las reglas impiden resolver sin ambas confirmaciones.
- **Confianza**: publicar y pedir exige correo verificado (`email_verified` en las reglas). Insignias calculadas de `completions` y `posts`, no manipulables desde el cliente.
- **Anti-spam**: una solicitud por persona y publicación, un reporte y una reseña por persona y favor (IDs determinísticos validados en reglas).

## Límites conocidos / siguientes pasos
- Sin Cloud Functions todo corre en el cliente; si pasás a Blaze, mové ahí contadores, moderación automática (ocultar al llegar a N reportes) y notificaciones.
- Filtro por barrio es por texto. El radio real requiere guardar un geohash aproximado (redondeado) por publicación.
- **Fase 2 – Banco de tiempo**: colección `ledger/{id}` (`fromId`, `toId`, `hours`, `requestId`) creada al completar un favor con `hours`; saldo = suma de movimientos; regla: no se puede pedir ayuda con saldo < 0. Conviene hacerlo con Cloud Function para que el saldo sea a prueba de trampas.
- **Fase 2 – Mapa**: con geohash redondeado, dibujar círculos de ~500 m (Leaflet) sin mostrar calle.
