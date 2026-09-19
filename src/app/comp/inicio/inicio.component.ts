import { Component, OnInit } from '@angular/core';
import { IngresoService } from '../../service/ingreso.service';
import { EncargoService } from '../../service/encargo.service';
import { CommonModule } from '@angular/common';
import { SalidasService } from '../../service/salidas.service';

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './inicio.component.html',
  styleUrl: './inicio.component.css'
})
export class InicioComponent implements OnInit {

  constructor(private serviceIngreso: IngresoService,
    private serviceEn: EncargoService, private serviceSA: SalidasService
  ) { }

  ngOnInit(): void {
    this.cargarIngresos();
    this.cargarEncargos();
    this.cargarSalidas();
  }

  fechaBusqueda: string = '';
  ingresos1: any[] = [];
  encargos1: any[] = [];
  salidas: any[] = [];

  cargarIngresos(): void {
    const fechaLocal = new Date();
    const year = fechaLocal.getFullYear();
    const month = String(fechaLocal.getMonth() + 1).padStart(2, '0');
    const day = String(fechaLocal.getDate()).padStart(2, '0');
    this.fechaBusqueda = `${year}-${month}-${day}`;

    this.serviceIngreso.listarIngreso(this.fechaBusqueda).subscribe(
      (data: any) => {
        this.ingresos1 = data?.object || [];
      },
      (error: Error) => {
        console.error('Error al cargar los ingresos:', error);
      }
    );
  }

  cargarEncargos(): void {
    this.serviceEn.listarEncargos(this.fechaBusqueda || undefined).subscribe(
      (data: any) => {
        this.encargos1 = data?.object || [];
      },
      (error: Error) => {
        console.error('Error al cargar los encargos:', error);
      }
    );
  }

  cargarSalidas(): void {
    this.serviceSA.listarSalidas(this.fechaBusqueda || undefined).subscribe(
      (data: any) => {
        this.salidas = data?.object || [];
      },
      (error: Error) => {
        console.error('Error al cargar las salidas:', error);
      }
    );
  }

}
