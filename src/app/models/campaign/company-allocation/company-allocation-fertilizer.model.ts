import {FertilizerType} from '../../fertilizer-type/fertilizer-type.model';

export class CompanyAllocationFertilizerModel {
  constructor(public fertilizerType: FertilizerType | null, public grantedQuantity: number | null, public sellingUnitPrice: number | null) {}
}
