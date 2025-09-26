import {Transform} from 'class-transformer';
import {
  formatToEndOfDayFn,
  formatToStartOfDayFn,
  parseISODateFn
} from '../../shared/converter/dateConvert';

export class CampaignModel {
  public campaignId: number | null;
  public name: string | null;
  public description: string | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToStartOfDayFn, {toPlainOnly: true})
  public startedOn: Date | null;
  @Transform(parseISODateFn, {toClassOnly: true})
  @Transform(formatToEndOfDayFn, {toPlainOnly: true})
  public endedOn: Date | null;
  public createdBy: string | null;
  public updatedBy: string | null;
  public published: boolean | null;


  constructor(campaignId: number | null, name: string | null, description: string | null, startedOn: Date | null, endedOn: Date | null, createdBy: string | null, updatedBy: string | null, published: boolean | null = null) {
    this.campaignId = campaignId;
    this.name = name;
    this.description = description;
    this.startedOn = startedOn;
    this.endedOn = endedOn;
    this.createdBy = createdBy;
    this.updatedBy = updatedBy;
    this.published = published;
  }
}
