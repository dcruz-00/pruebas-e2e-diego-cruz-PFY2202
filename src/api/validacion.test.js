import { describe, expect, test } from '@jest/globals'
import { ErrorApi } from './errores.js'
import { esEntero, esFecha, esListaDeTextos, esTexto, exigir, exigirLista } from './validacion.js'

describe('validación de respuestas', () => {
  test('esTexto rechaza vacíos, espacios y otros tipos', () => {
    expect(esTexto('Cusco')).toBe(true)
    expect(esTexto('')).toBe(false)
    expect(esTexto('   ')).toBe(false)
    expect(esTexto(42)).toBe(false)
    expect(esTexto(undefined)).toBe(false)
  })

  test('esEntero acepta solo enteros no negativos', () => {
    expect(esEntero(0)).toBe(true)
    expect(esEntero(389990)).toBe(true)
    expect(esEntero(-1)).toBe(false)
    expect(esEntero(1.5)).toBe(false)
    expect(esEntero('10')).toBe(false)
  })

  test('esFecha exige el formato AAAA-MM-DD', () => {
    expect(esFecha('2027-01-15')).toBe(true)
    expect(esFecha('15-01-2027')).toBe(false)
    expect(esFecha('2027-1-5')).toBe(false)
    expect(esFecha(null)).toBe(false)
  })

  test('esListaDeTextos revisa cada elemento', () => {
    expect(esListaDeTextos(['a', 'b'])).toBe(true)
    expect(esListaDeTextos([])).toBe(true)
    expect(esListaDeTextos(['a', ''])).toBe(false)
    expect(esListaDeTextos('a')).toBe(false)
  })

  test('exigir lanza un ErrorApi "respuesta-incompleta" con el recurso en el mensaje', () => {
    expect(() => exigir(true, 'el destino')).not.toThrow()

    let error
    try {
      exigir(false, 'el destino')
    } catch (e) {
      error = e
    }
    expect(error).toBeInstanceOf(ErrorApi)
    expect(error.tipo).toBe('respuesta-incompleta')
    expect(error.message).toBe('La información de el destino llegó incompleta, por lo que no se puede mostrar.')
    expect(error.reintentable).toBe(false)
  })

  test('exigirLista devuelve la lista si todos los elementos son válidos', () => {
    const lista = ['a', 'b']
    expect(exigirLista(lista, esTexto, 'textos')).toBe(lista)
    expect(() => exigirLista(['a', 1], esTexto, 'textos')).toThrow(ErrorApi)
    expect(() => exigirLista(null, esTexto, 'textos')).toThrow(ErrorApi)
  })
})