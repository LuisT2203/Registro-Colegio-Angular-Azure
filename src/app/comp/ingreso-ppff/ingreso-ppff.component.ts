import { Component, OnInit } from '@angular/core';
import { IngresoService } from '../../service/ingreso.service';
import { PersonaService } from '../../service/persona.service';
import { PadreAlumnaService } from '../../service/padre-alumna.service';
import { ToastrService } from 'ngx-toastr';
import { iPadreApoderado } from '../../model/iPadreApoderado';
import { iAlumna } from '../../model/iAlumna';
import { iPadreAlumna } from '../../model/iPadreAlumna';
import { IngresoPersonal } from '../../model/ingreso-personal';
import { PadreApoderado } from '../../model/padre-apoderado';
import { iIngresoPersonal } from '../../model/iIngresoPersonal';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-ingreso-ppff',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule],
  templateUrl: './ingreso-ppff.component.html',
  styleUrl: './ingreso-ppff.component.css'
})
export class IngresoPpffComponent implements OnInit {

  constructor(private service: IngresoService,
    private personaService: PersonaService,
    private padreAlumnaService: PadreAlumnaService,
    private toastr: ToastrService) { }

  padres: iPadreApoderado[] = [];
  alumnasRelacionadas: iPadreAlumna[] = [];
  textoBoton = "Agregar";
  ingreso = new IngresoPersonal();
  padre = new PadreApoderado();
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
    this.getPadres();
    this.setCurrentTime();
  }

  setCurrentTime() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    this.ingreso.fecha = `${y}-${m}-${d}`;
    this.ingreso.hora_ingreso = now.toTimeString().slice(0, 5);
    this.ingreso.hora_salida = now.toTimeString().slice(0, 5);
  }

  onPadreSelect(padre: iPadreApoderado) {
    this.cargarAlumnasRelacionadas(padre.id_persona);
  }

  cargarAlumnasRelacionadas(idPadre: number) {
    this.padreAlumnaService.listarPorPadre(idPadre).subscribe(
      (data: any) => {
        this.alumnasRelacionadas = data?.object || [];
      }
    );
  }

  cargarIngresos(): void {
    if (!this.fechaBusqueda && !this.idPersona) {
      const fechaLocal = new Date();
      const year = fechaLocal.getFullYear();
      const month = String(fechaLocal.getMonth() + 1).padStart(2, '0');
      const day = String(fechaLocal.getDate()).padStart(2, '0');
      this.fechaBusqueda = `${year}-${month}-${day}`;
    }
    this.service.listarIngreso(this.fechaBusqueda, this.idPersona || undefined, 'PADRE')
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
        const personaSeleccionada = this.padres
          .find(p => p.id_persona === this.ingreso.persona?.id_persona);
        setTimeout(() => {
          this.ingreso.persona = personaSeleccionada!;
        }, 0);
        if (personaSeleccionada) {
          this.cargarAlumnasRelacionadas(personaSeleccionada.id_persona);
        }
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
          this.toastr.success(resp.mensaje, 'Exito');
          this.cargarIngresos();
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
    this.alumnasRelacionadas = [];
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
        },
        (error) => {
          console.error('Error al Eliminar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

  agregarPadre() {
    this.personaService.insertarPersona(this.padre).subscribe(
      (resp: MensajeResponse) => {
        this.toastr.success(resp.mensaje, 'Exito');
        this.getPadres();
      },
      (error) => {
        console.error('Error al agregar:', error);
        this.toastr.error(error.error, 'Error');
      }
    );
  }

  getPadres() {
    this.personaService.listarTodosPadres().subscribe(
      (data: any) => this.padres = data?.object || []
    );
  }

  descargarPdf(id_persona: number) {
    if (!id_persona) {
      console.error('ID no definido');
      return;
    }
    this.service.exportPdfById(id_persona).subscribe((data: Blob) => {
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ReporteIngreso_${id_persona}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    });
  }

  abrirModalIngreso() {
    this.insUpd = true;
    this.textoBoton = "Agregar";
    this.ingreso = new IngresoPersonal();
    this.setCurrentTime();
  }
}
