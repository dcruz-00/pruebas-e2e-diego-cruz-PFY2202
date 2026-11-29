import { describe, expect, test } from '@jest/globals'
import { hotel, hotelAgotado, hotelEnMarzo, vuelo } from '../test/fixtures.js'
import { disponibilidadHotel, hotelCubreVuelo, nochesDelVuelo } from './viaje.js'

describe('viaje', () => {
  test('nochesDelVuelo cuenta las noches entre salida y regreso', () => {
    expect(nochesDelVuelo(vuelo)).toBe(7)
  })

  test('hotelCubreVuelo exige habitaciones durante todo el viaje', () => {
    expect(hotelCubreVuelo(hotel, vuelo)).toBe(true)
    expect(hotelCubreVuelo(hotelEnMarzo, vuelo)).toBe(false)
    // Los bordes cuentan: el hotel puede abrir el mismo día de la salida.
    const justo = { ...hotel, disponibleDesde: vuelo.fechaSalida, disponibleHasta: vuelo.fechaRegreso }
    expect(hotelCubreVuelo(justo, vuelo)).toBe(true)
  })

  test('disponibilidadHotel distingue agotado, fuera de fechas y disponible', () => {
    expect(disponibilidadHotel(hotelAgotado, vuelo)).toBe('agotado')
    expect(disponibilidadHotel(hotelEnMarzo, vuelo)).toBe('fuera-de-fechas')
    expect(disponibilidadHotel(hotel, vuelo)).toBe('disponible')
  })

  test('sin vuelo elegido no se revisan las fechas', () => {
    expect(disponibilidadHotel(hotelEnMarzo, null)).toBe('disponible')
    expect(disponibilidadHotel(hotelAgotado, null)).toBe('agotado')
  })
})