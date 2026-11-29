import { describe, expect, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import AvisoCarga from './AvisoCarga.jsx'

describe('AvisoCarga', () => {
  test('en el primer intento muestra el mensaje', () => {
    render(<AvisoCarga mensaje="Cargando destinos…" maxIntentos={3} />)
    expect(screen.getByRole('status')).toHaveTextContent('Cargando destinos…')
  })

  test('desde el segundo intento avisa que está reintentando', () => {
    render(<AvisoCarga mensaje="Cargando destinos…" intento={2} maxIntentos={3} />)
    expect(screen.getByRole('status')).toHaveTextContent('Reintentando… (intento 2 de 3)')
  })
})