import { describe, expect, test } from '@jest/globals'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import TarjetaDestino from './TarjetaDestino.jsx'

const destino = { id: 'cusco', nombre: 'Cusco', pais: 'Perú', actividades: ['Machu Picchu', 'Valle Sagrado'] }

describe('TarjetaDestino', () => {
  test('enlaza al detalle y lista las actividades', () => {
    render(<ul><TarjetaDestino destino={destino} /></ul>, { wrapper: MemoryRouter })

    expect(screen.getByRole('link', { name: 'Cusco' })).toHaveAttribute('href', '/destinos/cusco')
    expect(screen.getByText('Perú')).toBeInTheDocument()
    const actividades = screen.getByRole('list', { name: 'Actividades populares' })
    expect(within(actividades).getAllByRole('listitem').map((li) => li.textContent)).toEqual(['Machu Picchu', 'Valle Sagrado'])
  })
})