import {AbstractControl, FormArray, FormGroup, ValidationErrors} from '@angular/forms';

export function getFormValidationsErrors(form: FormGroup | FormArray) : {control: string, error: string, value: any }[] {
  const errors: {control: string, error: string, value: any }[] = [];
  Object.keys(form.controls).forEach((key: string)=> {
    const control : AbstractControl | null = form.get(key);
    if (control instanceof FormGroup) {
      errors.push(...getFormValidationsErrors(control as FormGroup));
    } else if (control instanceof FormArray) {
      errors.push(...getFormValidationsErrors(control as FormArray));
    }
    if (control) {
      errors.push(...getAbstractControlValidationErrors(control, key));
    }
  });
  return errors;
}
// @ts-ignore
function getAbstractControlValidationErrors (control: AbstractControl, key: string) : {control: string, error: string, value: any}[] {
  const errors: {control: string, error: string, value: any }[] = [];
  const controlErrors: ValidationErrors | null = controlIsTouched(control) ? control.errors : null;
  if (controlErrors) {
    Object.keys(controlErrors).forEach((keyError: string)=> {
      errors.push({
        control: key,
        error: keyError,
        value: controlErrors[keyError],
      });
    });
    return errors;
  }
}
function controlIsTouched(control: AbstractControl): boolean {
  return control.touched || control.dirty;
}

export function triggerValidation(control: AbstractControl) : void {
  if (control instanceof FormGroup) {
    const group: FormGroup = control as FormGroup;
    for (const field in group.controls) {
      const c: AbstractControl = group.controls[field];
      triggerValidation(c)
    }
  } else if (control instanceof FormArray) {
    const group: FormArray = control as FormArray;
    for (const field in group.controls) {
      const c: AbstractControl = group.controls[field];
      triggerValidation(c)
    }
  }
  control.updateValueAndValidity({onlySelf: false, emitEvent: false});
  control.markAsTouched();
}
