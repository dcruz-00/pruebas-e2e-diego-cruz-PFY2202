import { describe, expect, test } from '@jest/globals'
import { diasEntre, formatearFecha, formatearPrecio, normalizar, pluralizar } from './formato.js'

describe('formato', () => {
  test('formatearPrecio usa pesos chilenos con separador de miles', () => {
    expect(formatearPrecio(389990)).toBe('$389.990')
    expect(formatearPrecio(0)).toBe('$0')
  })

  test('formatearFecha no corre el día por la zona horaria', () => {
    expect(formatearFecha('2027-01-15')).toBe('15 ene 2027')
    expect(formatearFecha('2027-12-31')).toBe('31 dic 2027')
  })

  test('diasEntre cuenta los días entre dos fechas ISO', () => {
    expect(diasEntre('2027-01-15', '2027-01-22')).toBe(7)
    expect(diasEntre('2027-02-25', '2027-03-04')).toBe(7) // cruza fin de mes
    expect(diasEntre('2027-01-15', '2027-01-15')).toBe(0)
  })

  test.each([
    [1, '1 noche'],
    [2, '2 noches'],
    [0, '0 noches'],
  ])('pluralizar(%i) → "%s"', (cantidad, esperado) => {
    expect(pluralizar(cantidad, 'noche', 'noches')).toBe(esperado)
  })

  test('normalizar quita tildes y mayúsculas', () => {
    expect(normalizar('Río de JANEIRO')).toBe('rio de janeiro')
    expect(normalizar('Perú')).toBe(normalizar('peru'))
  })
})