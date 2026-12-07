import { defineConfig } from 'cypress'

export default defineConfig({
  e2e: {
    // Servidor de desarrollo de Vite (npm run dev). La API simulada (MSW) corre dentro de la página.
    baseUrl: 'http://localhost:5173',
    // Sin archivo de soporte: las pruebas solo usan los comandos de Cypress.
    supportFile: false,
    // La API simulada tarda 700–900 ms por respuesta y, ante un error 5xx, reintenta con esperas
    // de 500 ms y 1 s: el mensaje de error final puede tardar unos 4 s en aparecer.
    defaultCommandTimeout: 10000,
  },
  fixturesFolder: false,
  video: false,
})
