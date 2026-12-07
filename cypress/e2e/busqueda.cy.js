// Flujo 2: el usuario filtra el listado de destinos con el buscador.
describe('Búsqueda de destinos', () => {
  beforeEach(() => {
    cy.visit('/destinos')
    cy.contains('7 destinos disponibles').should('be.visible')
  })

  it('filtra por país sin importar tildes y permite limpiar una búsqueda sin resultados', () => {
    cy.get('input[type="search"]').type('PERU')
    cy.contains('1 destino coincide con la búsqueda').should('be.visible')
    cy.get('main h2 a').should('have.length', 1).and('have.text', 'Cusco')

    cy.get('input[type="search"]').clear().type('antártica')
    cy.contains('No hay destinos que coincidan con «antártica».').should('be.visible')

    cy.contains('button', 'Limpiar búsqueda').click()
    cy.get('input[type="search"]').should('have.value', '')
    cy.get('main h2 a').should('have.length', 7)
  })
})
