import 'reflect-metadata';
import {Component, inject, OnDestroy, OnInit} from '@angular/core';
import {RouterOutlet} from '@angular/router';
import {HeaderComponent} from './header/header.component';
import {Subscription} from 'rxjs';
import {APP_LOCALE_FR, AppConfigService} from './shared/services/app-config/app-config.service';
import {TranslateService, TranslationChangeEvent} from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, HeaderComponent],
  templateUrl: './app.component.html',
  standalone: true,
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  private appConfigService = inject(AppConfigService);
  private translateService = inject(TranslateService);

  ngOnInit(): void {
    this.subscriptions.push(
      this.translateService.onLangChange.subscribe((event: TranslationChangeEvent) => document.documentElement.setAttribute('lang', event.lang)));
    this.appConfigService.setCurrentLanguage(APP_LOCALE_FR);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(subscription => subscription.unsubscribe());
  }


}
