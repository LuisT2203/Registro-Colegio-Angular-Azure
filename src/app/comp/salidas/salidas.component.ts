import { Component, OnInit } from '@angular/core';
import { SalidasService } from '../../service/salidas.service';
import { ToastrService } from 'ngx-toastr';
import { ISalidaAlumnas } from '../../model/isalidaAlumna';
import { SalidaAlumnas } from '../../model/salidaAlumna';
import { MensajeResponse } from '../../model/MensajeResponse';
import { CommonModule, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-salidas',
  standalone: true,
  imports: [CommonModule, FormsModule,NgFor],
  templateUrl: './salidas.component.html',
  styleUrl: './salidas.component.css'
})
export class SalidasComponent implements OnInit {

constructor(private service:SalidasService,
    private toastr: ToastrService){}

    salidas : ISalidaAlumnas[]=[];
    textoBoton ="Agregar";
    salida = new SalidaAlumnas();
    salidas1: any[]=[];
    insUpd = true;
    fechaBusqueda: string ='';
    nombre_alu: string ='';



  ngOnInit(): void {
    this.cargarSalidas();
  }

  cargarSalidas(): void{
    if (!this.fechaBusqueda && !this.nombre_alu) {
      // Obtener la fecha actual local en formato 'YYYY-MM-DD'
      const fechaLocal = new Date();
      const year = fechaLocal.getFullYear();
      const month = String(fechaLocal.getMonth() + 1).padStart(2, '0'); // Los meses en JavaScript van de 0 a 11
      const day = String(fechaLocal.getDate()).padStart(2, '0');
      this.fechaBusqueda = `${year}-${month}-${day}`;
  }
    this.service.listarSalidas(this.fechaBusqueda, this.nombre_alu || undefined)
      .subscribe(
        (data: any) => {
          this.salidas1 = data?.object || [];
        },
        (error: Error) => {
          console.error('Error al cargar los encargos:', error);
        }
      );
  }

  buscarPorFecha(): void {
    this.nombre_alu = '';
    this.cargarSalidas();
  }
  buscarPorNombreE(): void {
    this.fechaBusqueda = '';
    this.cargarSalidas();
  }
  editar(sa: ISalidaAlumnas) {
        this.textoBoton = "Actualizar";
        this.insUpd = false;
        this.service.getSA(sa.id_salida).subscribe(
          (data: any) => {
            this.salida = data;

          }
        );
  }
  agregarSA() {
        if (this.insUpd) {
          this.service.insertarSA(this.salida).subscribe(
            (resp:MensajeResponse) => {
              this.cargarSalidas();
              this.resetForm();
              this.toastr.success(resp.mensaje, 'Éxito');
            },
            (error) => {
              console.error('Error al agregar:', error);
              this.toastr.error(error.error, 'Error');
            }
          );
        } else {
          this.service.actualizarSA(this.salida).subscribe(
            (resp:MensajeResponse) => {
              this.cargarSalidas();
              this.resetForm();
              this.toastr.success(resp.mensaje, 'Éxito');
            },
            (error) => {
              console.error('Error al actualizar:', error);
              this.toastr.error(error.error, 'Error');
            }
          );
        }
      }

resetForm() {
      this.salida = new SalidaAlumnas();
      this.insUpd = true;
      this.textoBoton = "Agregar";
      this.setCurrentTime();

      // Cierra el modal programáticamente

    }

    setCurrentTime() {
      const now = new Date();
      const timeString = now.toTimeString().slice(0, 5); // Obtiene la hora en formato HH:MM
      this.salida.hora_retorno = timeString;
      this.salida.hora_salida = timeString;
    }
    eliminar(enc: ISalidaAlumnas) {
          if (confirm("¿Estás seguro de eliminar este empleado?")) {
              this.service.eliminarSA(enc.id_salida).subscribe(
                  (resp :MensajeResponse) => {
                    this.cargarSalidas(); // Actualizar la lista después de eliminar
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
