import { describe, expect, jest, test } from '@jest/globals'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import BotonElegir from './BotonElegir.jsx'

describe('BotonElegir', () => {
  test('el nombre accesible incluye la descripción y aria-pressed indica si está elegido', () => {
    const { rerender } = render(<BotonElegir seleccionado={false} onClick={() => {}} descripcion="vuelo AA 412" />)
    const boton = screen.getByRole('button', { name: 'Elegir vuelo AA 412' })
    expect(boton).toHaveAttribute('aria-pressed', 'false')

    rerender(<BotonElegir seleccionado onClick={() => {}} descripcion="vuelo AA 412" />)
    expect(screen.getByRole('button', { name: 'Elegido ✓ vuelo AA 412' })).toHaveAttribute('aria-pressed', 'true')
  })

  test('llama a onClick al hacer clic', async () => {
    const onClick = jest.fn()
    render(<BotonElegir seleccionado={false} onClick={onClick} descripcion="hotel X" />)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  test('deshabilitado no responde al clic', async () => {
    const onClick = jest.fn()
    render(<BotonElegir seleccionado={false} disabled onClick={onClick} descripcion="hotel X" />)
    expect(screen.getByRole('button')).toBeDisabled()
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })
})