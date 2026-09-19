import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IUsuario } from '../model/iUsuario';
import { MensajeResponse } from '../model/MensajeResponse';
import {environment} from './../../environments/environment'



@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private baseUrl = `${environment.API_URL}/api/usuario`;

  constructor(private http: HttpClient) { }

  getUsuarios() {
    return this.http.get<MensajeResponse>(`${this.baseUrl}/listarUsuarios`);
  }

  getUsuario(id: number) {
    return this.http.get<IUsuario>(`${this.baseUrl}/editarUsuario/${id}`);
  }

  registrarUsuario(usuario: IUsuario) {
    return this.http.post<MensajeResponse>(`${this.baseUrl}/save`, usuario);
  }

  actualizarUsuario(usuario: IUsuario) {
    return this.http.put<MensajeResponse>(`${this.baseUrl}/updateUsuario`, usuario);
  }

  eliminarUsuario(id: number) {
    return this.http.delete<MensajeResponse>(`${this.baseUrl}/eliminarUsuario/${id}`);
  }
}
