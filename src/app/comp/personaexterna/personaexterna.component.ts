import { Component, OnInit } from '@angular/core';
import { PersonaService } from '../../service/persona.service';
import { iPersona } from '../../model/iPersona';
import { Persona } from '../../model/persona';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-personaexterna',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personaexterna.component.html',
  styleUrl: './personaexterna.component.css'
})
export class PersonaexternaComponent implements OnInit {

  constructor(private service: PersonaService,
    private toastr: ToastrService) { }

  externos: iPersona[] = [];
  textoBoton = "Agregar";
  persona = new Persona();
  insUpd = true;

  ngOnInit(): void {
    this.getExternos();
  }

  getExternos() {
    this.service.listarExternos().subscribe(
      (data: any) => {
        this.externos = data?.object || [];
      },
      error => {
        console.error('Error al obtener los externos', error);
        this.toastr.error(error.error, 'Error');
      }
    );
  }

  editar(p: iPersona) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getPersona(p.id_persona).subscribe(
      (data: any) => {
        this.persona = data;
      }
    );
  }

  resetForm() {
    this.insUpd = true;
    this.persona = new Persona();
    this.textoBoton = "Agregar";
  }

  agregar() {
    if (this.insUpd) {
      this.service.insertarPersona(this.persona).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.getExternos();
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    } else {
      this.service.actualizarPersona(this.persona).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.getExternos();
          this.resetForm();
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

  eliminar(p: iPersona) {
    if (confirm("Estas seguro de eliminar esta persona?")) {
      this.service.eliminarPersona(p.id_persona).subscribe(
        (resp: MensajeResponse) => {
          this.getExternos();
          this.toastr.info(resp.mensaje, 'Eliminado');
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

}
