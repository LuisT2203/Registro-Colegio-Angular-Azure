import { Component, OnInit } from '@angular/core';
import { PersonaService } from '../../service/persona.service';
import { iTrabajador } from '../../model/iTrabajador';
import { Trabajador } from '../../model/trabajador';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-personalcolegio',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './personalcolegio.component.html',
  styleUrl: './personalcolegio.component.css'
})
export class PersonalcolegioComponent implements OnInit {

  constructor(private service: PersonaService,
    private toastr: ToastrService) { }

  personales: iTrabajador[] = [];
  textoBoton = "Agregar";
  personal = new Trabajador();
  insUpd = true;

  filtroCargo: string = '';
  filtroNombre: string = '';
  paginaActual = 0;
  totalPaginas = 0;
  totalElementos = 0;
  readonly pageSize = 20;

  ngOnInit(): void {
    this.getPersonales(0);
  }

  getPersonales(page: number = 0) {
    this.service.listarTrabajadores(this.filtroCargo, this.filtroNombre, page, this.pageSize).subscribe(
      (data: any) => {
        const obj = data?.object;
        this.personales = obj?.content || [];
        this.totalPaginas = obj?.totalPages || 0;
        this.totalElementos = obj?.totalElements || 0;
        this.paginaActual = obj?.currentPage || 0;
      },
      error => {
        console.error('Error al obtener los trabajadores', error);
        this.toastr.error('Error al cargar trabajadores', 'Error');
      }
    );
  }

  buscar() {
    this.getPersonales(0);
  }

  cambiarPagina(page: number) {
    if (page >= 0 && page < this.totalPaginas) {
      this.getPersonales(page);
    }
  }

  paginasVisibles(): number[] {
    const paginas: number[] = [];
    const total = this.totalPaginas;
    const actual = this.paginaActual;
    let inicio = Math.max(0, actual - 2);
    let fin = Math.min(total - 1, inicio + 4);
    if (fin - inicio < 4) inicio = Math.max(0, fin - 4);
    for (let i = inicio; i <= fin; i++) paginas.push(i);
    return paginas;
  }

  editar(pc: iTrabajador) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getPersona(pc.id_persona).subscribe(
      (data: any) => {
        this.personal = data;
      }
    );
  }

  resetForm() {
    this.insUpd = true;
    this.personal = new Trabajador();
    this.textoBoton = "Agregar";
  }

  agregar() {
    if (this.insUpd) {
      this.service.insertarPersona(this.personal).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.getPersonales(this.paginaActual);
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    } else {
      this.service.actualizarPersona(this.personal).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.getPersonales(this.paginaActual);
          this.resetForm();
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    }
  }

  eliminar(pc: iTrabajador) {
    if (confirm("Estas seguro de eliminar este trabajador?")) {
      this.service.eliminarPersona(pc.id_persona).subscribe(
        (resp: MensajeResponse) => {
          this.getPersonales(this.paginaActual);
          this.toastr.info(resp.mensaje, 'Eliminado');
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    }
  }

}
