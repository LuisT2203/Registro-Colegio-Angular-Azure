import { Component, OnInit } from '@angular/core';
import { SalidasService } from '../../service/salidas.service';
import { PersonaService } from '../../service/persona.service';
import { PadreAlumnaService } from '../../service/padre-alumna.service';
import { ToastrService } from 'ngx-toastr';
import { ISalidaAlumnas, IPadreRelacionado } from '../../model/isalidaAlumna';
import { SalidaAlumnas } from '../../model/salidaAlumna';
import { iAlumna } from '../../model/iAlumna';
import { PadreApoderado } from '../../model/padre-apoderado';
import { MensajeResponse } from '../../model/MensajeResponse';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';

@Component({
  selector: 'app-salidas',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './salidas.component.html',
  styleUrl: './salidas.component.css'
})
export class SalidasComponent implements OnInit {

  constructor(private service: SalidasService,
    private personaService: PersonaService,
    private padreAlumnaService: PadreAlumnaService,
    private toastr: ToastrService) { }

  alumnas: iAlumna[] = [];
  padresRelacionados: IPadreRelacionado[] = [];
  padreSeleccionado: IPadreRelacionado | null = null;
  salidas1: any[] = [];
  textoBoton = "Agregar";
  salida = new SalidaAlumnas();
  insUpd = true;
  fechaBusqueda: string = '';
  idAlumnaBusqueda: number | null = null;

  mostrarModalFamiliar = false;
  nuevoFamiliar = new PadreApoderado();
  parentescoFamiliar = 'Apoderado';

  ngOnInit(): void {
    this.cargarSalidas();
    this.cargarAlumnas();
  }

  cargarAlumnas() {
    this.personaService.listarAlumnas().subscribe(
      (data: any) => {
        this.alumnas = data?.object || [];
      }
    );
  }

  cargarSalidas(): void {
    if (!this.fechaBusqueda && !this.idAlumnaBusqueda) {
      const fechaLocal = new Date();
      const year = fechaLocal.getFullYear();
      const month = String(fechaLocal.getMonth() + 1).padStart(2, '0');
      const day = String(fechaLocal.getDate()).padStart(2, '0');
      this.fechaBusqueda = `${year}-${month}-${day}`;
    }
    this.service.listarSalidas(this.fechaBusqueda, this.idAlumnaBusqueda || undefined)
      .subscribe(
        (data: any) => {
          this.salidas1 = data?.object || [];
        },
        (error: Error) => {
          console.error('Error al cargar las salidas:', error);
        }
      );
  }

  onAlumnaChange(alumna: iAlumna | null, callback?: () => void) {
    this.salida.alumna = alumna as any;
    this.salida.id_alumna = alumna ? alumna.id_persona : 0;
    this.padresRelacionados = [];
    this.padreSeleccionado = null;

    if (alumna && alumna.id_persona) {
      this.service.listarPadresPorAlumna(alumna.id_persona).subscribe(
        (data: any) => {
          this.padresRelacionados = data?.object || [];
          if (callback) callback();
        },
        (error) => console.error('Error al cargar padres:', error)
      );
    }
  }

  onPadreChange(padre: IPadreRelacionado | null) {
    if (padre) {
      this.padreSeleccionado = padre;
      this.salida.id_padre = padre.id_padre;
      this.salida.personaquerecoje = padre.nombre + ' ' + padre.apellido;
      this.salida.dni = padre.dni || '';
      this.salida.parentesco = padre.parentesco;
    } else {
      this.padreSeleccionado = null;
      this.salida.id_padre = 0;
      this.salida.personaquerecoje = '';
      this.salida.dni = '';
      this.salida.parentesco = '';
    }
  }

  abrirModalFamiliar() {
    this.nuevoFamiliar = new PadreApoderado();
    this.parentescoFamiliar = 'Apoderado';
    this.mostrarModalFamiliar = true;
  }

  agregarFamiliar() {
    if (!this.nuevoFamiliar.nombre || !this.nuevoFamiliar.apellido) {
      this.toastr.warning('Nombre y apellido son obligatorios', 'Atencion');
      return;
    }
    if (!this.salida.alumna || !this.salida.alumna.id_persona) {
      this.toastr.warning('Seleccione una alumna primero', 'Atencion');
      return;
    }

    const alumnaId = this.salida.alumna.id_persona;
    this.nuevoFamiliar.tipo = 'PADRE';

    this.personaService.insertarPersona(this.nuevoFamiliar).subscribe(
      (resp: MensajeResponse) => {
        const nuevoId = (resp.object as any)?.id_persona;
        if (nuevoId) {
          this.padreAlumnaService.asignarAlumna({
            id_padre: nuevoId,
            id_alumna: alumnaId,
            parentesco: this.parentescoFamiliar,
            es_tutor_principal: false
          }).subscribe(() => {
            this.toastr.success('Familiar agregado correctamente', 'Exito');
            this.onAlumnaChange(this.salida.alumna);
          });
        }
      },
      (error) => {
        console.error('Error al agregar familiar:', error);
        this.toastr.error('Error al agregar familiar', 'Error');
      }
    );
  }

  buscarPorFecha(): void {
    this.idAlumnaBusqueda = null;
    this.cargarSalidas();
  }

  buscarPorAlumna(): void {
    this.fechaBusqueda = '';
    this.cargarSalidas();
  }

  editar(sa: ISalidaAlumnas) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getSA(sa.id_salida).subscribe(
      (data: any) => {
        this.salida = data;
        const alumnaSeleccionada = this.alumnas
          .find(a => a.id_persona === this.salida.alumna?.id_persona);
        setTimeout(() => {
          this.salida.alumna = alumnaSeleccionada!;
          this.onAlumnaChange(alumnaSeleccionada!, () => {
            if (this.salida.id_padre) {
              const padreEncontrado = this.padresRelacionados
                .find(p => p.id_padre === this.salida.id_padre);
              if (padreEncontrado) {
                this.onPadreChange(padreEncontrado);
              }
            }
          });
        }, 0);
      }
    );
  }

  agregarSA() {
    if (this.insUpd) {
      this.service.insertarSA(this.salida).subscribe(
        (resp: MensajeResponse) => {
          this.cargarSalidas();
          this.resetForm();
          this.toastr.success(resp.mensaje, 'Exito');
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error?.mensaje || 'Error al guardar', 'Error');
        }
      );
    } else {
      this.service.actualizarSA(this.salida).subscribe(
        (resp: MensajeResponse) => {
          this.cargarSalidas();
          this.resetForm();
          this.toastr.success(resp.mensaje, 'Exito');
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error?.mensaje || 'Error al actualizar', 'Error');
        }
      );
    }
  }

  resetForm() {
    this.salida = new SalidaAlumnas();
    this.padresRelacionados = [];
    this.padreSeleccionado = null;
    this.insUpd = true;
    this.textoBoton = "Agregar";
    this.setCurrentTime();
  }

  setCurrentTime() {
    const now = new Date();
    const timeString = now.toTimeString().slice(0, 5);
    this.salida.hora_retorno = timeString;
    this.salida.hora_salida = timeString;
  }

  eliminar(sa: ISalidaAlumnas) {
    if (confirm("Estas seguro de eliminar esta salida?")) {
      this.service.eliminarSA(sa.id_salida).subscribe(
        (resp: MensajeResponse) => {
          this.cargarSalidas();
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
