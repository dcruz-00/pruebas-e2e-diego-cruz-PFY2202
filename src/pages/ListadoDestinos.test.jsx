import { describe, expect, test } from '@jest/globals'
import { screen } from '@testing-library/react'
import { cambiarModo } from '../mocks/simulacion.js'
import { ESPERA_REINTENTOS, renderizarApp } from '../test/renderizar.jsx'

// Pruebas de integración: la página consulta la API REST simulada (MSW) de verdad.
// Las tarjetas son los enlaces que llevan al detalle de un destino.
const tarjetas = () =>
  screen.getAllByRole('link').filter((enlace) => enlace.getAttribute('href').startsWith('/destinos/'))

describe('ListadoDestinos', () => {
  test('muestra el aviso de carga y luego los 7 destinos', async () => {
    renderizarApp('/destinos')
    expect(screen.getByRole('status')).toHaveTextContent('Cargando destinos…')

    expect(await screen.findByText('7 destinos disponibles')).toBeInTheDocument()
    expect(tarjetas()).toHaveLength(7)
    expect(screen.getByRole('link', { name: 'Río de Janeiro' })).toHaveAttribute('href', '/destinos/rio-de-janeiro')
  })

  test('busca por país sin importar tildes ni mayúsculas', async () => {
    const { usuario } = renderizarApp('/destinos')
    await screen.findByText('7 destinos disponibles')

    await usuario.type(screen.getByRole('searchbox'), 'PERU')
    expect(screen.getByText('1 destino coincide con la búsqueda')).toBeInTheDocument()
    expect(tarjetas().map((t) => t.textContent)).toEqual(['Cusco'])
  })

  test('busca por actividad', async () => {
    const { usuario } = renderizarApp('/destinos')
    await screen.findByText('7 destinos disponibles')

    await usuario.type(screen.getByRole('searchbox'), 'playa')
    expect(tarjetas().map((t) => t.textContent)).toEqual(['Cancún', 'Río de Janeiro'])
  })

  test('sin coincidencias ofrece limpiar la búsqueda', async () => {
    const { usuario } = renderizarApp('/destinos')
    await screen.findByText('7 destinos disponibles')

    await usuario.type(screen.getByRole('searchbox'), 'antártica')
    expect(screen.getByText('No hay destinos que coincidan con «antártica».')).toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Limpiar búsqueda' }))
    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(tarjetas()).toHaveLength(7)
  })

  test('un error del servidor se muestra tras 3 intentos y se puede reintentar', async () => {
    cambiarModo('rest', 'servidor')
    const { usuario } = renderizarApp('/destinos')

    const alerta = await screen.findByRole('alert', {}, ESPERA_REINTENTOS)
    expect(alerta).toHaveTextContent('Error del servidor')
    expect(alerta).toHaveTextContent('Se intentó 3 veces sin éxito.')
    expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument()

    cambiarModo('rest', 'normal')
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('7 destinos disponibles')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  test('una falla transitoria se recupera sola con los reintentos automáticos', async () => {
    cambiarModo('rest', 'transitoria')
    renderizarApp('/destinos')

    expect(await screen.findByText('Reintentando… (intento 2 de 3)')).toBeInTheDocument()
    expect(await screen.findByText('7 destinos disponibles', {}, ESPERA_REINTENTOS)).toBeInTheDocument()
  })

  test('una respuesta incompleta no se muestra y no se reintenta sola', async () => {
    cambiarModo('rest', 'incompleta')
    renderizarApp('/destinos')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('Datos incompletos')
    expect(alerta).not.toHaveTextContent('Se intentó')
  })
})