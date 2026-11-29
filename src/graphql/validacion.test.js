import { describe, expect, test } from '@jest/globals'
import { ErrorApi } from '../api/errores.js'
import { hotel, vuelo } from '../test/fixtures.js'
import { leerOpcionesViaje } from './validacion.js'

describe('leerOpcionesViaje', () => {
  test('devuelve vuelos y hoteles cuando la estructura es correcta', () => {
    expect(leerOpcionesViaje({ vuelos: [vuelo], hoteles: [hotel] })).toEqual({ vuelos: [vuelo], hoteles: [hotel] })
  })

  test('acepta listas vacías', () => {
    expect(leerOpcionesViaje({ vuelos: [], hoteles: [] })).toEqual({ vuelos: [], hoteles: [] })
  })

  test.each([
    ['sin data', null],
    ['sin hoteles', { vuelos: [vuelo] }],
    ['vuelo con fecha mal escrita', { vuelos: [{ ...vuelo, fechaSalida: '15/01/2027' }], hoteles: [] }],
    ['vuelo con precio negativo', { vuelos: [{ ...vuelo, precio: -1 }], hoteles: [] }],
    ['hotel sin disponibilidad booleana', { vuelos: [], hoteles: [{ ...hotel, disponible: 'sí' }] }],
    ['hotel sin nombre', { vuelos: [], hoteles: [{ ...hotel, nombre: '' }] }],
  ])('rechaza datos incompletos: %s', (_caso, data) => {
    expect(() => leerOpcionesViaje(data)).toThrow(ErrorApi)
  })

  test('el error indica qué parte llegó incompleta', () => {
    expect(() => leerOpcionesViaje({ vuelos: [vuelo] })).toThrow('La información de los hoteles llegó incompleta')
  })
})