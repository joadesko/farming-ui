export class Address  {
  constructor(public countryCode: string | null = null,
              public country: string | null= null,
              public regionCode: number | null = null,
              public region: string | null = null,
              public departmentCode: number | null = null,
              public department: string | null = null,
              public cityCode: number | null = null,
              public city: string | null = null,
              public streetDistrict: string | null = null,) {
  }
}
