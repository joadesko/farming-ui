import {CityModel} from './city.model';

export type DepartmentModel = {
  departmentId: number | null;
  name: string | null;
  cities: CityModel[] | null;
}
