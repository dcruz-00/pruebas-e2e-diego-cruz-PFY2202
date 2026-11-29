// Datos de prueba para componentes que reciben vuelos y hoteles por props.
export const vuelo = {
  id: 'v-1',
  aerolinea: 'Andes Air',
  codigo: 'AA 412',
  origen: 'Santiago (SCL)',
  fechaSalida: '2027-01-15',
  fechaRegreso: '2027-01-22',
  precio: 389990,
  asientosDisponibles: 12,
  disponible: true,
}

export const vueloAgotado = { ...vuelo, id: 'v-2', codigo: 'CV 208', asientosDisponibles: 0, disponible: false }

export const hotel = {
  id: 'h-1',
  nombre: 'Casa del Inca',
  estrellas: 4,
  precioNoche: 78000,
  disponibleDesde: '2027-01-01',
  disponibleHasta: '2027-02-28',
  habitacionesDisponibles: 6,
  disponible: true,
}

export const hotelAgotado = { ...hotel, id: 'h-2', nombre: 'Pensión Lavapiés', habitacionesDisponibles: 0, disponible: false }

// Solo tiene habitaciones en marzo: no cubre las fechas de "vuelo".
export const hotelEnMarzo = {
  ...hotel,
  id: 'h-3',
  nombre: 'Hotel Laguna',
  disponibleDesde: '2027-03-01',
  disponibleHasta: '2027-03-31',
}