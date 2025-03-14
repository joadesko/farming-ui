import {AbstractControl, ValidationErrors, ValidatorFn} from '@angular/forms';
import {getDaysBetweenDates, validPeriodDates} from './datePickerValidator';

export function dateRangeValidator(startDateControlName = 'startDate', endDateControlName = 'endDate',
                                   maxDaysBetween: number | null = null, validatePeriod = false): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const startDate = control.get(startDateControlName)?.value;
    const endDate = control.get(endDateControlName)?.value;

    if (validatePeriod && startDate && !validPeriodDates(startDate, endDate)) {
      return {invalidPeriod: true};
    } else if (maxDaysBetween !== null  && startDate && maxDaysBetween < getDaysBetweenDates(startDate, endDate ? endDate : new Date())) {
      return {invalidGap: true};
    }
    return null;
  }
}
