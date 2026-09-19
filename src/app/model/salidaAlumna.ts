import { Alumna } from "./alumna";

export class SalidaAlumnas {
  id_salida: number = 0
  motivo: string = ""
  personaquerecoje: string = ""
  dni: string = ""
  telefono: string = ""
  fecha: Date = new Date()
  hora_salida: string = '00:00:00'
  hora_retorno: string = '00:00:00'
  numeroRegistro: number = 0
  alumna: Alumna = new Alumna()
  id_padre?: number = 0
  id_alumna?: number = 0
  parentesco?: string = ""
}
