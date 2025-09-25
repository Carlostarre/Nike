/// <reference types="cypress" />

describe('Formulario de añadir producto', () => {
    beforeEach(() => {
      // Visitar la página de login primero
      cy.visit('/login');
  
      // Hacer login como administrador
      cy.get('input[formControlName="email"]').type('admin@example.com');
      cy.get('input[formControlName="password"]').type('password123');
      cy.get('button[type="submit"]').click();
  
      // Navegar a la página de añadir producto
      cy.visit('/formulario');
    });
  
    it('debería mostrar errores de validación cuando los campos están vacíos', () => {
      // Intentar enviar el formulario vacío
      cy.get('button[type="submit"]').click();
  
      // Verificar que se muestran los mensajes de error
      cy.contains('El número de serie es obligatorio').should('be.visible');
      cy.contains('El nombre es obligatorio').should('be.visible');
      cy.contains('El precio es obligatorio').should('be.visible');
      cy.contains('La descripción es obligatoria').should('be.visible');
      cy.contains('La categoría es obligatoria').should('be.visible');
    });
  
    it('debería añadir un producto correctamente', () => {
      // Rellenar el formulario
      cy.get('input[formControlName="serialNumber"]').type('NKE003');
      cy.get('input[formControlName="name"]').type('Nike Air Force 1');
      cy.get('input[formControlName="price"]').type('110');
      cy.get('textarea[formControlName="description"]').type('Zapatillas clásicas de Nike');
      cy.get('select[formControlName="category"]').select('Running');
      
      // Para el input de tipo file, usamos una alternativa sin plugins
      cy.get('input[type="file"]').then(input => {
        // Simular la selección de archivo (esto es una simplificación)
        const dataTransfer = new DataTransfer();
        const file = new File(['dummy content'], 'example.jpg', { type: 'image/jpeg' });
        dataTransfer.items.add(file);
        input[0].files = dataTransfer.files;
        input.trigger('change');
      });
  
      // Enviar el formulario
      cy.get('button[type="submit"]').click();
  
      // Verificar que se muestra un mensaje de éxito (ajusta según tu UI)
      cy.contains('Producto agregado correctamente', { timeout: 10000 }).should('be.visible');
  
      // Verificar que se redirige a la lista de productos
      cy.url().should('include', '/productos');
    });
  });