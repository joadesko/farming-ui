import {ApplicationConfig} from '@angular/core';
import {provideRouter} from '@angular/router';

import {routes} from './app.routes';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {HttpBackend, provideHttpClient, withInterceptors, withInterceptorsFromDi} from '@angular/common/http';
import {authenticationInterceptor} from './shared/interceptors/authentication.interceptor';
import {MultiTranslateHttpLoader} from 'ngx-translate-multi-http-loader';
import {provideTranslateService, TranslateLoader} from '@ngx-translate/core';
import {MatPaginatorIntl} from '@angular/material/paginator';
import {PaginatorI18nService} from './shared/services/paginator-i18n/paginator-i18n.service';


const translateHttpLoaderFactory = (_httpBackend: HttpBackend) =>
  new MultiTranslateHttpLoader(_httpBackend, [
    './assets/i18n/app_',
    './assets/i18n/common/common_',
  ]);


export const appConfig: ApplicationConfig = {
  providers: [
    provideTranslateService({
      loader: {
        provide: TranslateLoader,
        useFactory: translateHttpLoaderFactory,
        deps: [HttpBackend]
      }
    }),
    provideRouter(routes),
    provideAnimationsAsync(),
    provideHttpClient(
      withInterceptorsFromDi(),
      withInterceptors([
        authenticationInterceptor
      ])
    ),
    {provide: MatPaginatorIntl, useClass: PaginatorI18nService}
  ]
};
