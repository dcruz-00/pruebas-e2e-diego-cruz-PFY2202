import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { hotel, vuelo } from '../test/fixtures.js'
import ResumenViaje from './ResumenViaje.jsx'

const renderizar = (props) =>
  render(<ResumenViaje vuelo={null} hotel={null} onQuitarVuelo={() => {}} onQuitarHotel={() => {}} {...props} />)

describe('ResumenViaje', () => {
  test('sin vuelo pide elegir uno y no muestra total', () => {
    renderizar()
    expect(screen.getByText('Elige un vuelo')).toBeInTheDocument()
    expect(screen.getByText('Opcional')).toBeInTheDocument()
    expect(screen.getByText('Elige un vuelo para calcular el total del viaje.')).toBeInTheDocument()
    expect(screen.queryByText('Total estimado')).not.toBeInTheDocument()
  })

  test('solo con vuelo, el total es el precio del vuelo', () => {
    renderizar({ vuelo })
    expect(screen.getByText('AA 412 · $389.990')).toBeInTheDocument()
    expect(screen.getByText('Total estimado').nextSibling).toHaveTextContent('$389.990')
  })

  test('con vuelo y hotel suma las noches del vuelo por el precio por noche', () => {
    renderizar({ vuelo, hotel })
    // 389.990 + 7 noches × 78.000 = 935.990
    expect(screen.getByText('7 noches × $78.000')).toBeInTheDocument()
    expect(screen.getByText('Total estimado').nextSibling).toHaveTextContent('$935.990')
  })

  test('un hotel sin vuelo se muestra, pero no se calcula el total', () => {
    renderizar({ hotel })
    expect(screen.getByText('Casa del Inca')).toBeInTheDocument()
    expect(screen.queryByText(/noches ×/)).not.toBeInTheDocument()
    expect(screen.queryByText('Total estimado')).not.toBeInTheDocument()
  })

  test('los botones Quitar llaman a su función', async () => {
    const onQuitarVuelo = jest.fn()
    const onQuitarHotel = jest.fn()
    renderizar({ vuelo, hotel, onQuitarVuelo, onQuitarHotel })

    await userEvent.click(screen.getByRole('button', { name: 'Quitar vuelo' }))
    await userEvent.click(screen.getByRole('button', { name: 'Quitar hotel' }))
    expect(onQuitarVuelo).toHaveBeenCalledTimes(1)
    expect(onQuitarHotel).toHaveBeenCalledTimes(1)
  })
})