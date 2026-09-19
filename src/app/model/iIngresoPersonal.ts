import { iPersona } from "./iPersona";
import { iAlumna } from "./iAlumna";

export interface iIngresoPersonal {
  id_ingreso: number,
  fecha: string,
  hora_ingreso: string,
  hora_salida: string,
  motivo: string,
  numero_registro: number,
  persona: iPersona,
  alumna?: iAlumna
}
