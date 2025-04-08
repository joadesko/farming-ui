import {inject, Injectable} from '@angular/core';
import {TranslateService} from '@ngx-translate/core';
import {Title} from '@angular/platform-browser';

export const APP_LOCALE_FR = 'fr';

@Injectable({
  providedIn: 'root'
})
export class AppConfigService {
  private translate = inject(TranslateService);
  private titleService = inject(Title);
  private APP_LOCALE_DEFAULT = APP_LOCALE_FR;

  constructor() {
    this.translate.onLangChange.subscribe(lang => {
      this.translate.get('app.title').subscribe((res: string) => {
        this.titleService.setTitle(res);
      })
    });
    this.translate.setDefaultLang(this.APP_LOCALE_DEFAULT);
  }
  getCurrentLanguage() : string {
    return this.translate.currentLang;
  }
  setCurrentLanguage(lang: string) {
    this.translate.use(lang);
   }
}
