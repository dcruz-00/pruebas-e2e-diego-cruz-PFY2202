import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { hotel, hotelAgotado, hotelEnMarzo, vuelo } from '../test/fixtures.js'
import ListaHoteles from './ListaHoteles.jsx'

const renderizar = (props) =>
  render(<ListaHoteles hoteles={[hotel]} vuelo={null} seleccionadoId={null} onElegir={() => {}} {...props} />)

describe('ListaHoteles', () => {
  test('muestra estrellas, fechas, habitaciones y precio por noche', () => {
    renderizar()
    expect(screen.getByRole('img', { name: '4 estrellas' })).toHaveTextContent('★★★★')
    expect(screen.getByText('Habitaciones del 1 ene 2027 al 28 feb 2027')).toBeInTheDocument()
    expect(screen.getByText('6 habitaciones disponibles')).toBeInTheDocument()
    expect(screen.getByText('$78.000')).toBeInTheDocument()
  })

  test('al elegir un hotel entrega el hotel completo', async () => {
    const onElegir = jest.fn()
    renderizar({ onElegir })
    await userEvent.click(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' }))
    expect(onElegir).toHaveBeenCalledWith(hotel)
  })

  test('un hotel sin habitaciones no se puede elegir', () => {
    renderizar({ hoteles: [hotelAgotado] })
    expect(screen.getByText('Sin habitaciones')).toBeInTheDocument()
    expect(screen.getByRole('button')).toBeDisabled()
  })

  test('con un vuelo elegido bloquea los hoteles que no cubren sus fechas', () => {
    renderizar({ hoteles: [hotel, hotelEnMarzo], vuelo })
    expect(screen.getByText('No disponible en las fechas de tu vuelo')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Elegir hotel Hotel Laguna' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Elegir hotel Casa del Inca' })).toBeEnabled()
  })

  test('una estrella en singular y 1 habitación en singular', () => {
    renderizar({ hoteles: [{ ...hotel, estrellas: 1, habitacionesDisponibles: 1 }] })
    expect(screen.getByRole('img', { name: '1 estrella' })).toBeInTheDocument()
    expect(screen.getByText('1 habitación disponible')).toBeInTheDocument()
  })

  test('sin hoteles muestra el estado vacío', () => {
    renderizar({ hoteles: [] })
    expect(screen.getByText('Todavía no tenemos hoteles en este destino.')).toBeInTheDocument()
  })
})