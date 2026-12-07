# Rumbo Viajes — pruebas-e2e-diego-cruz-PFY2202

Aplicación React para una agencia de viajes (Desarrollo Frontend II, Duoc UC).
Permite explorar destinos y, al elegir uno, comparar vuelos y hoteles para armar un viaje con su total estimado.

Este repositorio corresponde a la **semana 7 (pruebas E2E)**: parte de la app de la semana 5
([viajes-diego-cruz-PFY2202](https://github.com/dcruz-00/viajes-diego-cruz-PFY2202)) con las pruebas unitarias de la semana 6
([pruebas-unitarias-diego-cruz-PFY2202](https://github.com/dcruz-00/pruebas-unitarias-diego-cruz-PFY2202)), con su historial de commits,
y le agrega pruebas de extremo a extremo con **Cypress**.

- Pruebas unitarias e integradas con **Jest**, **React Testing Library** y **MSW**: ver [Pruebas unitarias](#pruebas-unitarias).
- Pruebas E2E con **Cypress**: ver [Pruebas E2E](#pruebas-e2e-cypress).

**Sitio publicado (semana 5):** https://dcruz-00.github.io/viajes-diego-cruz-PFY2202/

- **API REST simulada:** lista los destinos con su país y actividades populares.
- **API GraphQL simulada:** entrega los vuelos y hoteles de cada destino con precios, fechas y disponibilidad.
- Ambas se simulan con Mock Service Worker (MSW), activo en desarrollo **y** en el sitio publicado.

## Tecnologías

React 19 · React Router 8 · Apollo Client 4 · graphql 17 · MSW 3 · Vite 8 · Tailwind CSS 4 · gh-pages
Pruebas: Jest 30 · React Testing Library 16 · user-event 14 · jest-dom · jest-fixed-jsdom · babel-jest · Cypress 16 · start-server-and-test

## Cómo ejecutar

Requiere Node 22 o superior.

```bash
npm install
npm run dev        # desarrollo en http://localhost:5173
npm run build      # compila en dist/ (incluye 404.html)
npm run preview    # sirve la compilación en local
npm run deploy     # compila y publica dist/ en la rama gh-pages
npm run lint
npm test                 # pruebas unitarias e integradas (Jest)
npm run test:cobertura   # pruebas + reporte de cobertura (texto y coverage/index.html)
npm run test:e2e         # levanta npm run dev y ejecuta las pruebas E2E de Cypress sin interfaz
npm run cy:open          # abre Cypress con interfaz (requiere npm run dev en otra terminal)
```

> `npm run preview` sirve el sitio en `http://localhost:4173/viajes-diego-cruz-PFY2202/` porque la compilación usa la ruta base del repositorio.

## Rutas

| Ruta | Página |
|---|---|
| `/` | Inicio |
| `/destinos` | Listado de destinos con búsqueda por ciudad, país o actividad (REST) |
| `/destinos/:id` | Detalle del destino (REST) con vuelos, hoteles y resumen del viaje (GraphQL) |
| `*` | Página no encontrada |

## API simulada

### REST

| Método y ruta | Respuesta |
|---|---|
| `GET /api/destinos` | `[{ id, nombre, pais, actividades }]` |
| `GET /api/destinos/:id` | `{ id, nombre, pais, descripcion, idioma, moneda, actividades }` o 404 `{ mensaje }` |
| Cualquier otra ruta `/api/*` | 404 `{ mensaje }` |

### GraphQL (`POST /graphql`)

El mock ejecuta las consultas contra un esquema real (`src/mocks/esquema.js`), así que responde solo los campos pedidos y valida tipos y argumentos.

```graphql
type Query {
  vuelos(destinoId: ID!): [Vuelo!]!
  hoteles(destinoId: ID!): [Hotel!]!
}
```

La app usa una sola consulta, `OpcionesViaje`, que trae vuelos y hoteles en una petición (`src/graphql/consultas.js`).
Un `destinoId` inexistente responde un error con `extensions.code = "NOT_FOUND"`.

## Estructura

```
src/
  api/          cliente HTTP, validación de respuestas y almacén de consultas REST
  graphql/      cliente Apollo, consulta, traducción de errores y validación
  hooks/        useConsulta (conecta componentes con el almacén REST)
  components/   componentes reutilizables (tarjetas, listas, estados, resumen, panel de fallas)
  pages/        una página por ruta
  layouts/      estructura común (encabezado, navegación, pie)
  routes/       definición de rutas
  mocks/        datos, handlers REST y GraphQL, esquema y simulación de fallas
  utils/        formato de precios, fechas, plurales y reglas del viaje
  test/         configuración de Jest, servidor MSW para Node, ayudas de render y datos de prueba
```

Cada prueba está junto al archivo que prueba: `ListaVuelos.jsx` → `ListaVuelos.test.jsx`.

## Manejo de datos y errores

- **Deduplicación:** dos componentes que piden la misma clave comparten una sola petición (REST: almacén propio; GraphQL: Apollo).
- **Caché:** REST guarda hasta 20 consultas con vigencia de 5 minutos; GraphQL usa `cache-and-network` (muestra la caché y la actualiza al volver).
- **Reintentos automáticos:** hasta 3 intentos con espera progresiva (500 ms y 1 s), solo en fallos que pueden resolverse así (sin conexión y errores 5xx).
- **Validación:** además de que el JSON sea válido, se revisa que traiga los campos que la interfaz necesita.
- **Mensajes:** un título distinto por tipo de fallo, botón Reintentar dentro de la misma sección y un enlace alternativo.
- **Carga:** esqueletos con la forma del contenido, `aria-busy` en la región y aviso de los reintentos en curso.

## Pruebas unitarias

### Cobertura obtenida

`npm run test:cobertura` · 24 archivos de prueba · 150 pruebas.

| Métrica | Cobertura | Mínimo pedido |
|---|---|---|
| Sentencias (Stmts) | 99,18 % | 60 % |
| Ramas (Branch) | 97,85 % | — |
| Funciones (Funcs) | 100 % | 60 % |
| Líneas (Lines) | 99,1 % | 60 % |

Reporte HTML generado por `npm run test:cobertura` (`coverage/index.html`, no se sube al repositorio):

![Reporte de cobertura de Jest](docs/capturas/cobertura-jest.png)

Se mide todo `src/` salvo dos archivos que solo corren en el navegador:

- `src/main.jsx`: arranca el *service worker* de MSW y monta la app con `BrowserRouter`. Las pruebas montan `App` directamente con `MemoryRouter`.
- `src/mocks/browser.js`: crea el *worker* del navegador. En Node se usa `src/test/servidor.js`, con los **mismos handlers**.

Líneas que quedan sin cubrir:

- `graphql/cliente.js:9`: el `RetryLink` de Apollo 4 no recibe los errores GraphQL (llegan en la respuesta, no como error), así que esa rama no se ejecuta.
- `api/cliente.js:57` y `api/consultas.js:99`: cancelación en medio de la lectura del JSON y una liberación que llega cuando ya hay un nuevo suscriptor; son resguardos ante carreras de tiempo.

### Configuración

| Pieza | Para qué |
|---|---|
| `jest` (en `package.json`) | Ejecuta las pruebas y mide la cobertura |
| `babel.config.cjs` + `babel-jest` | Transforma el JSX. Vite no usa este archivo |
| `jest-fixed-jsdom` | DOM simulado (jsdom) con `fetch`, `Request` y `Response` de Node, que MSW necesita |
| `src/test/setup.js` | Activa los *matchers* de jest-dom, inicia MSW y reinicia el estado entre pruebas |
| `msw/node` (`src/test/servidor.js`) | Responde las peticiones REST y GraphQL con los handlers de `src/mocks/` |
| React Testing Library + user-event | Renderiza componentes y simula clics, escritura y selección como un usuario |

Detalles:

- **Jest corre en modo ESM** (`--experimental-vm-modules` en el script `test`): MSW 3 y React Router 8 solo se publican como módulos ES y no se pueden cargar con `require`. Por eso las pruebas importan `describe`, `test`, `expect` y `jest` desde `@jest/globals`.
- **Una sola versión de `graphql`:** `moduleNameMapper` dirige `graphql` a su versión CommonJS. Desde Node 24.9, Jest carga los módulos ES con `require()` nativo, y `graphql-tag` (dependencia de Apollo) terminaba pidiendo `graphql/index.mjs` dentro de un ciclo de importaciones, lo que rompía todas las pruebas.
- **Ninguna petición sale a la red:** `onUnhandledRequest: 'error'` hace fallar la prueba si una petición no tiene handler.
- **Sin esperas artificiales:** `desactivarLatencia()` quita la demora de 700–900 ms de la API simulada. Las esperas entre reintentos (500 ms y 1 s) sí se mantienen en las pruebas de integración; en las del almacén de consultas se adelantan con temporizadores falsos (`jest.useFakeTimers`).
- **Estado limpio:** después de cada prueba se vacían la caché REST y la de Apollo, y las dos APIs vuelven al modo «Normal».
- **Fallas con la misma API simulada:** las pruebas activan los modos del panel con `cambiarModo('rest', 'servidor')`, o reemplazan una respuesta puntual con `servidor.use(...)` (en `api/cliente.test.js`).

### Qué se prueba

| Tipo | Archivos | Qué verifica |
|---|---|---|
| Unitarias (lógica) | `utils/*.test.js`, `api/validacion`, `api/errores`, `graphql/validacion`, `graphql/errores` | Formato de precios y fechas, plurales, búsqueda sin tildes, noches y compatibilidad de fechas, validación de estructura, traducción de errores de Apollo |
| Cliente HTTP | `api/cliente.test.js` | 404 con y sin mensaje, 4xx, 5xx, falla de red, JSON ilegible y cancelación |
| Almacén de consultas | `api/consultas.test.js` | Deduplicación, caché de 5 min, reintentos con 500 ms y 1 s, máximo de intentos, cancelación al desmontar, StrictMode, invalidación y límite de 20 entradas |
| API simulada | `api/destinos.test.js`, `mocks/simulacion.test.js`, `mocks/esquema.test.js` | Respuestas de los handlers REST, cada modo de falla y el esquema GraphQL (campos pedidos, `NOT_FOUND`, validación) |
| Componentes (RTL) | `components/*.test.jsx` | Lo que ve el usuario en cada estado: elegido, agotado, fuera de fechas, vacío, total, títulos de error, Reintentar |
| Integración (RTL + MSW) | `App.test.jsx`, `pages/*.test.jsx`, `OpcionesViaje.test.jsx`, `PanelFallas.test.jsx` | Rutas y navegación, carga → datos, búsqueda, armado del viaje con el total, reintentos automáticos, errores de REST y GraphQL y recuperación con Reintentar |

De los casos manuales de la tabla siguiente, los casos 1 a 15 también están automatizados (el 3 sin contar las peticiones y el 10 solo en REST). El 16 (respuesta lenta) depende del tiempo real y el 17 (enlace profundo) del sitio publicado, así que se revisan a mano.

## Pruebas E2E (Cypress)

Las pruebas E2E abren la app real en un navegador (servidor de desarrollo de Vite) y actúan como un usuario:
visitan páginas, escriben, hacen clic y eligen opciones. La API simulada es la misma de la app: MSW responde dentro
del navegador con su *service worker*, así que no hace falta otro servidor.

### Cómo ejecutarlas

```bash
npm run test:e2e   # levanta npm run dev, espera a http://localhost:5173 y corre cypress run (sin interfaz)
```

Con interfaz, en dos terminales: `npm run dev` en una y `npm run cy:open` en la otra; elegir **E2E Testing**, un navegador y un archivo de pruebas.

### Configuración

| Pieza | Para qué |
|---|---|
| `cypress.config.js` | `baseUrl` del servidor de desarrollo y espera máxima de 10 s por comando (la API simulada tarda 700–900 ms por respuesta y, ante un error 5xx, reintenta 3 veces) |
| `cypress/e2e/*.cy.js` | Una prueba por flujo |
| `start-server-and-test` | Levanta `npm run dev`, espera a que responda, corre Cypress y cierra el servidor |

### Qué se prueba

| Archivo | Flujo del usuario | Qué verifica |
|---|---|---|
| `navegacion.cy.js` | Inicio → Explorar destinos → Madrid → Todos los destinos | Cambio de ruta, 7 destinos desde la API REST y detalle con país y moneda |
| `busqueda.cy.js` | Buscar «PERU», luego «antártica» y Limpiar búsqueda | Filtro sin tildes ni mayúsculas, estado vacío y restauración del listado |
| `armar-viaje.cy.js` | Cusco → vuelo AA 412 + Casa del Inca → Quitar hotel → vuelo CV 208 | Datos de la API GraphQL, total $935.990, total solo con vuelo y hotel bloqueado fuera de fechas |
| `errores.cy.js` | Panel de fallas: REST → «Error del servidor» → Destinos → «Normal» | Error tras 3 intentos con Reintentar y recuperación automática al volver a «Normal» |

Los selectores usan lo que ve el usuario (textos de botones y enlaces) y la estructura semántica de la página
(`main`, `aside`, `nav`, `role="alert"`), sin depender de clases de estilo.

### Resultado

![Resultado de npm run test:e2e](docs/capturas/cypress-resultado.png)

## Casos de prueba

Las fallas se activan en el panel **«Simular fallas de la API»** del pie de página. Al recargar, todo vuelve a «Normal».

| # | Caso | Cómo reproducirlo | Resultado esperado |
|---|---|---|---|
| 1 | Listado de destinos | Ir a Destinos | 7 destinos con país y actividades |
| 2 | Búsqueda | Escribir «peru» o «museo» | Filtra sin importar tildes ni mayúsculas; sin resultados ofrece limpiar |
| 3 | Vuelos y hoteles | Abrir Cusco | Una sola petición GraphQL; vuelos y hoteles con precio, fechas y disponibilidad |
| 4 | Armar un viaje | Cusco → elegir AA 412 y Casa del Inca | Total $935.990 (vuelo + 7 noches) |
| 5 | Hotel fuera de fechas | Cusco → elegir CV 208 | Hostal San Blas queda «No disponible en las fechas de tu vuelo» |
| 6 | Vuelos agotados | Abrir Tokio | Aviso de vuelos agotados, botones deshabilitados |
| 7 | Sin hoteles | Abrir San Pedro de Atacama | Estado vacío en Hoteles |
| 8 | Destino inexistente | Ir a `/destinos/narnia` | «No encontramos lo que buscas», sin Reintentar, con enlace a destinos |
| 9 | Ruta inexistente | Ir a `/xyz` | Página no encontrada |
| 10 | Falla transitoria | REST → «Falla transitoria» y abrir un destino no visitado | Muestra «Reintentando… (intento 2 de 3)» y se recupera sola (en GraphQL también se recupera, sin aviso de intentos) |
| 11 | Error del servidor | REST o GraphQL → «Error del servidor» | Tras 3 intentos: «Error del servidor» con Reintentar |
| 12 | Sin conexión | REST o GraphQL → «Sin conexión» | «Sin conexión» con Reintentar |
| 13 | Respuesta ilegible | REST o GraphQL → «Respuesta ilegible» | «Respuesta ilegible», sin reintentos automáticos |
| 14 | Respuesta incompleta | REST → «Respuesta incompleta» | «Datos incompletos» en vez de una pantalla rota |
| 15 | Recuperación | Con un error en pantalla, volver a «Normal» | Los datos se vuelven a consultar y aparecen |
| 16 | Respuesta lenta | «Respuesta lenta» y abrir un destino no visitado | Esqueletos durante 4 s, sin saltos al llegar los datos |
| 17 | Enlace profundo | Abrir y recargar `/destinos/madrid` en el sitio publicado | Carga el detalle (gracias a `404.html`) |

> Caso 14 en GraphQL: si el destino ya estaba en la caché de Apollo, se siguen mostrando los hoteles conocidos. Para ver el error, activar el modo y entrar a un destino que no se haya abierto antes.

## Pruebas en navegadores

Probado en el sitio publicado (GitHub Pages) y en `npm run dev`.

| Navegador | Versión | Escritorio | Móvil / vista responsiva | Observaciones |
|---|---|---|---|---|
| Chromium | 158.0.8127.36 | ✅ Casos 1 a 17 | ✅ 390, 768 y 1280 px | Sin diferencias |
| Firefox | 160.0.1 | ✅ Casos 1 a 17 | ✅ 390, 768 y 1280 px | Sin diferencias; también probado sin service workers |

**Sin service workers:** la API simulada normalmente funciona con un *service worker*. Si el navegador los tiene deshabilitados (en Firefox, `dom.serviceWorkers.enabled = false` en `about:config`), MSW 3 cambia a su modo alternativo (*fallback mode*): intercepta las peticiones dentro de la propia página y la app sigue funcionando igual. En la consola de `npm run dev` aparece `[MSW] Mocking enabled (fallback mode)`; en el sitio publicado MSW no escribe en la consola. Si aun así MSW no lograra iniciar, la app muestra un mensaje de error en vez de quedar en blanco.

### Capturas

Cusco con vuelo y hotel elegidos, en Chromium y Firefox:

![Chromium, detalle de Cusco](docs/capturas/chromium-detalle.png)
![Firefox, detalle de Cusco](docs/capturas/firefox-detalle.png)

Firefox en vista responsiva (390 px), resumen del viaje:

![Firefox, vista móvil](docs/capturas/firefox-movil.png)

Error del servidor simulado en la consulta GraphQL, con Reintentar y una alternativa:

![Chromium, error del servidor](docs/capturas/chromium-error-servidor.png)

Firefox con service workers desactivados: la app sigue funcionando en modo alternativo.

![Firefox, service workers desactivados](docs/capturas/firefox-service-workers-desactivados.png)
![Firefox, MSW en modo fallback](docs/capturas/firefox-modo-fallback.png)

## Limitaciones

- Los datos son simulados y se pierden al recargar (no hay persistencia).
- El total del viaje es para 1 pasajero.
- Con GitHub Pages, un enlace profundo responde con estado HTTP 404 aunque la página se vea bien (lo entrega `404.html`).