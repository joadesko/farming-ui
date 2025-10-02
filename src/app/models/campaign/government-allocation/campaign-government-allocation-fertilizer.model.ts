import {GovernmentAllocationFertilizer} from './government-allocation-fertilizer.model';

export class CampaignGovernmentAllocationFertilizerModel {
 constructor(public campaignId: number| null = null, public allocationData: GovernmentAllocationFertilizer[]|null = null) {
 }
}
