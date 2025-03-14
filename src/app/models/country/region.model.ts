import {DepartmentModel} from './department.model';

export type RegionModel = {
  regionId: number | null;
  name: string | null;
  departments: DepartmentModel[] | null;
}
