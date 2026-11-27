import { AbstractControl, ValidationErrors } from '@angular/forms';

/**
 * FormGroup validator ensuring expectedArrival is not earlier than bookingDate.
 */
export function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const booking = group.get('bookingDate')?.value;
  const arrival = group.get('expectedArrival')?.value;
  if (booking && arrival && arrival < booking) {
    return { dateRange: true };
  }
  return null;
}
