import { PadreApoderado } from "./padre-apoderado";
import { Alumna } from "./alumna";

export class PadreAlumna {
  id_padre: number = 0
  id_alumna: number = 0
  parentesco: string = ""
  es_tutor_principal: boolean = false
  padre?: PadreApoderado
  alumna?: Alumna
}
