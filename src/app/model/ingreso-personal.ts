import { Persona } from "./persona";
import { Alumna } from "./alumna";

export class IngresoPersonal {
  id_ingreso: number = 0
  fecha: string = ''
  hora_ingreso: string = '00:00:00'
  hora_salida: string = '00:00:00'
  motivo: string = ''
  numero_registro: number = 0
  persona: Persona = new Persona()
  alumna?: Alumna
}
