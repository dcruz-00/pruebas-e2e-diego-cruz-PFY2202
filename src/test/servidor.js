import { setupServer } from 'msw/node'
import { handlers } from '../mocks/handlers.js'

// Los mismos handlers que usa el navegador, pero interceptando fetch dentro de Node.
export const servidor = setupServer(...handlers)