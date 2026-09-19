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

  constructor(private http: HttpClient,private router: Router,private authService: AuthService,private toastr: ToastrService) {}

  login(): void{
    this.authService.login(this.usuario, this.clave).subscribe({
      next: () => {
        this.router.navigate(['/inicio'])
        this.toastr.success("Bienvenido", 'Éxito');
      },
      error: (error) => {
        console.error('Login Fallido', error)
        this.toastr.error(error.error, 'Error');
      }
    })
  }




}
