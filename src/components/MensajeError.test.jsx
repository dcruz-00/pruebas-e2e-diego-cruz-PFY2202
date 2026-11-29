import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { ErrorApi } from '../api/errores.js'
import MensajeError from './MensajeError.jsx'

const renderizar = (props) => render(<MensajeError {...props} />, { wrapper: MemoryRouter })

describe('MensajeError', () => {
  test.each([
    ['red', 'Sin conexión'],
    ['servidor', 'Error del servidor'],
    ['no-encontrado', 'No encontramos lo que buscas'],
    ['solicitud', 'Solicitud rechazada'],
    ['respuesta-invalida', 'Respuesta ilegible'],
    ['respuesta-incompleta', 'Datos incompletos'],
    ['consulta', 'Consulta rechazada'],
    ['otro', 'Error inesperado'],
  ])('tipo "%s" → título "%s"', (tipo, titulo) => {
    renderizar({ error: new ErrorApi('Detalle del error', { tipo }) })
    const alerta = screen.getByRole('alert')
    expect(alerta).toHaveTextContent(titulo)
    expect(alerta).toHaveTextContent('Detalle del error')
  })

  test('el botón Reintentar llama a onReintentar', async () => {
    const onReintentar = jest.fn()
    renderizar({ error: new ErrorApi('x', { tipo: 'servidor' }), onReintentar })
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(onReintentar).toHaveBeenCalledTimes(1)
  })

  test('no ofrece reintentar un 404 ni cuando no hay onReintentar', () => {
    const { rerender } = renderizar({ error: new ErrorApi('x', { tipo: 'no-encontrado' }), onReintentar: () => {} })
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()

    rerender(<MensajeError error={new ErrorApi('x', { tipo: 'servidor' })} />)
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  test('informa los intentos solo si hubo más de uno', () => {
    const { rerender } = renderizar({ error: new ErrorApi('x', { tipo: 'servidor' }), intentos: 3 })
    expect(screen.getByText('Se intentó 3 veces sin éxito.')).toBeInTheDocument()

    rerender(<MensajeError error={new ErrorApi('x', { tipo: 'servidor' })} intentos={1} />)
    expect(screen.queryByText(/Se intentó/)).not.toBeInTheDocument()
  })

  test('muestra el enlace alternativo', () => {
    renderizar({ error: new ErrorApi('x', { tipo: 'red' }), alternativa: { to: '/destinos', texto: 'Elegir otro destino' } })
    expect(screen.getByRole('link', { name: 'Elegir otro destino' })).toHaveAttribute('href', '/destinos')
  })
})