import { describe, expect, test } from '@jest/globals'
import { cambiarModo } from '../mocks/simulacion.js'
import { obtenerDestino, obtenerDestinos } from './destinos.js'

// Estas pruebas usan los handlers reales de la API simulada (src/mocks/rest.js).
const opciones = { signal: new AbortController().signal }

describe('API REST de destinos', () => {
  test('el listado trae el resumen de los 7 destinos', async () => {
    const destinos = await obtenerDestinos(opciones)
    expect(destinos).toHaveLength(7)
    expect(destinos[0]).toEqual({
      id: 'cusco',
      nombre: 'Cusco',
      pais: 'Perú',
      actividades: ['Machu Picchu', 'Valle Sagrado', 'Montaña de Siete Colores'],
    })
  })

  test('el detalle agrega descripción, idioma y moneda', async () => {
    const destino = await obtenerDestino('madrid', opciones)
    expect(destino).toMatchObject({ id: 'madrid', idioma: 'Español', moneda: 'Euro (EUR)' })
    expect(destino.descripcion).toEqual(expect.any(String))
  })

  test('un destino inexistente responde 404 con mensaje', async () => {
    await expect(obtenerDestino('atlantida', opciones)).rejects.toMatchObject({
      tipo: 'no-encontrado',
      message: 'No existe el destino "atlantida".',
    })
  })

  test('el id se codifica en la URL', async () => {
    await expect(obtenerDestino('a/b', opciones)).rejects.toMatchObject({ tipo: 'no-encontrado' })
  })

  test('una respuesta sin actividades se rechaza como incompleta', async () => {
    cambiarModo('rest', 'incompleta')
    await expect(obtenerDestinos(opciones)).rejects.toMatchObject({ tipo: 'respuesta-incompleta' })
  })

  test('un detalle sin descripción se rechaza como incompleto', async () => {
    cambiarModo('rest', 'incompleta')
    await expect(obtenerDestino('cusco', opciones)).rejects.toMatchObject({ tipo: 'respuesta-incompleta' })
  })

  test('cualquier otra ruta de /api responde 404', async () => {
    const respuesta = await fetch('/api/vuelos')
    expect(respuesta.status).toBe(404)
    await expect(respuesta.json()).resolves.toEqual({ mensaje: 'El recurso solicitado no existe.' })
  })
})