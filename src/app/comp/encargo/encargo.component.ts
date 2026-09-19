import { Component, OnInit } from '@angular/core';
import { EncargoService } from '../../service/encargo.service';
import { ToastrService } from 'ngx-toastr';
import { Iencargo } from '../../model/iencargo';
import { Encargo } from '../../model/encargo';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MensajeResponse } from '../../model/MensajeResponse';

@Component({
  selector: 'app-encargo',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './encargo.component.html',
  styleUrl: './encargo.component.css'
})
export class EncargoComponent implements OnInit {

  constructor(private service: EncargoService,
    private toastr: ToastrService) { }

  encargos: Iencargo[] = [];
  textoBoton = "Agregar";
  encargo = new Encargo();
  encargos1: any[] = [];
  insUpd = true;
  fechaBusqueda: string = '';
  encargoNombre: string = '';

  ngOnInit(): void {
    this.cargarEncargos();
  }

  cargarEncargos(): void {
    if (!this.fechaBusqueda && !this.encargoNombre) {
      const fechaLocal = new Date();
      const year = fechaLocal.getFullYear();
      const month = String(fechaLocal.getMonth() + 1).padStart(2, '0');
      const day = String(fechaLocal.getDate()).padStart(2, '0');
      this.fechaBusqueda = `${year}-${month}-${day}`;
    }
    this.service.listarEncargos(this.fechaBusqueda, this.encargoNombre || undefined)
      .subscribe(
        (data: any) => {
          this.encargos1 = data?.object || [];
        },
        (error: Error) => {
          console.error('Error al cargar los encargos:', error);
        }
      );
  }

  buscarPorFecha(): void {
    this.encargoNombre = '';
    this.cargarEncargos();
  }

  buscarPorNombre(): void {
    this.fechaBusqueda = '';
    this.cargarEncargos();
  }

  editar(enc: Iencargo) {
    this.textoBoton = "Actualizar";
    this.insUpd = false;
    this.service.getEnc(enc.id_enc).subscribe(
      (data: any) => {
        this.encargo = data;
      }
    );
  }

  agregarEnc() {
    if (this.insUpd) {
      this.service.insertarEnc(this.encargo).subscribe(
        (resp: MensajeResponse) => {
          this.cargarEncargos();
          this.resetForm();
          this.toastr.success(resp.mensaje, 'Exito');
        },
        (error) => {
          console.error('Error al agregar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    } else {
      this.service.actualizarEnc(this.encargo).subscribe(
        (resp: MensajeResponse) => {
          this.cargarEncargos();
          this.resetForm();
          this.toastr.success(resp.mensaje, 'Exito');
        },
        (error) => {
          console.error('Error al actualizar:', error);
          this.toastr.error(error.error, 'Error');
        }
      );
    }
  }

  resetForm() {
    this.encargo = new Encargo();
    this.insUpd = true;
    this.textoBoton = "Agregar";
  }

  eliminar(enc: Iencargo) {
    if (confirm("Estas seguro de eliminar este encargo?")) {
      this.service.eliminarEnc(enc.id_enc).subscribe(
        (resp: MensajeResponse) => {
          this.cargarEncargos();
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
