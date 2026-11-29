import { describe, expect, test } from '@jest/globals'
import { ErrorApi, esCancelacion } from './errores.js'

describe('ErrorApi', () => {
  test('guarda mensaje, tipo y estado HTTP', () => {
    const error = new ErrorApi('Falló', { tipo: 'servidor', estado: 500 })
    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('ErrorApi')
    expect(error.message).toBe('Falló')
    expect(error.tipo).toBe('servidor')
    expect(error.estado).toBe(500)
  })

  test('el estado es null si no se indica', () => {
    expect(new ErrorApi('x', { tipo: 'red' }).estado).toBeNull()
  })

  test.each([
    ['red', true],
    ['servidor', true],
    ['no-encontrado', false],
    ['solicitud', false],
    ['respuesta-invalida', false],
    ['respuesta-incompleta', false],
    ['consulta', false],
  ])('tipo "%s" → reintentable %s', (tipo, esperado) => {
    expect(new ErrorApi('x', { tipo }).reintentable).toBe(esperado)
  })
})

describe('esCancelacion', () => {
  test('reconoce el AbortError de fetch', () => {
    expect(esCancelacion(new DOMException('cancelada', 'AbortError'))).toBe(true)
    expect(esCancelacion(new Error('otra cosa'))).toBe(false)
    expect(esCancelacion(undefined)).toBe(false)
  })
})