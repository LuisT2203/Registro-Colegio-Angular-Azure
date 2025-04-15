import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { MensajeResponse } from '../model/MensajeResponse';
import { ISalidaAlumnas } from '../model/isalidaAlumna';
import {environment} from './../../environments/environment'

@Injectable({
  providedIn: 'root'
})
export class SalidasService {

  private baseURL = `${environment.API_URL}/ControladorSA`;

 constructor(private http: HttpClient) { }

 listarSalidas(fechaBusqueda?: string, nombre_alu?: string): Observable<MensajeResponse> {
     let params = new HttpParams();
     if (fechaBusqueda) {
       params = params.set('fechaBusqueda', fechaBusqueda);
     }
     if (nombre_alu) {
       params = params.set('nombre_alu', nombre_alu);
     }
     return this.http.get<MensajeResponse>(`${this.baseURL}/listarEncargos`, { params });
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
}
