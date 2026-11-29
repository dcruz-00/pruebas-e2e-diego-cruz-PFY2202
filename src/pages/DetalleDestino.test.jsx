import { describe, expect, test } from '@jest/globals'
import { screen } from '@testing-library/react'
import { cambiarModo } from '../mocks/simulacion.js'
import { ESPERA_REINTENTOS, renderizarApp } from '../test/renderizar.jsx'

describe('DetalleDestino', () => {
  test('muestra el destino de la API REST y luego sus vuelos y hoteles de GraphQL', async () => {
    renderizarApp('/destinos/cusco')
    expect(screen.getByText('Cargando destino…')).toBeInTheDocument()

    expect(await screen.findByRole('heading', { level: 1, name: 'Cusco' })).toBeInTheDocument()
    expect(screen.getByText('Español y quechua')).toBeInTheDocument()
    expect(screen.getByText('Sol peruano (PEN)')).toBeInTheDocument()
    expect(screen.getByText('Buscando vuelos y hoteles…')).toBeInTheDocument()

    expect(await screen.findByRole('button', { name: 'Elegir vuelo AA 412' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' })).toBeInTheDocument()
  })

  test('un destino inexistente muestra el 404 sin botón Reintentar', async () => {
    renderizarApp('/destinos/atlantida')

    const alerta = await screen.findByRole('alert')
    expect(alerta).toHaveTextContent('No encontramos lo que buscas')
    expect(alerta).toHaveTextContent('No existe el destino "atlantida".')
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ver todos los destinos' })).toHaveAttribute('href', '/destinos')
  })

  test('sin conexión muestra el error y se recupera al reintentar', async () => {
    cambiarModo('rest', 'red')
    const { usuario } = renderizarApp('/destinos/madrid')

    expect(await screen.findByRole('alert', {}, ESPERA_REINTENTOS)).toHaveTextContent('Sin conexión')

    cambiarModo('rest', 'normal')
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Madrid' })).toBeInTheDocument()
  })

  test('una respuesta ilegible muestra "Respuesta ilegible"', async () => {
    cambiarModo('rest', 'invalida')
    renderizarApp('/destinos/madrid')
    expect(await screen.findByRole('alert')).toHaveTextContent('Respuesta ilegible')
  })
})