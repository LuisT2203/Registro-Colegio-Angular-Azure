import { Component, OnInit } from '@angular/core';
import { UsuarioService } from '../../service/usuario.service';
import { ToastrService } from 'ngx-toastr';
import { IUsuario } from '../../model/iUsuario';
import { Usuario } from '../../model/Usuario';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [CommonModule, FormsModule, NgFor],
  templateUrl: './registro.component.html',
  styleUrl: './registro.component.css'
})
export class RegistroComponent implements OnInit {

  constructor(private service: UsuarioService,
    private toastr: ToastrService) { }

  usuarios: IUsuario[] = [];
  textoBoton = "Agregar";
  usuario = new Usuario();
  insUpd = true;

  /** En la demo los usuarios son fijos: solo se consultan. */
  readonly demo = environment.DEMO;

  ngOnInit(): void {
    this.getUsuarios();
  }

  getUsuarios() {
    this.service.getUsuarios().subscribe(
      (data: any) => {
        this.usuarios = data?.object || [];
      },
      error => {
        console.error('Error al obtener los usuarios', error);
        this.toastr.error(error.error, 'Error');
      }
    );
  }

  editar(u: IUsuario) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getUsuario(u.id).subscribe(
      (data: any) => {
        this.usuario = data;
      }
    );
  }

  agregar() {
    if (this.insUpd) {
      this.service.registrarUsuario(this.usuario).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Éxito');
          this.getUsuarios();
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    } else {
      this.service.actualizarUsuario(this.usuario).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Éxito');
          this.getUsuarios();
          this.resetForm();
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

  resetForm() {
    this.usuario = new Usuario();
    this.insUpd = true;
    this.textoBoton = "Agregar";
  }

  eliminar(u: IUsuario) {
    if (confirm("¿Estás seguro de eliminar este usuario?")) {
      this.service.eliminarUsuario(u.id).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.info(resp.mensaje, 'Eliminado');
          this.getUsuarios();
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

}
