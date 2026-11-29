import { describe, expect, jest, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { vuelo, vueloAgotado } from '../test/fixtures.js'
import ListaVuelos from './ListaVuelos.jsx'

describe('ListaVuelos', () => {
  test('muestra fechas, noches, asientos y precio de cada vuelo', () => {
    render(<ListaVuelos vuelos={[vuelo]} seleccionadoId={null} onElegir={() => {}} />)
    const item = screen.getByRole('listitem')
    expect(item).toHaveTextContent('Andes Air · AA 412')
    expect(item).toHaveTextContent('15 ene 2027 → 22 ene 2027 · 7 noches')
    expect(item).toHaveTextContent('12 asientos disponibles')
    expect(item).toHaveTextContent('$389.990')
  })

  test('al elegir un vuelo entrega el vuelo completo', async () => {
    const onElegir = jest.fn()
    render(<ListaVuelos vuelos={[vuelo]} seleccionadoId={null} onElegir={onElegir} />)
    await userEvent.click(screen.getByRole('button', { name: 'Elegir vuelo AA 412' }))
    expect(onElegir).toHaveBeenCalledWith(vuelo)
  })

  test('marca el vuelo elegido', () => {
    render(<ListaVuelos vuelos={[vuelo]} seleccionadoId={vuelo.id} onElegir={() => {}} />)
    expect(screen.getByRole('button', { name: /AA 412/ })).toHaveAttribute('aria-pressed', 'true')
  })

  test('un vuelo agotado no se puede elegir', () => {
    render(<ListaVuelos vuelos={[vuelo, vueloAgotado]} seleccionadoId={null} onElegir={() => {}} />)
    const [, agotado] = screen.getAllByRole('listitem')
    expect(within(agotado).getByText('Agotado')).toBeInTheDocument()
    expect(within(agotado).getByRole('button')).toBeDisabled()
    expect(screen.queryByText(/Todos los vuelos/)).not.toBeInTheDocument()
  })

  test('avisa cuando todos los vuelos están agotados', () => {
    render(<ListaVuelos vuelos={[vueloAgotado]} seleccionadoId={null} onElegir={() => {}} />)
    expect(screen.getByText(/Todos los vuelos a este destino están agotados/)).toBeInTheDocument()
  })

  test('sin vuelos muestra el estado vacío', () => {
    render(<ListaVuelos vuelos={[]} seleccionadoId={null} onElegir={() => {}} />)
    expect(screen.getByText('No hay vuelos programados para este destino.')).toBeInTheDocument()
  })
})