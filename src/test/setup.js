import '@testing-library/jest-dom/jest-globals'
import { afterAll, afterEach, beforeAll } from '@jest/globals'
import { desactivarLatencia } from '../mocks/simulacion.js'
import { servidor } from './servidor.js'

desactivarLatencia()

// onUnhandledRequest 'error': una petición sin handler hace fallar la prueba
// en vez de salir a la red real.
beforeAll(() => servidor.listen({ onUnhandledRequest: 'error' }))
afterEach(() => servidor.resetHandlers())
afterAll(() => servidor.close())