// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Comando personalizado para login (puedes usarlo en tus tests)
Cypress.Commands.add('login', (email, password) => {
    cy.visit('/login');
    cy.get('input[formControlName="email"]').type(email);
    cy.get('input[formControlName="password"]').type(password);
    cy.get('button[type="submit"]').click();
  });
  
  // Comando para subir archivos (alternativa a cypress-file-upload)
  Cypress.Commands.add('uploadFile', { prevSubject: 'element' }, (subject, fileName, fileType = 'image/jpeg') => {
    cy.wrap(subject).then(input => {
      // Crear un archivo simulado
      const testFile = new File(['dummy content'], fileName, { type: fileType });
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(testFile);
      input[0].files = dataTransfer.files;
      return cy.wrap(input).trigger('change', { force: true });
    });
  });
  
  // Comando para verificar que un elemento está visible y contiene texto
  Cypress.Commands.add('containsAndIsVisible', (selector, text) => {
    cy.get(selector).should('be.visible').and('contain', text);
  });