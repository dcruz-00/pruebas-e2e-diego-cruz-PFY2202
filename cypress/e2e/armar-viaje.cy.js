// Flujo 3: el usuario arma un viaje a Cusco eligiendo vuelo y hotel (datos de la API GraphQL).
describe('Armar un viaje', () => {
  it('elige vuelo y hotel, calcula el total y descarta el hotel que no calza con las fechas', () => {
    cy.visit('/destinos/cusco')
    cy.contains('h1', 'Cusco').should('be.visible')
    cy.contains('aside', 'Elige un vuelo para calcular el total del viaje.')

    // Vuelo de 7 noches ($389.990) + Casa del Inca (7 × $78.000) = $935.990.
    cy.contains('button', 'Elegir vuelo AA 412').click()
    cy.contains('button', 'Elegir hotel Casa del Inca').click()
    cy.get('aside')
      .should('contain', 'AA 412 · $389.990')
      .and('contain', '7 noches × $78.000')
      .and('contain', '$935.990')

    // Al quitar el hotel, el total queda solo con el vuelo.
    cy.contains('aside button', 'Quitar hotel').click()
    cy.get('aside').should('contain', 'Opcional')
    cy.contains('aside p', 'Total estimado').should('contain', '$389.990')

    // El vuelo CV 208 es en febrero: el Hostal San Blas (solo enero) ya no se puede elegir.
    cy.contains('button', 'Elegir vuelo CV 208').click()
    cy.contains('li', 'Hostal San Blas')
      .should('contain', 'No disponible en las fechas de tu vuelo')
      .find('button')
      .should('be.disabled')
  })
})
