import {Transform} from 'class-transformer';
import {formatToStartOfDayFn, parseISODateFn} from '../../shared/converter/dateConvert';
import {RequestDataModel} from './request-data.model';

export class GrantRequestModel {
  public id: string | null;
  public campaignId: string | null;
  public userId: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToStartOfDayFn, {toPlainOnly: true})
  public date: Date | null;
  public requestData: RequestDataModel | null;


  constructor(grantRequestId: string | null = null, campaignId: string | null = null, userId: string | null = null, grantRequestDate: Date | null = null, requestData: RequestDataModel | null = null) {
    this.id = grantRequestId;
    this.campaignId = campaignId;
    this.userId = userId;
    this.date = grantRequestDate;
    this.requestData = requestData;
  }
}
