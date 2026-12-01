import { Component } from '@angular/core';
import { AuthService } from '../../service/auth.service';
import { Router } from '@angular/router';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule, NgForm, NgModel } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule,
    FormsModule,HttpClientModule ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  usuario: string ="";
  clave: string ="";
  error = '';

  constructor(private http: HttpClient,private router: Router,private authService: AuthService,private toastr: ToastrService) {}

  login(): void{
    this.error = '';
    if (!this.usuario.trim() || !this.clave) {
      this.error = 'Escribí usuario y clave.';
      return;
    }
    this.authService.login(this.usuario, this.clave).subscribe({
      next: () => {
        this.router.navigate(['/inicio'])
        this.toastr.success("Bienvenido", 'Éxito');
      },
      error: (error) => {
        console.error('Login Fallido', error)
        const crudo = typeof error?.error === 'string' ? error.error : '';
        const mensaje = crudo.includes('Bad credentials') || crudo.includes('Error Authentication')
          ? 'Usuario o clave incorrectos.'
          : 'No se pudo iniciar sesión. Probá de nuevo.';
        this.error = mensaje;
        this.toastr.error(mensaje, 'No se pudo entrar');
      }
    })
  }




}
