import {MunicipalityModel} from './municipality.model';

export type DepartmentModel = {
  departmentId: number | null;
  name: string | null;
  municipalities: MunicipalityModel[] | null;
}
