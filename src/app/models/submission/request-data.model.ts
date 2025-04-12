import {ClaimedFieldModel} from './claimed-field.model';
import {ClaimedFertilizerModel} from './claimed-fertilizer.model';

export class RequestDataModel {
  constructor(public claimedFields: ClaimedFieldModel[] | [], public claimedFertilizers: ClaimedFertilizerModel[] | [], public fieldArea: number) {}
}
