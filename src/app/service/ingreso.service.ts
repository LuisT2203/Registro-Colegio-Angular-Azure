import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MensajeResponse } from '../model/MensajeResponse';
import { environment } from './../../environments/environment';
import { iIngresoPersonal } from '../model/iIngresoPersonal';

@Injectable({
  providedIn: 'root'
})
export class IngresoService {
  private baseURL = `${environment.API_URL}/ControladorIngreso`;

  constructor(private http: HttpClient) { }

  listarIngreso(fecha?: string, idPersona?: number, tipoPersona?: string): Observable<MensajeResponse> {
    let params = new HttpParams();
    if (fecha) {
      params = params.set('fecha', fecha);
    }
    if (idPersona) {
      params = params.set('idPersona', idPersona.toString());
    }
    if (tipoPersona) {
      params = params.set('tipoPersona', tipoPersona);
    }
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarIngreso`, { params });
  }

  insertarIngreso(ip: iIngresoPersonal) {
    return this.http.post<MensajeResponse>(`${this.baseURL}/saveIngreso`, ip);
  }

  actualizarIngreso(ip: iIngresoPersonal) {
    return this.http.put<MensajeResponse>(`${this.baseURL}/updateIngreso`, ip);
  }

  getIngreso(id_ingreso: number) {
    return this.http.get<iIngresoPersonal>(`${this.baseURL}/editarIngreso/${id_ingreso}`);
  }

  eliminarIngreso(id_ingreso: number) {
    return this.http.delete<MensajeResponse>(`${this.baseURL}/eliminarIngreso/${id_ingreso}`);
  }

  exportPdfById(id_persona: number): Observable<Blob> {
    return this.http.get(`${this.baseURL}/export-pdf/${id_persona}`, { responseType: 'blob' });
  }

  exportExcelById(id_persona: number): Observable<Blob> {
    return this.http.get(`${this.baseURL}/export-excel/${id_persona}`, { responseType: 'blob' });
  }

  consultarHorasDetalle(idPersona: number, fechaInicio: string, fechaFin: string): Observable<MensajeResponse> {
    let params = new HttpParams()
      .set('idPersona', idPersona.toString())
      .set('fechaInicio', fechaInicio)
      .set('fechaFin', fechaFin);
    return this.http.get<MensajeResponse>(`${this.baseURL}/consultarHorasDetalle`, { params });
  }
}
