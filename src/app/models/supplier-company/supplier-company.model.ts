import {CompanyModel} from '../company/company.model';
import {UserModel} from '../user/user.model';

export class SupplierCompanyModel {
  public company: CompanyModel | null;
  public companyAdmin: UserModel | null;


  constructor(company: CompanyModel | null, companyAdmin: UserModel | null) {
    this.company = company;
    this.companyAdmin = companyAdmin;
  }
}
