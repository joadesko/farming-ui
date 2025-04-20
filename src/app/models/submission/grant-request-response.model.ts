import {Transform} from 'class-transformer';
import {formatToStartOfDayFn, parseISODateFn} from '../../shared/converter/dateConvert';
import {ApprovalDataModel} from './approval-data.model';

export class GrantRequestResponseModel {
  public id: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToStartOfDayFn, {toPlainOnly: true})
  public date: Date | null;
  public processedBy: string | null;
  public approval: ApprovalDataModel | null;
  public reason: string | null;


  constructor(grantResponseId: string | null, approvalDate: Date | null, processedBy: string | null, approvalData: ApprovalDataModel | null, reason: string | null) {
    this.id = grantResponseId;
    this.date = approvalDate;
    this.processedBy = processedBy;
    this.approval = approvalData;
    this.reason = reason;
  }
}
