export class CompanyPaymentMethod {
  constructor(public id: number | null = null,
              public companyId: number | null = null,
              public paymentMethodId: number | null = null,
              public paymentMethod: string | null = null,
              public references: string[] | null = null,
              ){}
}

