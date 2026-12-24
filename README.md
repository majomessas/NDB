[README.md](https://github.com/user-attachments/files/36813835/README.md)
# 🎄 Noche de Bardo

**Un juego de cartas sin filtro para mayores de 18 años.**

Noche de Bardo es una webapp multijugador de humor negro, absurdo, incómodo y argentino. Elegí las respuestas más disparatadas, combiná cartas y hacé reír al juez de cada ronda. ¡El primero en llegar a diez puntos gana!

## Características

- 530 cartas originales: 130 consignas y 400 respuestas.
- 30 consignas que requieren combinar dos cartas, en el orden indicado.
- 10 mazos temáticos seleccionables.
- Entre 3 y 15 participantes.
- 7 cartas por jugador, con reposición automática.
- 20 segundos para responder y 20 segundos para que el juez decida.
- Respuestas anónimas, juez rotativo y puntuación automática.
- Partidas privadas mediante códigos de sala.
- Modo de prueba individual contra bots y modo local con un solo dispositivo.
- Diseño adaptable a celulares, tablets y computadoras.

## Cómo jugar

1. Creá una sala o ingresá mediante el código de una partida.
2. En cada ronda, una persona cumple el rol de juez.
3. Los demás jugadores eligen una o dos cartas, según la consigna.
4. El juez selecciona la combinación que más le divierta sin conocer a su autor.
5. El autor de la respuesta ganadora recibe un punto.
6. El rol de juez rota y comienza una nueva ronda.

El primer jugador que alcanza **10 puntos** gana la partida.

## Mazos temáticos

| Mazo | Temática |
| --- | --- |
| Asco y caos | Humor escatológico y situaciones disparatadas |
| Argentina en modo supervivencia | Costumbres y cultura argentina |
| Después de las tres | Noches de fiesta y papelones |
| Oscuridad de cotillón | Humor negro y situaciones macabras absurdas |
| Internet derretido | Cultura digital y tecnología |
| Tucumán sin anestesia | Humor y referencias tucumanas |
| Tribuna demente | Fútbol y fanatismo |
| Calentura y papelones | Humor sexual y situaciones incómodas |
| Política de circo | Sátira política |
| Esoterismo de oferta | Cábalas, misticismo y supersticiones |

## Tecnologías

- HTML, CSS y JavaScript.
- Node.js 22 o superior.
- Netlify Functions para la API multijugador.
- Netlify Blobs para almacenar y sincronizar las salas.

## Publicación en Netlify

1. Subí este proyecto completo a un repositorio de GitHub.
2. Ingresá en [Netlify](https://app.netlify.com/).
3. Seleccioná **Add new project → Import an existing project**.
4. Conectá el repositorio de GitHub.
5. Publicá el proyecto.

El archivo `netlify.toml` contiene la configuración necesaria:

| Configuración | Valor |
| --- | --- |
| Build command | `npm run build` |
| Publish directory | `public` |
| Functions directory | `netlify/functions` |
| Node.js | `22` |

No se necesitan claves de servicios externos. La función utiliza el almacenamiento de Netlify Blobs de la instalación.

**Importante:** para jugar desde diferentes dispositivos, publicá el proyecto completo, no únicamente la carpeta `public` mediante una carga estática.

## Desarrollo y pruebas locales

Requisitos: Node.js 22 o superior y npm.

```bash
npm install
npm run build
npm test
```

Para probar las funciones y el frontend en un entorno local de Netlify:

```bash
npx netlify-cli dev
```

Para publicar desde la terminal:

```bash
npx netlify-cli login
npx netlify-cli deploy --build --prod
```

## Estructura del proyecto

```text
noche-de-bardo/
├── netlify/
│   └── functions/
│       └── game.mjs
├── public/
│   └── index.html
├── src/
│   ├── game.mjs
│   └── room-api.mjs
├── tests/
│   └── room.test.mjs
├── build.mjs
├── netlify.toml
├── package.json
└── README.md
```

Las pruebas automatizadas verifican la creación de salas, el envío simultáneo de respuestas, las consignas dobles, el cronómetro, la puntuación y la reposición de cartas. Después de desplegar, se recomienda probar una sala desde tres dispositivos diferentes.

## Aviso

Este juego está pensado para personas adultas. Contiene lenguaje coloquial, humor irreverente y situaciones deliberadamente absurdas. Es un proyecto independiente, con cartas originales, sin afiliación a HDP ni a Cards Against Humanity.

---

**Que empiece el bardo.** 🎉
