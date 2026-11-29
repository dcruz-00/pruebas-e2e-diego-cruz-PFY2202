import { afterEach, beforeEach, describe, expect, jest, test } from '@jest/globals'
import { asegurarDatos, invalidarConsultas, leerFoto, MAX_INTENTOS, recargarDatos, suscribir } from './consultas.js'
import { ErrorApi } from './errores.js'

// El almacén es estado de módulo compartido por todo el archivo:
// cada prueba usa claves propias para no depender de las demás.
let contador = 0
const nuevaClave = () => `prueba:${++contador}`

const errorServidor = () => new ErrorApi('falló', { tipo: 'servidor', estado: 500 })

// Una consulta que no termina hasta que se cancela. Sirve para revisar las cancelaciones.
const consultaPendiente = () =>
  jest.fn(({ signal }) => new Promise((_resolver, rechazar) => {
    signal.addEventListener('abort', () => rechazar(new DOMException('cancelada', 'AbortError')))
  }))

describe('almacén de consultas REST', () => {
  // Temporizadores falsos: las esperas entre reintentos y la vigencia de la caché
  // se adelantan sin esperar el tiempo real.
  beforeEach(() => jest.useFakeTimers())
  afterEach(() => jest.useRealTimers())

  test('una clave que nunca se consultó está inactiva', () => {
    expect(leerFoto(nuevaClave())).toMatchObject({ estado: 'inactiva', datos: null, error: null })
  })

  test('pasa de "cargando" a "exito" y avisa a los suscriptores', async () => {
    const clave = nuevaClave()
    const oyente = jest.fn()
    suscribir(clave, oyente)
    const consultar = jest.fn().mockResolvedValue(['dato'])

    asegurarDatos(clave, consultar)
    expect(leerFoto(clave)).toMatchObject({ estado: 'cargando', intento: 1 })

    await jest.runAllTimersAsync()
    expect(leerFoto(clave)).toMatchObject({ estado: 'exito', datos: ['dato'] })
    expect(oyente).toHaveBeenCalled()
    expect(consultar).toHaveBeenCalledWith({ signal: expect.any(AbortSignal) })
  })

  test('deduplica: pedir la misma clave mientras carga no repite la petición', async () => {
    const clave = nuevaClave()
    const consultar = jest.fn().mockResolvedValue('dato')

    asegurarDatos(clave, consultar)
    asegurarDatos(clave, consultar)
    recargarDatos(clave, consultar) // tampoco: ya está cargando
    await jest.runAllTimersAsync()

    expect(consultar).toHaveBeenCalledTimes(1)
  })

  test('usa la caché mientras está vigente (5 minutos) y vuelve a consultar al vencer', async () => {
    const clave = nuevaClave()
    suscribir(clave, () => {})
    const consultar = jest.fn().mockResolvedValue('dato')

    asegurarDatos(clave, consultar)
    await jest.runAllTimersAsync()
    asegurarDatos(clave, consultar)
    expect(consultar).toHaveBeenCalledTimes(1)

    jest.advanceTimersByTime(5 * 60 * 1000)
    asegurarDatos(clave, consultar)
    expect(consultar).toHaveBeenCalledTimes(2)
    // Mientras recarga conserva los datos anteriores.
    expect(leerFoto(clave)).toMatchObject({ estado: 'cargando', datos: 'dato' })
  })

  test('reintenta un error transitorio esperando 500 ms y luego 1 s', async () => {
    const clave = nuevaClave()
    const consultar = jest.fn()
      .mockRejectedValueOnce(errorServidor())
      .mockRejectedValueOnce(errorServidor())
      .mockResolvedValue('dato')

    asegurarDatos(clave, consultar)
    await jest.advanceTimersByTimeAsync(0)
    expect(consultar).toHaveBeenCalledTimes(1)

    await jest.advanceTimersByTimeAsync(499)
    expect(consultar).toHaveBeenCalledTimes(1) // aún no pasan los 500 ms
    await jest.advanceTimersByTimeAsync(1)
    expect(leerFoto(clave)).toMatchObject({ estado: 'cargando', intento: 2 })

    await jest.advanceTimersByTimeAsync(1000)
    expect(consultar).toHaveBeenCalledTimes(3)
    expect(leerFoto(clave)).toMatchObject({ estado: 'exito', datos: 'dato' })
  })

  test(`se rinde después de ${MAX_INTENTOS} intentos y no repite el error solo`, async () => {
    const clave = nuevaClave()
    const consultar = jest.fn().mockRejectedValue(errorServidor())

    asegurarDatos(clave, consultar)
    await jest.runAllTimersAsync()
    expect(consultar).toHaveBeenCalledTimes(MAX_INTENTOS)
    expect(leerFoto(clave)).toMatchObject({ estado: 'error', intento: MAX_INTENTOS })
    expect(leerFoto(clave).error.tipo).toBe('servidor')

    asegurarDatos(clave, consultar) // un error no se vuelve a pedir automáticamente
    expect(consultar).toHaveBeenCalledTimes(MAX_INTENTOS)

    consultar.mockResolvedValue('dato')
    recargarDatos(clave, consultar) // botón Reintentar
    await jest.runAllTimersAsync()
    expect(leerFoto(clave)).toMatchObject({ estado: 'exito', datos: 'dato', error: null })
  })

  test('un error no reintentable (404) se muestra al primer intento', async () => {
    const clave = nuevaClave()
    const consultar = jest.fn().mockRejectedValue(new ErrorApi('no existe', { tipo: 'no-encontrado' }))

    asegurarDatos(clave, consultar)
    await jest.runAllTimersAsync()
    expect(consultar).toHaveBeenCalledTimes(1)
    expect(leerFoto(clave).estado).toBe('error')
  })

  test('cancela la petición cuando el último suscriptor se va', async () => {
    const clave = nuevaClave()
    const desuscribir = suscribir(clave, () => {})
    const consultar = consultaPendiente()

    asegurarDatos(clave, consultar)
    const { signal } = consultar.mock.calls[0][0]
    desuscribir()
    await jest.advanceTimersByTimeAsync(0)

    expect(signal.aborted).toBe(true)
    expect(leerFoto(clave).estado).toBe('inactiva') // sin datos, la entrada se borra
  })

  test('cancela también durante la espera entre reintentos', async () => {
    const clave = nuevaClave()
    const desuscribir = suscribir(clave, () => {})
    const consultar = jest.fn().mockRejectedValue(errorServidor())

    asegurarDatos(clave, consultar)
    await jest.advanceTimersByTimeAsync(0) // primer intento fallido: ahora espera 500 ms
    desuscribir()
    await jest.runAllTimersAsync()

    expect(consultar).toHaveBeenCalledTimes(1)
  })

  test('si alguien vuelve a suscribirse enseguida (StrictMode), la petición sigue', async () => {
    const clave = nuevaClave()
    const consultar = consultaPendiente()

    suscribir(clave, () => {})()
    asegurarDatos(clave, consultar)
    const desuscribir = suscribir(clave, () => {})
    await jest.advanceTimersByTimeAsync(0)

    expect(consultar.mock.calls[0][0].signal.aborted).toBe(false)
    desuscribir()
  })

  test('al liberar conserva los datos exitosos para la próxima visita', async () => {
    const clave = nuevaClave()
    const desuscribir = suscribir(clave, () => {})
    asegurarDatos(clave, jest.fn().mockResolvedValue('dato'))
    await jest.runAllTimersAsync()

    desuscribir()
    await jest.runAllTimersAsync()
    expect(leerFoto(clave)).toMatchObject({ estado: 'exito', datos: 'dato' })
  })

  test('al liberar descarta un error', async () => {
    const clave = nuevaClave()
    const desuscribir = suscribir(clave, () => {})
    asegurarDatos(clave, jest.fn().mockRejectedValue(new ErrorApi('x', { tipo: 'solicitud' })))
    await jest.runAllTimersAsync()

    desuscribir()
    await jest.runAllTimersAsync()
    expect(leerFoto(clave).estado).toBe('inactiva')
  })

  test('invalidarConsultas vuelve a consultar lo que está en pantalla y borra el resto', async () => {
    const enPantalla = nuevaClave()
    const enCache = nuevaClave()
    suscribir(enPantalla, () => {})
    const consultarPantalla = jest.fn().mockResolvedValue('a')
    asegurarDatos(enPantalla, consultarPantalla)
    asegurarDatos(enCache, jest.fn().mockResolvedValue('b'))
    await jest.runAllTimersAsync()

    invalidarConsultas()
    expect(consultarPantalla).toHaveBeenCalledTimes(2)
    expect(leerFoto(enCache).estado).toBe('inactiva')

    invalidarConsultas() // mientras recarga no se duplica la petición
    expect(consultarPantalla).toHaveBeenCalledTimes(2)
    await jest.runAllTimersAsync()
  })

  test('guarda como máximo 20 entradas: elimina las más antiguas sin uso', async () => {
    const claves = Array.from({ length: 21 }, nuevaClave)
    for (const clave of claves) {
      asegurarDatos(clave, jest.fn().mockResolvedValue(clave))
      await jest.runAllTimersAsync()
    }
    // Cada entrada nueva que supera el límite recorta las más antiguas que nadie usa.
    expect(leerFoto(claves[0]).estado).toBe('inactiva')
    expect(leerFoto(claves[20])).toMatchObject({ estado: 'exito', datos: claves[20] })
  })
})