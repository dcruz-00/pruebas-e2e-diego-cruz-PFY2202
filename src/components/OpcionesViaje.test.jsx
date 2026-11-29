import { describe, expect, test } from '@jest/globals'
import { screen, within } from '@testing-library/react'
import { cambiarModo } from '../mocks/simulacion.js'
import { ESPERA_REINTENTOS, renderizarConProveedores } from '../test/renderizar.jsx'
import OpcionesViaje from './OpcionesViaje.jsx'

// Integración con Apollo Client: la consulta GraphQL la responde el handler de MSW
// (src/mocks/graphql.js), que la ejecuta contra el esquema simulado.
const renderizar = (destinoId) => renderizarConProveedores(<OpcionesViaje destinoId={destinoId} />)

const resumen = () => screen.getByRole('complementary', { name: 'Tu viaje' })
const total = () => within(resumen()).getByText('Total estimado').nextSibling

describe('OpcionesViaje', () => {
  test('carga los vuelos y hoteles del destino', async () => {
    renderizar('cusco')
    expect(screen.getByText('Buscando vuelos y hoteles…')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Vuelos y hoteles' })).toHaveAttribute('aria-busy', 'true')

    expect(await screen.findByText('Andes Air · AA 412')).toBeInTheDocument()
    expect(screen.getByText('Cóndor Vuelos · CV 208')).toBeInTheDocument()
    expect(screen.getByText('Casa del Inca')).toBeInTheDocument()
    expect(screen.getByText('Hostal San Blas')).toBeInTheDocument()
    expect(within(resumen()).getByText('Elige un vuelo')).toBeInTheDocument()
  })

  test('elegir vuelo y hotel calcula el total del viaje', async () => {
    const { usuario } = renderizar('cusco')

    await usuario.click(await screen.findByRole('button', { name: 'Elegir vuelo AA 412' }))
    expect(total()).toHaveTextContent('$389.990')

    await usuario.click(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' }))
    // 389.990 + 7 noches × 78.000
    expect(total()).toHaveTextContent('$935.990')
  })

  test('hacer clic de nuevo en lo elegido lo quita', async () => {
    const { usuario } = renderizar('cusco')
    const botonVuelo = await screen.findByRole('button', { name: 'Elegir vuelo AA 412' })

    await usuario.click(botonVuelo)
    expect(botonVuelo).toHaveAttribute('aria-pressed', 'true')
    await usuario.click(botonVuelo)
    expect(botonVuelo).toHaveAttribute('aria-pressed', 'false')

    const botonHotel = screen.getByRole('button', { name: /hotel Casa del Inca/ })
    await usuario.click(botonHotel)
    await usuario.click(botonHotel)
    expect(within(resumen()).getByText('Opcional')).toBeInTheDocument()
  })

  test('cambiar a un vuelo con otras fechas descarta el hotel que ya no sirve', async () => {
    const { usuario } = renderizar('cusco')

    // Hostal San Blas tiene habitaciones del 10 al 31 de enero: cubre AA 412 (15–22 ene).
    await usuario.click(await screen.findByRole('button', { name: 'Elegir vuelo AA 412' }))
    await usuario.click(screen.getByRole('button', { name: 'Elegir hotel Hostal San Blas' }))
    expect(within(resumen()).getByText('Hostal San Blas')).toBeInTheDocument()

    // CV 208 viaja en febrero: el hostal queda fuera de fechas y se quita del resumen.
    await usuario.click(screen.getByRole('button', { name: 'Elegir vuelo CV 208' }))
    expect(within(resumen()).queryByText('Hostal San Blas')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /hotel Hostal San Blas/ })).toBeDisabled()
    expect(screen.getByText('No disponible en las fechas de tu vuelo')).toBeInTheDocument()
  })

  test('cambiar a un vuelo que el hotel sí cubre conserva el hotel', async () => {
    const { usuario } = renderizar('cusco')

    await usuario.click(await screen.findByRole('button', { name: 'Elegir vuelo AA 412' }))
    await usuario.click(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' }))
    await usuario.click(screen.getByRole('button', { name: 'Elegir vuelo CV 208' }))

    expect(within(resumen()).getByText('Casa del Inca')).toBeInTheDocument()
    expect(total()).toHaveTextContent('$898.500') // 352.500 + 7 × 78.000
  })

  test('los botones Quitar del resumen limpian la selección', async () => {
    const { usuario } = renderizar('cusco')
    await usuario.click(await screen.findByRole('button', { name: 'Elegir vuelo AA 412' }))
    await usuario.click(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' }))

    await usuario.click(screen.getByRole('button', { name: 'Quitar hotel' }))
    expect(within(resumen()).getByText('Opcional')).toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Quitar vuelo' }))
    expect(within(resumen()).getByText('Elige un vuelo')).toBeInTheDocument()
  })

  test('un destino sin hoteles muestra el estado vacío', async () => {
    renderizar('san-pedro-de-atacama')
    expect(await screen.findByText('Todavía no tenemos hoteles en este destino.')).toBeInTheDocument()
  })

  test('un destino con todos los vuelos agotados lo avisa', async () => {
    renderizar('tokio')
    expect(await screen.findByText(/Todos los vuelos a este destino están agotados/)).toBeInTheDocument()
  })

  test('un destino que GraphQL no conoce responde "No encontramos lo que buscas"', async () => {
    renderizar('atlantida')
    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No encontramos lo que buscas')
    expect(alerta).toHaveTextContent('No existe el destino "atlantida".')
  })

  test('un error del servidor se muestra tras los reintentos y se puede reintentar', async () => {
    cambiarModo('graphql', 'servidor')
    const { usuario } = renderizar('madrid')

    expect(await screen.findByRole('alert', {}, ESPERA_REINTENTOS)).toHaveTextContent('Error del servidor')
    expect(screen.getByRole('link', { name: 'Elegir otro destino' })).toHaveAttribute('href', '/destinos')

    cambiarModo('graphql', 'normal')
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Hotel Gran Vía')).toBeInTheDocument()
  })

  test('si reintentar vuelve a fallar, el error sigue en pantalla', async () => {
    cambiarModo('graphql', 'invalida')
    const { usuario } = renderizar('madrid')

    expect(await screen.findByRole('alert')).toHaveTextContent('Respuesta ilegible')
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Respuesta ilegible')
  })

  test('sin conexión muestra "Sin conexión"', async () => {
    cambiarModo('graphql', 'red')
    renderizar('madrid')
    expect(await screen.findByRole('alert', {}, ESPERA_REINTENTOS)).toHaveTextContent('Sin conexión')
  })

  test('una respuesta sin hoteles se rechaza como incompleta', async () => {
    cambiarModo('graphql', 'incompleta')
    renderizar('madrid')
    expect(await screen.findByRole('alert')).toHaveTextContent('Datos incompletos')
  })
})