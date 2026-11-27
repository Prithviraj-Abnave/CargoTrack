import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { SHIPMENT_STATUSES } from '../../models/shipment.model';
import { dateRangeValidator } from '../../validators/shipment.validators';

@Component({
  selector: 'app-add-shipment',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './add-shipment.html',
  styleUrl: './add-shipment.css'
})
export class AddShipmentComponent {
  private readonly fb = inject(FormBuilder);
  private readonly shipmentService = inject(ShipmentService);
  private readonly router = inject(Router);

  readonly statuses = SHIPMENT_STATUSES;
  readonly successMessage = signal<string | null>(null);
  readonly isSubmitting = signal(false);

  readonly shipmentForm: FormGroup = this.fb.group({
    containerId: ['', [Validators.required, Validators.pattern(/^[A-Z]{4}\d{7}$/), this.uniqueContainerIdValidator.bind(this)]],
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    origin: ['', [Validators.required]],
    destination: ['', [Validators.required]],
    bookingDate: ['', [Validators.required]],
    expectedArrival: ['', [Validators.required]],
    status: ['', [Validators.required]]
  }, { validators: dateRangeValidator });

  /** Custom validator: Container ID must be unique */
  uniqueContainerIdValidator(control: AbstractControl): ValidationErrors | null {
    if (control.value && this.shipmentService.isContainerIdTaken(control.value)) {
      return { duplicate: true };
    }
    return null;
  }

  /** Helper to check if a field has errors and has been touched */
  hasError(field: string, error: string): boolean {
    const control = this.shipmentForm.get(field);
    return !!(control?.hasError(error) && (control.dirty || control.touched));
  }

  onSubmit(): void {
    if (this.shipmentForm.invalid || this.isSubmitting()) {
      this.shipmentForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    this.shipmentService.addShipment(this.shipmentForm.value);
    this.successMessage.set(`Shipment ${this.shipmentForm.value.containerId} added successfully!`);

    setTimeout(() => {
      this.router.navigate(['/shipments']);
    }, 1500);
  }
}
