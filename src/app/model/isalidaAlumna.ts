import { iAlumna } from "./iAlumna";

export interface IPadreRelacionado {
  id_padre: number,
  nombre: string,
  apellido: string,
  dni: string,
  parentesco: string
}

export interface ISalidaAlumnas {
  id_salida: number,
  motivo: string,
  personaquerecoje: string,
  dni: string,
  telefono: string,
  fecha: Date,
  hora_salida: string,
  hora_retorno: string,
  numeroRegistro: number,
  alumna: iAlumna,
  id_padre?: number,
  id_alumna?: number,
  parentesco?: string
}
