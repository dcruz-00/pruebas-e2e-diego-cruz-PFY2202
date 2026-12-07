// Flujo 1: el usuario entra al sitio, llega al listado y abre el detalle de un destino.
describe('Navegación entre páginas', () => {
  it('va del inicio al listado, abre un destino y vuelve al listado', () => {
    cy.visit('/')
    cy.contains('h1', 'Planifica tu próximo viaje').should('be.visible')

    cy.contains('a', 'Explorar destinos').click()
    cy.location('pathname').should('eq', '/destinos')
    cy.contains('7 destinos disponibles').should('be.visible')
    // Cada tarjeta tiene el nombre del destino como enlace dentro de su título.
    cy.get('main h2 a').should('have.length', 7)

    cy.contains('a', 'Madrid').click()
    cy.location('pathname').should('eq', '/destinos/madrid')
    cy.contains('h1', 'Madrid').should('be.visible')
    cy.contains('España')
    cy.contains('Euro (EUR)')

    cy.contains('a', 'Todos los destinos').click()
    cy.location('pathname').should('eq', '/destinos')
    cy.contains('7 destinos disponibles').should('be.visible')
  })
})
