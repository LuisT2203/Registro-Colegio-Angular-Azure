import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IngresoService } from '../../service/ingreso.service';
import { PersonaService } from '../../service/persona.service';
import { ToastrService } from 'ngx-toastr';
import { iIngresoPersonal } from '../../model/iIngresoPersonal';
import { IngresoPersonal } from '../../model/ingreso-personal';
import { Trabajador } from '../../model/trabajador';
import { iTrabajador } from '../../model/iTrabajador';
import { NgSelectModule } from '@ng-select/ng-select';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-ingreso-personal',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './ingreso-personal.component.html',
  styleUrl: './ingreso-personal.component.css'
})
export class IngresoPersonalComponent implements OnInit {

  constructor(private service: IngresoService, private personaService: PersonaService,
    private toastr: ToastrService) { }

  personales: iTrabajador[] = [];
  textoBoton = "Agregar";
  ingreso = new IngresoPersonal();
  personal = new Trabajador();
  insUpd = true;
  ingresos1: any[] = [];
  fechaBusqueda: string = '';
  idPersona: number | null = null;
  searchTerm: string = '';

  get filteredIngresos(): any[] {
    if (!this.searchTerm) return this.ingresos1;
    const term = this.searchTerm.toLowerCase();
    return this.ingresos1.filter((i: any) =>
      i.persona?.nombre?.toLowerCase().includes(term) ||
      i.persona?.apellido?.toLowerCase().includes(term)
    );
  }

  ngOnInit(): void {
    this.cargarIngresos();
    this.getPersonales();
    this.setCurrentTime();
  }

  setCurrentTime() {
    const now = new Date();
    this.ingreso.hora_ingreso = now.toTimeString().slice(0, 5);
    this.ingreso.hora_salida = now.toTimeString().slice(0, 5);
  }

  cargarIngresos(): void {
    if (!this.fechaBusqueda && !this.idPersona) {
      const fechaLocal = new Date();
      const year = fechaLocal.getFullYear();
      const month = String(fechaLocal.getMonth() + 1).padStart(2, '0');
      const day = String(fechaLocal.getDate()).padStart(2, '0');
      this.fechaBusqueda = `${year}-${month}-${day}`;
    }

    this.service.listarIngreso(this.fechaBusqueda, this.idPersona || undefined, 'TRABAJADOR')
      .subscribe(
        (data: MensajeResponse) => {
          if (data && data.object) {
            this.ingresos1 = data.object;
            if (this.ingresos1.length === 0) {
              this.toastr.info(data.mensaje, 'Informacion');
            }
          } else {
            this.toastr.info(data.mensaje, 'Informacion');
            this.ingresos1 = [];
          }
        },
        error => {
          console.error('Error al obtener los ingresos', error);
          this.toastr.error(error.error, 'Error');
        }
      );
  }

  buscarPorFecha(): void {
    this.idPersona = null;
    this.cargarIngresos();
  }

  buscarPorId(): void {
    this.fechaBusqueda = '';
    this.cargarIngresos();
  }

  editar(ip: iIngresoPersonal) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getIngreso(ip.id_ingreso).subscribe(
      (data: any) => {
        this.ingreso = data;
        const personaSeleccionada = this.personales
          .find(p => p.id_persona === this.ingreso.persona?.id_persona);
        setTimeout(() => {
          this.ingreso.persona = personaSeleccionada!;
        }, 0);
      }
    );
  }

  agregarIngreso() {
    if (this.insUpd) {
      this.service.insertarIngreso(this.ingreso).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.cargarIngresos();
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    } else {
      this.service.actualizarIngreso(this.ingreso).subscribe(
        (resp: MensajeResponse) => {
          this.cargarIngresos();
          this.toastr.success(resp.mensaje, 'Exito');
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
    this.ingreso = new IngresoPersonal();
    this.insUpd = true;
    this.textoBoton = "Agregar";
    this.setCurrentTime();
  }

  eliminar(ip: iIngresoPersonal) {
    if (confirm("Estas seguro de eliminar este ingreso?")) {
      this.service.eliminarIngreso(ip.id_ingreso).subscribe(
        (resp: MensajeResponse) => {
          this.cargarIngresos();
          this.toastr.info(resp.mensaje, 'Eliminado');
        }
      );
    }
  }

  agregarPersona() {
    this.personaService.insertarPersona(this.personal).subscribe(
      (resp: MensajeResponse) => {
        this.abrirModalIngreso();
        this.toastr.success(resp.mensaje, 'Exito');
        this.getPersonales();
      },
      (error) => {
        console.error('Error al agregar:', error);
        this.toastr.error(error.error, 'Error');
      }
    );
  }

  getPersonales() {
    this.personaService.listarTodosTrabajadores().subscribe(
      (data: any) => this.personales = data?.object || []
    );
  }

  abrirModalIngreso() {
    this.insUpd = true;
    this.textoBoton = "Agregar";
    this.ingreso = new IngresoPersonal();
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    this.ingreso.fecha = `${y}-${m}-${d}`;
    this.ingreso.hora_ingreso = now.toTimeString().slice(0, 5);
    this.ingreso.hora_salida = now.toTimeString().slice(0, 5);
  }
}
