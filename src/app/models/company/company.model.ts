import {Contact} from '../contact.model';
import {Address} from '../address.model';

export class CompanyModel {
  public companyId: number | null;
  public companyName: string | null;
  public registrationNumber: string |  null;
  public contact: Contact | null;
  public address: Address | null;


  constructor(companyId: number | null, companyName: string | null, registrationNumber: string | null, contact: Contact | null, address: Address | null) {
    this.companyId = companyId;
    this.companyName = companyName;
    this.registrationNumber = registrationNumber;
    this.contact = contact;
    this.address = address;
  }
}
