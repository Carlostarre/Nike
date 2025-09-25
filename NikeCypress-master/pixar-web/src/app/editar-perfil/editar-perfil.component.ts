import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-editar-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editar-perfil.component.html',
  styleUrls: ['./editar-perfil.component.css']
})
export class EditarPerfilComponent implements OnInit {
  user: any = {};
  errorMessage: string | null = null;

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  saveProfile(): void {
    // Aquí deberías agregar la lógica para guardar los cambios en el perfil
    // Por ejemplo, podrías llamar a un método del AuthService para actualizar el perfil
    // this.authService.updateProfile(this.user).subscribe({
    //   next: () => this.router.navigate(['/perfil']),
    //   error: (err) => this.errorMessage = 'Error al actualizar el perfil'
    // });
  }

  cancel(): void {
    this.router.navigate(['/perfil']);
  }
}