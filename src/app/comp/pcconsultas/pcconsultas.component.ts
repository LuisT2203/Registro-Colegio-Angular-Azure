import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgApexchartsModule } from 'ng-apexcharts';
import { IngresoService } from '../../service/ingreso.service';
import { PersonaService } from '../../service/persona.service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-pcconsultas',
  standalone: true,
  imports: [CommonModule, FormsModule, NgSelectModule, NgApexchartsModule],
  templateUrl: './pcconsultas.component.html',
  styleUrl: './pcconsultas.component.css'
})
export class PCConsultasComponent implements OnInit, OnDestroy {

  personales: any[] = [];
  personalSeleccionado: any = null;
  fechaInicio: string = '';
  fechaFin: string = '';

  totalHoras: number = 0;
  diasTrabajados: number = 0;
  promedioDiario: number = 0;
  detalle: any[] = [];
  consultado: boolean = false;
  nombreTrabajador: string = '';
  cargoTrabajador: string = '';
  filtroActual: string = 'mes';

  barChartOptions: any = {};
  donutChartOptions: any = {};

  paginaActual = 0;
  totalPaginas = 0;
  totalElementos = 0;
  readonly pageSize = 15;

  constructor(
    private service: IngresoService,
    private personaService: PersonaService,
    private toastr: ToastrService
  ) { }

  ngOnInit(): void {
    this.cargarPersonales();
    this.setMesActual();
  }

  ngOnDestroy(): void { }

