import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterLink } from "@angular/router"

@Component({
  selector: "app-forbidden",
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="forbidden-container">
      <h1>Acceso Denegado</h1>
      <p>No tienes permiso para acceder a esta página.</p>
      <button routerLink="/home">Volver al Inicio</button>
    </div>
  `,
  styles: [
    `
    .forbidden-container {
      max-width: 600px;
      margin: 100px auto;
      text-align: center;
      padding: 40px;
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }
    
    h1 {
      color: #e53e3e;
      margin-bottom: 20px;
    }
    
    p {
      margin-bottom: 30px;
      color: #666;
      font-size: 18px;
    }
    
    button {
      padding: 10px 20px;
      background-color: #111;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 16px;
      cursor: pointer;
    }
  `,
  ],
})
export class ForbiddenComponent {}

