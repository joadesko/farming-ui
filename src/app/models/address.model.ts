export class Address  {
  constructor(public regionCode: number | null = null,
              public region: string | null = null,
              public departmentCode: number | null = null,
              public department: string | null = null,
              public municipalityCode: number | null = null,
              public municipality: string | null = null,
              public districtCode: number | null = null,
              public district: string | null = null,
              public otherAddress: string | null = null) {
  }
}
