import {format, formatISO, isValid, parseISO} from 'date-fns';
import {UTCDate} from '@date-fns/utc';

export const parseISODateFn = ({value} : any): Date | null => {
  if (!value) {
    return null;
  }
  return parseISO(value)
};

export const formatToUTCDateFn = ({value}: any) : string | null => {
  console.log("date ->"+value)
  if (!value) {
    return null;
  }
  return isValid(value) ? new UTCDate(value).toISOString() : value;
}

export const formatToLocalDateFn = ({value} : any): string => {
  return isValid(value) ? format(value, 'yyyy-MM-dd') : value;
}

export const formatToStartOfDayFn = ({value} : any) : string => {
  console.log("date ->"+value)
  return isValid(value) ? formatISO(Date.UTC(value.getFullYear(), value.getMonth(), value.getDay(), 0, 0, 0, 0)) : value;
}
 export const formatToEndOfDayFn = ({value}: any): string => {
   return isValid(value) ? formatISO(Date.UTC(value.getFullYear(), value.getMonth(), value.getDay(), 23, 59, 59, 999)) : value; }
