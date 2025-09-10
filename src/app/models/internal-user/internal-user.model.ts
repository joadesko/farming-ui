import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {UserModel} from '../user/user.model';
import {InternalProfileEnum} from '../enums/internal-profile.enum';
import {FeatureEnum} from '../enums/feature.enum';

export class InternalUserModel extends UserModel {
  public profileCode: InternalProfileEnum | null;
  public roles: FeatureEnum[] | null


  constructor(userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, profileCode: InternalProfileEnum | null = null, roles: FeatureEnum[] | null = null, createdBy: string | null = null, updatedBy: string | null = null, dateOfBirth: Date | null = null, placeOfBirth: string | null = null, address: Address | null = null) {
   super(userId, firstName, lastName, dateOfBirth, placeOfBirth, cni, contact, address, createdBy, updatedBy)
    this.profileCode = profileCode;
    this.roles = roles;
  }
}

export class InternalUserCriteriaModel {
  constructor(
    public profileCode: string | null = null
  ) {
  }
}


