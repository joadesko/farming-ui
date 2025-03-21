import {ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot} from "@angular/router";
import {inject} from "@angular/core";
import {CampaignModel} from '../../../models/campaign/campaign.model';
import {CampaignService} from './campaign.service';

export const campaignResolver: ResolveFn<CampaignModel | null> =
  (route: ActivatedRouteSnapshot,
   state: RouterStateSnapshot) => {
  const campaignId = route.paramMap.get("campaignId");
  if (!campaignId) {
    return null;
  }
  const campaignService = inject(CampaignService);
  return campaignService.getCampaignById(campaignId);
  }
