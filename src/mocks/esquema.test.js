import { describe, expect, test } from '@jest/globals'
import { ejecutarConsulta } from './esquema.js'

const CONSULTA = `
  query ($destinoId: ID!) {
    vuelos(destinoId: $destinoId) { codigo disponible }
    hoteles(destinoId: $destinoId) { nombre disponible }
  }
`

describe('esquema GraphQL simulado', () => {
  test('devuelve solo los campos pedidos y calcula la disponibilidad', async () => {
    const { data, errors } = await ejecutarConsulta(CONSULTA, { destinoId: 'madrid' })
    expect(errors).toBeUndefined()
    expect(data.vuelos).toEqual([
      { codigo: 'PA 1150', disponible: true },
      { codigo: 'CV 1402', disponible: true },
    ])
    expect(data.hoteles).toEqual([
      { nombre: 'Hotel Gran Vía', disponible: true },
      { nombre: 'Pensión Lavapiés', disponible: false }, // 0 habitaciones
    ])
  })

  test('un destino inexistente responde NOT_FOUND', async () => {
    const { errors } = await ejecutarConsulta(CONSULTA, { destinoId: 'atlantida' })
    expect(errors[0].message).toBe('No existe el destino "atlantida".')
    expect(errors[0].extensions.code).toBe('NOT_FOUND')
  })

  test('valida la consulta contra el esquema', async () => {
    const { errors } = await ejecutarConsulta('{ trenes { id } }', {})
    expect(errors[0].message).toMatch(/trenes/)
  })
})