import { describe, expect, test } from '@jest/globals'
import { screen } from '@testing-library/react'
import { renderizarApp } from './test/renderizar.jsx'

describe('App: rutas y navegación', () => {
  test('el inicio muestra el título y el enlace a los destinos', () => {
    renderizarApp('/')
    expect(screen.getByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Explorar destinos' })).toHaveAttribute('href', '/destinos')
  })

  test('el menú marca la sección actual', () => {
    renderizarApp('/destinos')
    const menu = screen.getByRole('navigation', { name: 'Principal' })
    expect(menu.querySelector('[aria-current="page"]')).toHaveTextContent('Destinos')
  })

  test('navega del inicio al listado, al detalle y de vuelta', async () => {
    const { usuario } = renderizarApp('/')

    await usuario.click(screen.getByRole('link', { name: 'Explorar destinos' }))
    await usuario.click(await screen.findByRole('link', { name: 'Cusco' }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Cusco' })).toBeInTheDocument()

    await usuario.click(screen.getByRole('link', { name: '← Todos los destinos' }))
    expect(await screen.findByRole('heading', { name: 'Destinos' })).toBeInTheDocument()
  })

  test('una ruta inexistente muestra la página 404 con salidas', async () => {
    const { usuario } = renderizarApp('/no-existe')
    expect(screen.getByRole('heading', { name: 'Página no encontrada' })).toBeInTheDocument()

    await usuario.click(screen.getByRole('link', { name: 'Volver al inicio' }))
    expect(screen.getByRole('heading', { name: 'Planifica tu próximo viaje' })).toBeInTheDocument()
  })
})