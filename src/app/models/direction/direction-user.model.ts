import {Contact} from '../contact.model';
import {UserModel} from '../user/user.model';
import {UserProfileEnum} from '../enums/user-profile.enum';
import {FeatureEnum} from '../enums/feature.enum';

export class DirectionUserModel extends UserModel {
  public profileCode: UserProfileEnum | null;
  public roles: FeatureEnum[] | null;
  public directionId: number | null;


  constructor(userId: string | null = null, firstName: string | null = null, lastName: string | null = null, cni: string | null = null, contact: Contact | null = null, profileCode: UserProfileEnum | null = null, roles: FeatureEnum[] | null = null, createdBy: string | null = null, updatedBy: string | null = null, directionId: number  | null = null, dateOfBirth: Date | null = null, placeOfBirth: string | null = null) {
   super(userId, firstName, lastName,cni, contact, createdBy, updatedBy)
    this.profileCode = profileCode;
    this.roles = roles;
    this.directionId = directionId;
  }
}

export class DirectionUserCriteriaModel {
  constructor(
    public profileCode: string | null = null,
    public directionId: number | null = null,
  ) {
  }
}


