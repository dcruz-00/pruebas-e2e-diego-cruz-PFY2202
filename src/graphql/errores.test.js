import { describe, expect, test } from '@jest/globals'
import { CombinedGraphQLErrors, ServerError, ServerParseError } from '@apollo/client/errors'
import { traducirErrorGraphql } from './errores.js'

const respuesta = (status) => new Response('', { status })

describe('traducirErrorGraphql', () => {
  test('NOT_FOUND del servidor → "no-encontrado" con el mensaje original', () => {
    const error = new CombinedGraphQLErrors({
      data: null,
      errors: [{ message: 'No existe el destino "atlantida".', extensions: { code: 'NOT_FOUND' } }],
    })
    const traducido = traducirErrorGraphql(error)
    expect(traducido.tipo).toBe('no-encontrado')
    expect(traducido.message).toBe('No existe el destino "atlantida".')
  })

  test('otro error de GraphQL → "consulta"', () => {
    const error = new CombinedGraphQLErrors({ data: null, errors: [{ message: 'Campo desconocido' }] })
    expect(traducirErrorGraphql(error).tipo).toBe('consulta')
  })

  test('respuesta que no es JSON → "respuesta-invalida"', () => {
    const error = new ServerParseError(new SyntaxError('JSON inválido'), {
      response: respuesta(200),
      bodyText: '<html>',
    })
    const traducido = traducirErrorGraphql(error)
    expect(traducido.tipo).toBe('respuesta-invalida')
    expect(traducido.estado).toBe(200)
  })

  test('5xx → "servidor" (reintentable)', () => {
    const traducido = traducirErrorGraphql(new ServerError('falla', { response: respuesta(503), bodyText: '' }))
    expect(traducido.tipo).toBe('servidor')
    expect(traducido.estado).toBe(503)
    expect(traducido.reintentable).toBe(true)
  })

  test('4xx → "solicitud" con el código en el mensaje', () => {
    const traducido = traducirErrorGraphql(new ServerError('falla', { response: respuesta(400), bodyText: '' }))
    expect(traducido.tipo).toBe('solicitud')
    expect(traducido.message).toBe('El servidor rechazó la solicitud (código 400).')
  })

  test('cualquier otro error (fetch sin respuesta) → "red"', () => {
    expect(traducirErrorGraphql(new TypeError('Failed to fetch')).tipo).toBe('red')
  })
})