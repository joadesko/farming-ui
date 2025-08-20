import {DistrictModelModel} from './district.model';

export type MunicipalityModel = {
  municipalityId: number | null;
  name: string | null;
  districts: DistrictModelModel[] | null;
}
