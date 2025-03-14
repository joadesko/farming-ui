import {compareAsc, differenceInDays, isValid, startOfDay} from 'date-fns';

export function validPeriodDates(startDate: Date | null, endDate: Date | null) : boolean {
  if(!isValid(startDate) || !isValid(endDate)) {
    return true;
  }
  return compareAsc(startDate as Date, endDate as Date) <= 0;
}

export function getDaysBetweenDates(startDate: Date, endDate: Date) : number {
  return differenceInDays(startOfDay(endDate), startOfDay(startDate));
}
