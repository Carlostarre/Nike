/// <reference types="cypress" />

describe('Login', () => {
    beforeEach(() => {
      cy.visit('/login');
    });
  
    it('debería mostrar errores de validación cuando los campos están vacíos', () => {
      // Intentar enviar el formulario vacío
      cy.get('button[type="submit"]').click();
  
      // Verificar que se muestran los mensajes de error
      cy.contains('El email es obligatorio').should('be.visible');
      cy.contains('La contraseña es obligatoria').should('be.visible');
    });
  
    it('debería mostrar un error con credenciales incorrectas', () => {
      // Rellenar el formulario con credenciales incorrectas
      cy.get('input[formControlName="email"]').type('usuario@incorrecto.com');
      cy.get('input[formControlName="password"]').type('contraseñaincorrecta');
  
      // Enviar el formulario
      cy.get('button[type="submit"]').click();
  
      // Verificar que se muestra un mensaje de error
      cy.contains('Credenciales incorrectas').should('be.visible');
    });
  
    it('debería iniciar sesión correctamente con credenciales válidas', () => {
      // Rellenar el formulario con credenciales correctas
      cy.get('input[formControlName="email"]').type('admin@example.com');
      cy.get('input[formControlName="password"]').type('password123');
  
      // Enviar el formulario
      cy.get('button[type="submit"]').click();
  
      // Verificar que se redirige a la página principal
      cy.url().should('include', '/home');
  
      // Verificar que se muestra el nombre de usuario en la barra de navegación
      cy.get('nav').contains('Admin').should('be.visible');
    });
  });