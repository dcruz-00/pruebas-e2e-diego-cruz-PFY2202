// Flujo 4: el usuario activa una falla en el panel del pie de página, ve el error y la app se recupera.
describe('Errores de la API', () => {
  const elegirModoRest = (modo) =>
    cy.contains('label', 'API REST (destinos)').find('select').select(modo)

  it('muestra el error del servidor tras 3 intentos y recupera los datos al volver a «Normal»', () => {
    cy.visit('/')
    cy.contains('summary', 'Simular fallas de la API').click()
    elegirModoRest('Error del servidor (500)')
    cy.contains('summary', 'activa')

    cy.get('nav').contains('a', 'Destinos').click()
    cy.get('[role="alert"]')
      .should('contain', 'Error del servidor')
      .and('contain', 'Se intentó 3 veces sin éxito.')
      .and('contain', 'Reintentar')

    // El panel vuelve a consultar los datos en pantalla al cambiar de modo.
    elegirModoRest('Normal')
    cy.get('[role="alert"]').should('not.exist')
    cy.contains('7 destinos disponibles').should('be.visible')
  })
})
