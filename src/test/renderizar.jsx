import { ApolloProvider } from '@apollo/client/react'
import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import App from '../App.jsx'
import { clienteGraphql } from '../graphql/cliente.js'

// La app completa en una ruta inicial. MemoryRouter reemplaza a BrowserRouter de main.jsx.
export function renderizarApp(ruta = '/') {
  const usuario = userEvent.setup()
  const resultado = render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  )
  return { usuario, ...resultado }
}

// Un componente suelto con lo que necesita alrededor: router (por los Link) y Apollo.
export function renderizarConProveedores(elemento) {
  const usuario = userEvent.setup()
  const resultado = render(
    <ApolloProvider client={clienteGraphql}>
      <MemoryRouter>{elemento}</MemoryRouter>
    </ApolloProvider>,
  )
  return { usuario, ...resultado }
}

// Esperas largas: los errores del servidor se muestran después de 3 intentos (500 ms + 1 s de espera).
export const ESPERA_REINTENTOS = { timeout: 4000 }