import '@testing-library/jest-dom/jest-globals'
import { afterAll, afterEach, beforeAll } from '@jest/globals'
import { cleanup } from '@testing-library/react'
import { invalidarConsultas } from '../api/consultas.js'
import { clienteGraphql } from '../graphql/cliente.js'
import { cambiarModo, desactivarLatencia } from '../mocks/simulacion.js'
import { servidor } from './servidor.js'

desactivarLatencia()

// onUnhandledRequest 'error': una petición sin handler hace fallar la prueba
// en vez de salir a la red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }))

// La caché REST, la caché de Apollo y el modo de falla son estado de módulo:
// se reinician para que cada prueba parta igual que la anterior.
afterEach(async () => {
  cleanup()
  // El almacén libera las consultas en un setTimeout(0) después de desmontar.
  await new Promise((resolver) => setTimeout(resolver, 0))
  invalidarConsultas()
  await clienteGraphql.clearStore()
  cambiarModo('rest', 'normal')
  cambiarModo('graphql', 'normal')
  servidor.resetHandlers()
})

afterAll(() => servidor.close())