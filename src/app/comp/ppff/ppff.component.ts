import { Component, OnInit } from '@angular/core';
import { PersonaService } from '../../service/persona.service';
import { PadreAlumnaService } from '../../service/padre-alumna.service';
import { iPadreApoderado } from '../../model/iPadreApoderado';
import { PadreApoderado } from '../../model/padre-apoderado';
import { iPadreAlumna } from '../../model/iPadreAlumna';
import { PadreAlumna } from '../../model/padre-alumna';
import { iAlumna } from '../../model/iAlumna';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastrService } from 'ngx-toastr';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-ppff',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ppff.component.html',
  styleUrl: './ppff.component.css'
})
export class PpffComponent implements OnInit {

  constructor(private service: PersonaService,
    private padreAlumnaService: PadreAlumnaService,
    private toastr: ToastrService) { }

  padres: iPadreApoderado[] = [];
  alumnos: iAlumna[] = [];
  relaciones: iPadreAlumna[] = [];
  relacionesMap: Map<number, iPadreAlumna[]> = new Map();
  textoBoton = "Agregar";
  padre = new PadreApoderado();
  insUpd = true;
  alumnaSeleccionadaId: number | null = null;
  parentescoSeleccionado: string = '';

  nuevaRelacion = new PadreAlumna();
  parentescoOptions = ['Madre', 'Padre', 'Abuelo/a', 'Tio/a', 'Hermano/a', 'Apoderado/a', 'Otro'];

  filtroNombre: string = '';
  paginaActual = 0;
  totalPaginas = 0;
  totalElementos = 0;
  readonly pageSize = 20;

  ngOnInit(): void {
    this.getPadres(0);
    this.cargarAlumnas();
    this.cargarTodasRelaciones();
  }

  cargarTodasRelaciones() {
    this.padreAlumnaService.listarTodas().subscribe(
      (data: any) => {
        const todas: iPadreAlumna[] = data?.object || [];
        this.relacionesMap = new Map();
        for (const r of todas) {
          const list = this.relacionesMap.get(r.id_padre) || [];
          list.push(r);
          this.relacionesMap.set(r.id_padre, list);
        }
      },
      error => console.error('Error al cargar relaciones', error)
    );
  }

  getAlumnasDePadre(idPadre: number): iPadreAlumna[] {
    return this.relacionesMap.get(idPadre) || [];
  }

  getPadres(page: number = 0) {
    this.service.listarPadres(this.filtroNombre, page, this.pageSize).subscribe(
      (data: any) => {
        const obj = data?.object;
        this.padres = obj?.content || [];
        this.totalPaginas = obj?.totalPages || 0;
        this.totalElementos = obj?.totalElements || 0;
        this.paginaActual = obj?.currentPage || 0;
      },
      error => {
        console.error('Error al obtener los padres', error);
        this.toastr.error('Error al cargar padres', 'Error');
      }
    );
  }

  buscar() {
    this.getPadres(0);
  }

  cambiarPagina(page: number) {
    if (page >= 0 && page < this.totalPaginas) {
      this.getPadres(page);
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

  cargarAlumnas() {
    this.service.listarAlumnas().subscribe(
      (data: any) => {
        this.alumnos = data?.object || [];
      },
      error => {
        console.error('Error al cargar alumnas', error);
      }
    );
  }

  editar(p: iPadreApoderado) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getPersona(p.id_persona).subscribe(
      (data: any) => {
        this.padre = data;
        this.cargarRelaciones(p.id_persona);
      }
    );
  }

  cargarRelaciones(idPadre: number) {
    this.padreAlumnaService.listarPorPadre(idPadre).subscribe(
      (data: any) => {
        this.relaciones = data?.object || [];
      }
    );
  }

  resetForm() {
    this.insUpd = true;
    this.padre = new PadreApoderado();
    this.textoBoton = "Agregar";
    this.relaciones = [];
    this.alumnaSeleccionadaId = null;
    this.parentescoSeleccionado = '';
  }

  agregar() {
    if (this.insUpd) {
      this.service.insertarPersona(this.padre).subscribe(
        (resp: MensajeResponse) => {
          const personaGuardada = resp.object;
          const nuevoId = personaGuardada?.id_persona;
          this.toastr.success(resp.mensaje, 'Exito');
          if (this.alumnaSeleccionadaId && nuevoId) {
            const rel = new PadreAlumna();
            rel.id_padre = nuevoId;
            rel.id_alumna = this.alumnaSeleccionadaId;
            rel.parentesco = this.parentescoSeleccionado || 'Apoderado/a';
            this.padreAlumnaService.asignarAlumna(rel).subscribe(
              () => {
                this.toastr.success('Alumna vinculada correctamente', 'Exito');
                this.cargarTodasRelaciones();
              },
              (err) => this.toastr.error('Error al vincular alumna', 'Error')
            );
          }
          this.getPadres(this.paginaActual);
          this.resetForm();
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    } else {
      this.service.actualizarPersona(this.padre).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.success(resp.mensaje, 'Exito');
          this.getPadres(this.paginaActual);
          this.cargarTodasRelaciones();
          this.resetForm();
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    }
  }

  eliminar(p: iPadreApoderado) {
    if (confirm("Estas seguro de eliminar este padre?")) {
      this.service.eliminarPersona(p.id_persona).subscribe(
        (resp: MensajeResponse) => {
          this.getPadres(this.paginaActual);
          this.cargarTodasRelaciones();
          this.toastr.info(resp.mensaje, 'Eliminado');
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error?.mensaje || 'Error', 'Error');
        }
      );
    }
  }

  asignarAlumna() {
    if (!this.nuevaRelacion.id_alumna || !this.nuevaRelacion.id_padre) {
      this.toastr.warning('Selecciona una alumna', 'Atencion');
      return;
    }
    this.padreAlumnaService.asignarAlumna(this.nuevaRelacion).subscribe(
      (resp: MensajeResponse) => {
        this.toastr.success(resp.mensaje, 'Exito');
        this.cargarRelaciones(this.nuevaRelacion.id_padre);
        this.cargarTodasRelaciones();
        this.nuevaRelacion = new PadreAlumna();
        this.nuevaRelacion.id_padre = this.padre.id_persona;
      },
      (error) => {
        this.toastr.error(error.error?.mensaje || 'Error', 'Error');
      }
    );
  }

  removerAlumna(rel: iPadreAlumna) {
    if (confirm("Quitar esta alumna del padre?")) {
      this.padreAlumnaService.removerAlumna(rel.id_padre, rel.id_alumna).subscribe(
        (resp: MensajeResponse) => {
          this.toastr.info(resp.mensaje, 'Eliminado');
          this.cargarRelaciones(rel.id_padre);
          this.cargarTodasRelaciones();
        },
        (error) => {
          this.toastr.error('Error al remover', 'Error');
        }
      );
    }
  }

}
