import {Contact} from '../contact.model';
import {UserModel} from '../user/user.model';
import {UserProfileEnum} from '../enums/user-profile.enum';
import {FeatureEnum} from '../enums/feature.enum';

export class SddrUserModel extends UserModel {
  public profileCode: UserProfileEnum | null;
  public roles: FeatureEnum[] | null;
  public sddrId: number | null;


  constructor(userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, profileCode: UserProfileEnum | null = null, roles: FeatureEnum[] | null = null, createdBy: string | null = null, updatedBy: string | null = null,  sddrId: number  | null = null) {
   super(userId, firstName, lastName,cni, contact, createdBy, updatedBy)
    this.profileCode = profileCode;
    this.roles = roles;
    this.sddrId = sddrId;
  }
}

export class SddrUserCriteriaModel {
  constructor(
    public profileCode: string | null = null,
    public sddrId: number | null = null,
  ) {
  }
}


