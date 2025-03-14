import {RegionModel} from './region.model';

export type CountryModel = {
  code: string | null;
  name: string | null;
  regions: RegionModel[] | null;
}


