import { describe, expect, test } from '@jest/globals'
import { screen } from '@testing-library/react'
import { obtenerModo } from '../mocks/simulacion.js'
import { ESPERA_REINTENTOS, renderizarApp } from '../test/renderizar.jsx'

// El panel cambia el modo de la API simulada y vuelve a consultar lo que está en pantalla.
describe('PanelFallas', () => {
  test('activar una falla REST vuelve a consultar y muestra el error', async () => {
    const { usuario } = renderizarApp('/destinos')
    await screen.findByText('7 destinos disponibles')

    await usuario.click(screen.getByText('Simular fallas de la API'))
    await usuario.selectOptions(screen.getByLabelText('API REST (destinos)'), 'Respuesta incompleta (faltan campos)')

    expect(obtenerModo('rest')).toBe('incompleta')
    expect(screen.getByText('activa')).toBeInTheDocument()
    expect(await screen.findByRole('alert')).toHaveTextContent('Datos incompletos')

    await usuario.selectOptions(screen.getByLabelText('API REST (destinos)'), 'Normal')
    expect(await screen.findByText('7 destinos disponibles')).toBeInTheDocument()
    expect(screen.queryByText('activa')).not.toBeInTheDocument()
  })

  test('activar una falla GraphQL vuelve a consultar los vuelos y hoteles', async () => {
    const { usuario } = renderizarApp('/destinos/cusco')
    await screen.findByText('Casa del Inca')

    await usuario.selectOptions(screen.getByLabelText('API GraphQL (vuelos y hoteles)'), 'Error del servidor (500)')

    expect(obtenerModo('graphql')).toBe('servidor')
    expect(await screen.findByRole('alert', {}, ESPERA_REINTENTOS)).toHaveTextContent('Error del servidor')
  })
})