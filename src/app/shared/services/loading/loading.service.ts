import { Injectable } from '@angular/core';
import {BehaviorSubject} from 'rxjs';
import {LoadingStatusEnum} from '../../enum/loadingStatus.enum';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  loadingStatusSub: BehaviorSubject<LoadingStatusEnum> = new BehaviorSubject<LoadingStatusEnum>(LoadingStatusEnum.SUCCESS);
  private loadingCount = 0;
  private latestLoadingStatuses: LoadingStatusEnum[] = [];

  initLoadingCount(count = 1): void {
    if (count <= 0) {
      throw new Error('The loading count must be greater than 0');
    }
    this.loadingCount = count;
    this.latestLoadingStatuses = [];
    this.sendStatusUpdateEvent();
  }

  incrementLoadingCount(): void {
    if (this.loadingCount === 0) {
      throw new Error('Service was not initialized with initLoadingCount');
    }
    this.loadingCount++;
    this.sendStatusUpdateEvent();
  }

  decrementLoadingCount(status: LoadingStatusEnum = LoadingStatusEnum.SUCCESS): void {
    this.loadingCount--;
    this.latestLoadingStatuses.push(status);
    this.sendStatusUpdateEvent();
  }

  private sendStatusUpdateEvent(): void {
    let nextStatus: LoadingStatusEnum;
    if (this.loadingCount > 0) {
      nextStatus = LoadingStatusEnum.LOADING;
    } else {
      nextStatus = this.latestLoadingStatuses.includes(LoadingStatusEnum.FAILED) ? LoadingStatusEnum.FAILED : LoadingStatusEnum.SUCCESS;
    }
    if (nextStatus !== this.loadingStatusSub.getValue()) {
      this.loadingStatusSub.next(nextStatus);
    }
  }

}
