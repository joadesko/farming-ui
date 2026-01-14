import {Contact} from '../contact.model';
import {Address} from '../address.model';
import {Transform} from 'class-transformer';
import {formatToLocalDateFn, parseISODateFn} from '../../shared/converter/dateConvert';

export class UserModel {
  public userId: string | null;
  public firstName: string | null;
  public lastName: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToLocalDateFn, {toPlainOnly: true})
  public dateOfBirth: Date | null;
  public placeOfBirth: string | null;
  public cni: string | null;
  public contact: Contact | null;
  public address: Address | null;
  public createdBy: string | null;
  public updatedBy: string | null;
  public accountLocked: boolean | null;


  constructor(userId: string | null, firstName: string | null, lastName: string | null, cni: string | null, contact: Contact | null, createdBy: string | null = null, updatedBy: string | null = null, dateOfBirth: Date | null = null, placeOfBirth: string | null = null, address: Address | null = null, accountLocked: boolean | null = null) {
    this.userId = userId;
    this.firstName = firstName;
    this.lastName = lastName;
    this.dateOfBirth = dateOfBirth;
    this.placeOfBirth = placeOfBirth;
    this.cni = cni;
    this.contact = contact;
    this.createdBy = createdBy;
    this.updatedBy = updatedBy;
    this.address = address;
    this.accountLocked = accountLocked;
  }
}





