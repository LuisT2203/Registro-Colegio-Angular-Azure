import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeResponse } from '../model/MensajeResponse';
import { environment } from './../../environments/environment';
import { iTrabajador } from '../model/iTrabajador';
import { iAlumna } from '../model/iAlumna';
import { iPadreApoderado } from '../model/iPadreApoderado';
import { iPersona } from '../model/iPersona';

@Injectable({
  providedIn: 'root'
})
export class PersonaService {
  private baseURL = `${environment.API_URL}/ControladorPersona`;

  constructor(private http: HttpClient) { }

  listarTrabajadores(cargo?: string, nombre?: string, page?: number, size?: number) {
    let params = new HttpParams();
    if (cargo) params = params.set('cargo', cargo);
    if (nombre) params = params.set('nombre', nombre);
    if (page !== undefined) params = params.set('page', page.toString());
    if (size !== undefined) params = params.set('size', size.toString());
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarTrabajadores`, { params });
  }

  listarAlumnas(grado?: string, nivel?: string, seccion?: string, page?: number, size?: number) {
    let params = new HttpParams();
    if (grado) params = params.set('grado', grado);
    if (nivel) params = params.set('nivel', nivel);
    if (seccion) params = params.set('seccion', seccion);
    if (page !== undefined) params = params.set('page', page.toString());
    if (size !== undefined) params = params.set('size', size.toString());
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarAlumnas`, { params });
  }

  listarPadres(nombre?: string, page?: number, size?: number) {
    let params = new HttpParams();
    if (nombre) params = params.set('nombre', nombre);
    if (page !== undefined) params = params.set('page', page.toString());
    if (size !== undefined) params = params.set('size', size.toString());
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarPadres`, { params });
  }

  listarExternos() {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarExternos`);
  }

  listarTodosTrabajadores() {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarTodosTrabajadores`);
  }

  listarTodosPadres() {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarTodosPadres`);
  }

  getPersona(id_persona: number) {
    return this.http.get<iPersona>(`${this.baseURL}/editarPersona/${id_persona}`);
  }

  insertarPersona(persona: iPersona) {
    return this.http.post<MensajeResponse>(`${this.baseURL}/savePersona`, persona);
  }

  actualizarPersona(persona: iPersona) {
    return this.http.put<MensajeResponse>(`${this.baseURL}/updatePersona`, persona);
  }

  eliminarPersona(id_persona: number) {
    return this.http.delete<MensajeResponse>(`${this.baseURL}/eliminarPersona/${id_persona}`);
  }

  buscarPorDni(dni: string) {
    return this.http.get<iPersona>(`${this.baseURL}/buscarPorDni/${dni}`);
  }
}
