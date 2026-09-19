import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MensajeResponse } from '../model/MensajeResponse';
import { ISalidaAlumnas, IPadreRelacionado } from '../model/isalidaAlumna';
import { environment } from './../../environments/environment'

@Injectable({
  providedIn: 'root'
})
export class SalidasService {

  private baseURL = `${environment.API_URL}/ControladorSA`;

  constructor(private http: HttpClient) { }

  listarSalidas(fechaBusqueda?: string, idAlumna?: number): Observable<MensajeResponse> {
    let params = new HttpParams();
    if (fechaBusqueda) {
      params = params.set('fechaBusqueda', fechaBusqueda);
    }
    if (idAlumna) {
      params = params.set('idAlumna', idAlumna.toString());
    }
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarSalidas`, { params });
  }

  insertarSA(sa: ISalidaAlumnas) {
    return this.http.post<MensajeResponse>(`${this.baseURL}/saveSalida`, sa);
  }

  actualizarSA(sa: ISalidaAlumnas) {
    return this.http.put<MensajeResponse>(`${this.baseURL}/updateSalida`, sa);
  }

  getSA(id_salida: number) {
    return this.http.get<ISalidaAlumnas>(`${this.baseURL}/editarSA/${id_salida}`);
  }

  eliminarSA(id_salida: number) {
    return this.http.delete<MensajeResponse>(`${this.baseURL}/eliminarSA/${id_salida}`);
  }

  listarPadresPorAlumna(idAlumna: number): Observable<MensajeResponse> {
    return this.http.get<MensajeResponse>(`${this.baseURL}/padresPorAlumna/${idAlumna}`);
  }
}
