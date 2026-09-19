import { Component, OnInit } from '@angular/core';
import { PersonaService } from '../../service/persona.service';
import { iAlumna } from '../../model/iAlumna';
import { Alumna } from '../../model/alumna';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-alumna',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './alumna.component.html',
  styleUrl: './alumna.component.css'
})
export class AlumnaComponent implements OnInit {

  constructor(private service: PersonaService,
    private toastr: ToastrService) { }

  alumnas: iAlumna[] = [];
  cargado = false;
  textoBoton = "Agregar";
  alumna = new Alumna();
  insUpd = true;

  filtroGrado: string = '';
  filtroNivel: string = '';
  filtroSeccion: string = '';
  paginaActual = 0;
  totalPaginas = 0;
  totalElementos = 0;
  readonly pageSize = 30;

  grados = [
    '1°', '2°', '3°', '4°', '5°', '6°'
  ];

  ngOnInit(): void { }

  buscarAlumnas(page: number = 0) {
    if (!this.filtroGrado || !this.filtroNivel || !this.filtroSeccion) {
      this.toastr.warning('Seleccione grado, nivel y seccion para buscar', 'Atencion');
      return;
    }
    this.service.listarAlumnas(this.filtroGrado, this.filtroNivel, this.filtroSeccion, page, this.pageSize).subscribe(
      (data: any) => {
        const obj = data?.object;
        this.alumnas = obj?.content || [];
        this.totalPaginas = obj?.totalPages || 0;
        this.totalElementos = obj?.totalElements || 0;
        this.paginaActual = obj?.currentPage || 0;
        this.cargado = true;
      },
      error => {
        console.error('Error al obtener las alumnas', error);
        this.toastr.error('Error al buscar alumnas', 'Error');
      }
    );
  }

  cambiarPagina(page: number) {
    if (page >= 0 && page < this.totalPaginas) {
      this.buscarAlumnas(page);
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

  editar(a: iAlumna) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getPersona(a.id_persona).subscribe(
      (data: any) => {
        this.alumna = data;
      }
    );
  }

  resetForm() {
    this.insUpd = true;
    this.alumna = new Alumna();
    this.textoBoton = "Agregar";
  }

  agregar() {
    if (this.insUpd) {
      this.service.insertarPersona(this.alumna).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.buscarAlumnas(this.paginaActual);
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error?.mensaje || 'Error al agregar', 'Error');
        }
      );
    } else {
      this.service.actualizarPersona(this.alumna).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.buscarAlumnas(this.paginaActual);
          this.resetForm();
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error?.mensaje || 'Error al actualizar', 'Error');
        }
      );
    }
  }

  eliminar(a: iAlumna) {
    if (confirm("Estas seguro de eliminar esta alumna?")) {
      this.service.eliminarPersona(a.id_persona).subscribe(
        (resp: MensajeResponse) => {
          this.buscarAlumnas(this.paginaActual);
          this.toastr.info(resp.mensaje, 'Eliminado');
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error?.mensaje || 'Error al eliminar', 'Error');
        }
      );
    }
  }

}
