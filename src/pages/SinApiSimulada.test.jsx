import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import SinApiSimulada from './SinApiSimulada.jsx'

describe('SinApiSimulada', () => {
  test('explica que la API simulada no pudo iniciar y qué hacer', () => {
    render(<SinApiSimulada />)
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo iniciar la API simulada')
    expect(screen.getByText('Recarga la página.')).toBeInTheDocument()
  })
})