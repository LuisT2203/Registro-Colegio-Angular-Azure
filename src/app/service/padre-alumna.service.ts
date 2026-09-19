import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeResponse } from '../model/MensajeResponse';
import { environment } from './../../environments/environment';
import { iPadreAlumna } from '../model/iPadreAlumna';

@Injectable({
  providedIn: 'root'
})
export class PadreAlumnaService {
  private baseURL = `${environment.API_URL}/ControladorPadreAlumna`;

  constructor(private http: HttpClient) { }

  listarPorPadre(idPadre: number) {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarPorPadre/${idPadre}`);
  }

  listarPorAlumna(idAlumna: number) {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarPorAlumna/${idAlumna}`);
  }

  asignarAlumna(pa: iPadreAlumna) {
    return this.http.post<MensajeResponse>(`${this.baseURL}/asignarAlumna`, pa);
  }

  removerAlumna(idPadre: number, idAlumna: number) {
    return this.http.delete<MensajeResponse>(`${this.baseURL}/removerAlumna/${idPadre}/${idAlumna}`);
  }

  listarTodas() {
    return this.http.get<MensajeResponse>(`${this.baseURL}/listarTodas`);
  }
}
