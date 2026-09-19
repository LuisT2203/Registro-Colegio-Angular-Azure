import { iPadreApoderado } from "./iPadreApoderado";
import { iAlumna } from "./iAlumna";

export interface iPadreAlumna {
  id_padre: number,
  id_alumna: number,
  parentesco: string,
  es_tutor_principal: boolean,
  padre?: iPadreApoderado,
  alumna?: iAlumna
}
