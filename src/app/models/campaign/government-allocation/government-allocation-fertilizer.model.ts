import {FertilizerType} from '../../fertilizer-type/fertilizer-type.model';

export class GovernmentAllocationFertilizer {
  constructor(public fertilizerType: FertilizerType | null, supplierPrice: number | null, subsidizedPrice: number | null, subsidyRate: number | null, sellingUnitPrice: number | null) {}
}
