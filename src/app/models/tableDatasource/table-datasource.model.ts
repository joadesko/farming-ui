import {DataSource} from '@angular/cdk/collections';
import {BehaviorSubject, catchError, Observable, Subscription, tap} from 'rxjs';
import {PageResponse} from './page-response.model';
import {ErrorHandlerService} from '../../shared/services/errorHandler/errorHandler.service';
import {LoadingService} from '../../shared/services/loading/loading.service';
import {LoadingStatusEnum} from '../../shared/enum/loadingStatus.enum';

export class TableDatasourceModel<T> extends DataSource<T> {
  private subscription: Subscription[] = [];
  totalElements = 0;
  private subject = new BehaviorSubject<T[]>([]);

  constructor(
    private service: any,
    private errorHandler: ErrorHandlerService,
    private loadingService: LoadingService,
    private backendCall: ((args: any[] | void) => Observable<T[]>) | null,
    private pagedBackendCall: ((args: any[] | void) => Observable<PageResponse<T>>) | null,
  ) {
    super();
  }

  connect = (): Observable<T[]> => this.subject.asObservable();

  disconnect = (): void => {
    this.clear();
    this.subject.complete();
  };
  load = (args: any[] | void): void => {
    this.clear();
    if (this.pagedBackendCall) {
      this.loadPaged(args);
    } else if (this.backendCall) {
      this.loadNonPaged(args);
    } else {
      throw new Error('No backend call provided');
    }
  };
  private clear = (): void => {
    this.totalElements = 0;
    this.subject.next([]);
    this.subscription.forEach((sub) => sub.unsubscribe());
    this.subscription = [];
  };

  private loadPaged(args: any[] | void): void {
    if (this.pagedBackendCall) {
      this.loadingService.initLoadingCount();
      this.subscription.push(
        this.pagedBackendCall
          .call(this.service, args)
          .pipe(
            tap((response: PageResponse<T>) => {
              this.totalElements = response.totalElements;
              this.subject.next(response.results);
              this.loadingService.decrementLoadingCount();
            }),
            catchError((error) => {
              this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
              return this.errorHandler.handle(error)
            })
          )
          .subscribe(),
      )
    }
  }

  private loadNonPaged(args: any[] | void): void {
    if (this.backendCall) {
      this.loadingService.initLoadingCount();
      this.subscription.push(
        this.backendCall
          .call(this.service, args)
          .pipe(
            tap((response: T[]) => {
              this.totalElements = response.length;
              this.subject.next(response);
              this.loadingService.decrementLoadingCount();
            }),
            catchError((error) => {
              this.loadingService.decrementLoadingCount(LoadingStatusEnum.FAILED);
              return this.errorHandler.handle(error);
            }),
          )
          .subscribe(),
      )
    }
  }
}
