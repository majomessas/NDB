# Noche de Bardo — Netlify

Juego original para mayores de 18 años, adaptable a celulares. Incluye 130 consignas (30 dobles), 400 respuestas, 20 segundos por turno, siete cartas por jugador y victoria al alcanzar diez puntos. Permite jugar contra bots, pasar un celular o crear salas online de 3 a 15 participantes.

## Publicación recomendada (GitHub + Netlify)

1. Descomprimí el ZIP.
2. Creá un repositorio nuevo en GitHub, privado si preferís. Subí todos los archivos y carpetas de este proyecto en la raíz del repositorio, no solamente la carpeta public. No hay claves ni cuentas en el código.
3. Entrá a Netlify, seleccioná Add new project (o Import an existing project), elegí GitHub y conectá ese repositorio.
4. Netlify leerá automáticamente netlify.toml. Si lo solicita, elegí: comando de compilación `npm run build`; carpeta de publicación `public`; carpeta de funciones `netlify/functions`.
5. Publicá el proyecto. Compartí la dirección final que Netlify te asigne. Las salas se guardan en Netlify Blobs, sin configurar Firebase, Supabase, ni claves manuales.
6. Abrí la dirección en tres celulares o tres perfiles de navegador distintos. En el primero elegí "Cada uno en su celular", escribí un nombre y creá una sala. En los otros dos, entrá por el mismo enlace y usá el código de la sala con nombres diferentes. Comprobá que aparezcan los tres jugadores y comenzá la partida.

IMPORTANTE: no uses el arrastrar y soltar de la carpeta public para multijugador: ésa es la parte visual únicamente. Necesitás publicar también las funciones. Si el modo de un solo dispositivo te basta, los archivos estáticos sí sirven.

## Alternativa mediante la terminal (Node.js 22 o superior)

Desde la raíz del proyecto:

```sh
npm install
npm test
npx netlify-cli login
npx netlify-cli deploy --build --prod
```

Elegí crear un proyecto o vincular uno existente de tu propia cuenta Netlify. El último comando publica el frontend y la función. No hace falta introducir tokens dentro del código.

## Prueba y mantenimiento

- `npm run build` regenera public/index.html desde src/game.mjs.
- `npm test` comprueba las partidas y la sincronización contra una implementación de prueba de almacenamiento, incluida la selección simultánea.
- El juego consulta la sala periódicamente mientras está abierta. El tráfico y las funciones pueden consumir créditos del plan de Netlify; cerrá la pestaña al terminar. Las salas inactivas durante 24 horas se consideran vencidas.
- Este paquete no contiene credenciales ni datos de las partidas de ChatGPT. Es una instalación independiente; las salas empiezan de cero.
- No se ha desplegado todavía en una cuenta Netlify real; probá el flujo de tres dispositivos después de publicar.

## Estructura

- src/game.mjs: reglas, mazos y frontend compartidos.
- src/room-api.mjs: API de salas y control de cambios simultáneos.
- netlify/functions/game.mjs: función de Netlify con almacenamiento Blobs.
- public/index.html: interfaz generada.
- netlify.toml: configuración de compilación, rutas y funciones.