  get detallePaginado(): any[] {
    const start = this.paginaActual * this.pageSize;
    return this.detalle.slice(start, start + this.pageSize);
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

  cambiarPagina(page: number): void {
    if (page >= 0 && page < this.totalPaginas) {
      this.paginaActual = page;
    }
  }

  cargarPersonales(): void {
    this.personaService.listarTodosTrabajadores().subscribe({
      next: (data: any) => {
        this.personales = data?.object || [];
      },
      error: () => {
        this.toastr.error('Error al cargar la lista de personal', 'Error');
      }
    });
  }

  onPersonalChange(event: any): void {
    if (event && event.id_persona) {
      this.personalSeleccionado = event;
      this.consultar();
    }
  }

  setMesActual(): void {
    const ahora = new Date();
    const primerDia = new Date(ahora.getFullYear(), ahora.getMonth(), 1);
    const ultimoDia = new Date(ahora.getFullYear(), ahora.getMonth() + 1, 0);
    this.fechaInicio = this.formatDate(primerDia);
    this.fechaFin = this.formatDate(ultimoDia);
  }

  setHoy(): void {
    const hoy = this.formatDate(new Date());
    this.fechaInicio = hoy;
    this.fechaFin = hoy;
    this.filtroActual = 'hoy';
    if (this.personalSeleccionado) this.consultar();
  }

  setSemana(): void {
    const ahora = new Date();
    const dia = ahora.getDay();
    const lunes = new Date(ahora);
    lunes.setDate(ahora.getDate() - (dia === 0 ? 6 : dia - 1));
    const domingo = new Date(lunes);
    domingo.setDate(lunes.getDate() + 6);
    this.fechaInicio = this.formatDate(lunes);
    this.fechaFin = this.formatDate(domingo);
    this.filtroActual = 'semana';
    if (this.personalSeleccionado) this.consultar();
  }

  setMes(): void {
    this.setMesActual();
    this.filtroActual = 'mes';
    if (this.personalSeleccionado) this.consultar();
  }

  setTodos(): void {
    this.fechaInicio = '2000-01-01';
    this.fechaFin = this.formatDate(new Date());
    this.filtroActual = 'todos';
    if (this.personalSeleccionado) this.consultar();
  }

  consultar(): void {
    if (!this.personalSeleccionado) {
      this.toastr.warning('Seleccione un trabajador', 'Atencion');
      return;
    }

    const inicio = this.fechaInicio || '2000-01-01';
    const fin = this.fechaFin || this.formatDate(new Date());

    const id = this.personalSeleccionado.id_persona;
    this.service.consultarHorasDetalle(id, inicio, fin).subscribe({
      next: (response: any) => {
        const data = response.object;
        this.nombreTrabajador = data.personal?.nombre + ' ' + data.personal?.apellido || '';
        this.cargoTrabajador = data.personal?.cargo || '';
        this.totalHoras = data.totalHoras || 0;
        this.diasTrabajados = data.diasTrabajados || 0;
        this.promedioDiario = data.promedioDiario || 0;
        this.detalle = data.detalle || [];
        this.consultado = true;
        this.paginaActual = 0;
        this.totalElementos = this.detalle.length;
        this.totalPaginas = Math.ceil(this.detalle.length / this.pageSize);
        this.renderizarGraficos();
      },
      error: (err) => {
        this.toastr.error(err?.error?.mensaje || 'Error al consultar', 'Error');
      }
    });
  }

  private getDonutData(diasSemana: string[]): { labels: string[], series: number[] } {
    const horasPorDia = new Map<string, number>();
    diasSemana.forEach(d => horasPorDia.set(d, 0));

    this.detalle.forEach(d => {
      const parts = d.fecha.split('-');
      const fechaObj = new Date(+parts[0], +parts[1] - 1, +parts[2]);
      const diaIdx = fechaObj.getDay();
      const diaNombre = diasSemana[diaIdx === 0 ? 6 : diaIdx - 1];
      horasPorDia.set(diaNombre, (horasPorDia.get(diaNombre) || 0) + d.horas);
    });

    const labels: string[] = [];
    const series: number[] = [];
    diasSemana.forEach(dia => {
      const horas = Math.round((horasPorDia.get(dia) || 0) * 100) / 100;
      if (horas > 0) {
        labels.push(dia);
        series.push(horas);
      }
    });

    return { labels, series };
  }

  private getDonutColors(labels: string[]): string[] {
    const colors = ['#0f172a', '#10b981', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#ec4899'];
    return labels.map((_, i) => colors[i % colors.length]);
  }

  renderizarGraficos(): void {
    if (this.detalle.length === 0) return;

    const diasSemana = ['Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab', 'Dom'];

    this.renderizarBarChart(diasSemana);
    this.renderizarDonutChart(diasSemana);
  }

  private renderizarBarChart(diasSemana: string[]): void {
    let labels: string[] = [];
    let data: number[] = [];
    let barTitle = '';

    switch (this.filtroActual) {
      case 'hoy': {
        this.detalle.forEach(d => {
          labels.push(d.horaIngreso + ' - ' + d.horaSalida);
          data.push(d.horas);
        });
        barTitle = 'Horas del Día';
        break;
      }
      case 'semana': {
        const horasPorDia = new Map<string, number>();
        diasSemana.forEach(d => horasPorDia.set(d, 0));

        this.detalle.forEach(d => {
          const parts = d.fecha.split('-');
          const fechaObj = new Date(+parts[0], +parts[1] - 1, +parts[2]);
          const diaIdx = fechaObj.getDay();
          const diaNombre = diasSemana[diaIdx === 0 ? 6 : diaIdx - 1];
          horasPorDia.set(diaNombre, (horasPorDia.get(diaNombre) || 0) + d.horas);
        });

        diasSemana.forEach(dia => {
          const horas = horasPorDia.get(dia) || 0;
          if (horas > 0 || this.filtroActual === 'semana') {
            labels.push(dia);
            data.push(Math.round(horas * 100) / 100);
          }
        });
        barTitle = 'Horas por Día de la Semana';
        break;
      }
      case 'mes': {
        const horasPorSemana = new Map<number, number>();
        for (let i = 1; i <= 5; i++) horasPorSemana.set(i, 0);

        this.detalle.forEach(d => {
          const parts = d.fecha.split('-');
          const dia = +parts[2];
          const semana = Math.ceil(dia / 7);
          horasPorSemana.set(semana, (horasPorSemana.get(semana) || 0) + d.horas);
        });

        for (let i = 1; i <= 5; i++) {
          const horas = horasPorSemana.get(i) || 0;
          if (horas > 0) {
            labels.push('Sem ' + i);
            data.push(Math.round(horas * 100) / 100);
          }
        }
        barTitle = 'Horas por Semana del Mes';
        break;
      }
      case 'todos': {
        const horasPorMes = new Map<string, number>();
        const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

        this.detalle.forEach(d => {
          const parts = d.fecha.split('-');
          const year = +parts[0];
          const month = +parts[1];
          const key = mesesNombres[month - 1] + ' ' + year;
          horasPorMes.set(key, (horasPorMes.get(key) || 0) + d.horas);
        });

        horasPorMes.forEach((horas, mesLabel) => {
          labels.push(mesLabel);
          data.push(Math.round(horas * 100) / 100);
        });
        barTitle = 'Horas por Mes';
        break;
      }
    }

    const columnWidth = this.filtroActual === 'todos' ? '55%' : this.filtroActual === 'semana' ? '60%' : '55%';

    this.barChartOptions = {
      series: [{
        name: 'Horas',
        data: data
      }],
      chart: {
        type: 'bar',
        height: 300,
        toolbar: { show: false },
        fontFamily: 'Inter, sans-serif',
        foreColor: '#64748b',
        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 800,
          animateGradually: { enabled: true, delay: 150 },
          dynamicAnimation: { enabled: true, speed: 350 }
        }
      },
      plotOptions: {
        bar: {
          borderRadius: 8,
          borderRadiusApplication: 'end',
          columnWidth: columnWidth,
          distributed: false,
          horizontal: false,
          dataLabels: {
            position: 'top',
            enabled: true,
            formatter: (val: number) => val + 'h',
            style: {
              fontSize: '11px',
              fontWeight: 600,
              fontFamily: 'Inter',
              colors: ['#0f172a']
            },
            offsetY: -18
          }
        }
      },
      fill: {
        type: 'gradient',
        gradient: {
          shade: 'light',
          type: 'vertical',
          shadeIntensity: 0.2,
          gradientToColors: ['#3b82f6'],
          inverseColors: false,
          opacityFrom: 1,
          opacityTo: 0.85,
          stops: [0, 100]
        }
      },
      colors: ['#0f172a'],
      dataLabels: {
        enabled: true,
        formatter: (val: number) => val + 'h',
        offsetY: -18,
        style: {
          fontSize: '11px',
          fontWeight: 600,
          fontFamily: 'Inter',
          colors: ['#0f172a']
        }
      },
      tooltip: {
        theme: 'dark',
        style: {
          fontSize: '13px',
          fontFamily: 'Inter'
        },
        x: { show: true },
        y: {
          formatter: (val: number) => val + ' horas'
        },
        marker: { show: false }
      },
      xaxis: {
        categories: labels,
        axisBorder: { show: false },
        axisTicks: { show: false },
        labels: {
          style: {
            fontSize: '11px',
            fontWeight: 500,
            fontFamily: 'Inter',
            colors: ['#64748b']
          },
          trim: true
        },
        crosshairs: {
          show: true,
          stroke: { color: '#f1f5f9', width: 1, dashArray: 4 }
        }
      },
      yaxis: {
        opposite: false,
        labels: {
          formatter: (val: number) => val + 'h',
          style: {
            fontSize: '12px',
            fontFamily: 'Inter',
            colors: ['#94a3b8']
          },
          offsetX: -10
        }
      },
      grid: {
        show: true,
        borderColor: '#f1f5f9',
        strokeDashArray: 4,
        position: 'front',
        padding: { top: -20, right: 10, bottom: 0, left: 10 }
      },
      responsive: [{
        breakpoint: 768,
        options: {
          chart: { height: 220 },
          plotOptions: {
            bar: { columnWidth: '70%' }
          },
          dataLabels: {
            style: { fontSize: '10px' },
            offsetY: -12
          }
        }
      }]
    };
  }

  private renderizarDonutChart(diasSemana: string[]): void {
    const donutData = this.getDonutData(diasSemana);

    const totalHoras = donutData.series.reduce((a, b) => a + b, 0);

    this.donutChartOptions = {
      series: donutData.series,
      chart: {
        type: 'donut',
        height: 300,
        fontFamily: 'Inter, sans-serif',
        foreColor: '#64748b',
        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 600,
          animateGradually: { enabled: true, delay: 100 }
        },
        dropShadow: {
          enabled: false
        }
      },
      labels: donutData.labels,
      colors: this.getDonutColors(donutData.labels),
      plotOptions: {
        pie: {
          donut: {
            size: '70%',
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: '13px',
                fontWeight: 600,
                fontFamily: 'Inter',
                color: '#64748b',
                offsetY: -10
              },
              value: {
                show: true,
                fontSize: '18px',
                fontWeight: 700,
                fontFamily: 'Inter',
                color: '#0f172a',
                offsetY: 5,
                formatter: (val: string) => val + 'h'
              },
              total: {
                show: true,
                showAlways: true,
                label: 'Total',
                fontSize: '12px',
                fontWeight: 500,
                fontFamily: 'Inter',
                color: '#94a3b8',
                formatter: () => totalHoras.toFixed(1) + 'h'
              }
            }
          },
          customScale: 1,
          dataLabels: {
            offset: 0,
            minAngleToValue: 15
          }
        }
      },
      dataLabels: {
        enabled: true,
        formatter: (val: number, opts: any) => {
          const horas = opts.w.config.series[opts.seriesIndex];
          return horas > 0 ? Math.round(val) + '%' : '';
        },
        style: {
          fontSize: '11px',
          fontWeight: 600,
          fontFamily: 'Inter',
          colors: ['#ffffff']
        },
        dropShadow: {
          enabled: false
        }
      },
      legend: {
        show: true,
        position: 'bottom',
        horizontalAlign: 'center',
        fontSize: '12px',
        fontWeight: 500,
        fontFamily: 'Inter',
        markers: {
          width: 10,
          height: 10,
          radius: 3
        },
        itemMargin: {
          horizontal: 12,
          vertical: 6
        },
        formatter: (seriesName: string, opts: any) => {
          const horas = opts.w.config.series[opts.seriesIndex];
          return `${seriesName}: ${horas}h`;
        }
      },
      tooltip: {
        theme: 'dark',
        style: {
          fontSize: '13px',
          fontFamily: 'Inter'
        },
        y: {
          formatter: (val: number) => val.toFixed(1) + ' horas'
        }
      },
      stroke: {
        show: true,
        width: 2,
        colors: ['#ffffff']
      },
      responsive: [{
        breakpoint: 768,
        options: {
          chart: { height: 260 },
          legend: {
            position: 'bottom',
            fontSize: '11px'
          }
        }
      }]
    };
  }

  descargarPdf(): void {
    if (!this.personalSeleccionado) return;
    this.service.exportPdfById(this.personalSeleccionado.id_persona).subscribe({
      next: (data: Blob) => {
        const blob = new Blob([data], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Informe_${this.personalSeleccionado.nombre}_${this.personalSeleccionado.apellido}.pdf`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastr.success('PDF descargado correctamente', 'Exito');
      },
      error: () => this.toastr.error('Error al descargar el PDF', 'Error')
    });
  }

  descargarExcel(): void {
    if (!this.personalSeleccionado) return;
    this.service.exportExcelById(this.personalSeleccionado.id_persona).subscribe({
      next: (data: Blob) => {
        const blob = new Blob([data], { type: 'application/vnd.ms-excel' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Informe_${this.personalSeleccionado.nombre}_${this.personalSeleccionado.apellido}.xls`;
        a.click();
        window.URL.revokeObjectURL(url);
        this.toastr.success('Excel descargado correctamente', 'Exito');
      },
      error: () => this.toastr.error('Error al descargar el Excel', 'Error')
    });
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}