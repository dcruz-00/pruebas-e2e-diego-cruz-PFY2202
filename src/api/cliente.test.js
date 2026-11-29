import { describe, expect, test } from '@jest/globals'
import { http, HttpResponse } from 'msw/http'
import { servidor } from '../test/servidor.js'
import { obtenerJSON } from './cliente.js'

// Cada prueba reemplaza /api/prueba con la respuesta que quiere simular.
// servidor.use agrega un handler solo para esa prueba (setup.js los reinicia después).
const URL = '/api/prueba'
const responder = (resolver) => servidor.use(http.get(URL, resolver))

async function capturarError(promesa) {
  try {
    await promesa
  } catch (error) {
    return error
  }
  throw new Error('Se esperaba que la promesa fallara')
}

describe('obtenerJSON', () => {
  test('devuelve el cuerpo JSON de una respuesta exitosa', async () => {
    responder(() => HttpResponse.json({ ok: true }))
    await expect(obtenerJSON(URL)).resolves.toEqual({ ok: true })
  })

  test('404 usa el mensaje que envía el servidor', async () => {
    responder(() => HttpResponse.json({ mensaje: 'No existe el destino "x".' }, { status: 404 }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'no-encontrado', estado: 404, message: 'No existe el destino "x".' })
  })

  test('404 sin JSON usa un mensaje genérico', async () => {
    responder(() => new HttpResponse('Not found', { status: 404 }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'no-encontrado', message: 'El recurso solicitado no existe.' })
  })

  test('404 con JSON sin "mensaje" también usa el mensaje genérico', async () => {
    responder(() => HttpResponse.json({ detalle: 'x' }, { status: 404 }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error.message).toBe('El recurso solicitado no existe.')
  })

  test('5xx → error "servidor" reintentable', async () => {
    responder(() => new HttpResponse(null, { status: 503 }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'servidor', estado: 503, reintentable: true })
  })

  test('otro 4xx → error "solicitud" con el código', async () => {
    responder(() => new HttpResponse(null, { status: 403 }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'solicitud', estado: 403 })
    expect(error.message).toBe('El servidor rechazó la solicitud (código 403).')
  })

  test('sin respuesta (falla de red) → error "red"', async () => {
    responder(() => HttpResponse.error())
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'red', reintentable: true })
  })

  test('cuerpo que no es JSON → error "respuesta-invalida"', async () => {
    responder(() => new HttpResponse('<html></html>', { headers: { 'Content-Type': 'text/html' } }))
    const error = await capturarError(obtenerJSON(URL))
    expect(error).toMatchObject({ tipo: 'respuesta-invalida', estado: 200 })
  })

  test('una cancelación se relanza tal cual (no es un ErrorApi)', async () => {
    responder(() => HttpResponse.json({ ok: true }))
    const controlador = new AbortController()
    controlador.abort()
    const error = await capturarError(obtenerJSON(URL, { signal: controlador.signal }))
    expect(error.name).toBe('AbortError')
  })
})