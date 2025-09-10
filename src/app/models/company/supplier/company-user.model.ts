import {UserModel} from '../../user/user.model';
import {Contact} from '../../contact.model';


export class CompanyUserModel extends UserModel {
  public  companyId: number | null;
  public  profileCode: string | null;


  constructor(userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, companyId: number | null = null, profileCode: string | null = null, createdBy: string | null = null, updatedBy: string | null = null, dateOfBirth: Date | null = null, placeOfBirth: string | null = null) {
   super(userId, firstName, lastName, dateOfBirth, placeOfBirth, cni, contact, null, createdBy, updatedBy)
    this.companyId = companyId;
    this.profileCode = profileCode;
  }
}





