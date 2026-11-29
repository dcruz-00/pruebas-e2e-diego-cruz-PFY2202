import { describe, expect, test } from '@jest/globals'
import { cambiarModo, debeOmitirCampos, MODOS, obtenerModo, simularFalla } from './simulacion.js'

describe('simulación de fallas', () => {
  test('parte en modo normal y sin fallas', async () => {
    expect(obtenerModo('rest')).toBe('normal')
    await expect(simularFalla('rest')).resolves.toBeNull()
  })

  test('cada modo del panel tiene su etiqueta', () => {
    expect(MODOS.map((m) => m.valor)).toEqual(['normal', 'lenta', 'transitoria', 'servidor', 'red', 'invalida', 'incompleta'])
  })

  test('el modo de una API no afecta a la otra', () => {
    cambiarModo('rest', 'servidor')
    expect(obtenerModo('rest')).toBe('servidor')
    expect(obtenerModo('graphql')).toBe('normal')
  })

  test('"servidor" responde 500', async () => {
    cambiarModo('graphql', 'servidor')
    const respuesta = await simularFalla('graphql')
    expect(respuesta.status).toBe(500)
  })

  test('"red" responde un error de red', async () => {
    cambiarModo('rest', 'red')
    const respuesta = await simularFalla('rest')
    expect(respuesta.type).toBe('error')
  })

  test('"invalida" responde HTML en vez de JSON', async () => {
    cambiarModo('rest', 'invalida')
    const respuesta = await simularFalla('rest')
    expect(respuesta.headers.get('Content-Type')).toBe('text/html')
  })

  test('"transitoria" falla 2 veces con 503 y luego responde normal', async () => {
    cambiarModo('rest', 'transitoria')
    expect((await simularFalla('rest')).status).toBe(503)
    expect((await simularFalla('rest')).status).toBe(503)
    await expect(simularFalla('rest')).resolves.toBeNull()
  })

  test('"lenta" no falla: solo demora (sin latencia en las pruebas)', async () => {
    cambiarModo('rest', 'lenta')
    await expect(simularFalla('rest')).resolves.toBeNull()
  })

  test('"incompleta" pide omitir campos sin fallar', async () => {
    cambiarModo('rest', 'incompleta')
    expect(debeOmitirCampos('rest')).toBe(true)
    expect(debeOmitirCampos('graphql')).toBe(false)
    await expect(simularFalla('rest')).resolves.toBeNull()
  })
})