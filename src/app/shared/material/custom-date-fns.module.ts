import {NgModule} from '@angular/core';
import {MatDatepickerModule} from '@angular/material/datepicker';
import {MatDateFnsModule} from '@angular/material-date-fns-adapter';
import {MAT_DATE_FORMATS, MAT_DATE_LOCALE} from '@angular/material/core';
import {CdkColumnDef} from '@angular/cdk/table';
import {frCA} from 'date-fns/locale';

export const MY_DATE_FORMATS = {
  parse: {
    dateInput: 'yyyy-MM-dd'
  },
  display: {
    dateInput: 'yyyy-MM-dd',
    monthYearLabel: 'yyyy',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'yyyy',
  }
};

  @NgModule({
    imports: [MatDatepickerModule, MatDateFnsModule],
    providers: [{provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS}, {provide: MAT_DATE_LOCALE, useValue: frCA}, CdkColumnDef],
    exports: [MatDatepickerModule, MatDateFnsModule]
  })
  export class CustomDateFnsModule {}
