import {Address} from '../../address.model';

export class ServicePointAddress extends Address {
  public lat: number | null;
  public lon: number | null;
  constructor( regionCode: number | null = null,
               region: string | null = null,
               departmentCode: number | null = null,
               department: string | null = null,
               municipalityCode: number | null = null,
               municipality: string | null = null,
               districtCode: number | null = null,
               district: string | null = null,
               otherAddress: string | null = null,
               lat: number | null = null,
               lon: number | null = null) {
    super(regionCode, region, departmentCode, department,municipalityCode, municipality, districtCode, district, otherAddress);
    this.lat = lat;
    this.lon = lon;
  }

}
export class CompanyServicePointModel {
constructor(public servicePointId: number | null = null, public companyId: number | null = null, public name: string | null = null, public address: ServicePointAddress | null = null) {}
}
