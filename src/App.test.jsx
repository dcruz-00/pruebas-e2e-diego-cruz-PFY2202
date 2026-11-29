import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App.jsx'

describe('App', () => {
  test('muestra el inicio con el enlace a los destinos', () => {
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')
  })
})