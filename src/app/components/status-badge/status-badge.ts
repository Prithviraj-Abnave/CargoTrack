import { Component, input, output } from '@angular/core';
import { ShipmentStatus, SHIPMENT_STATUSES } from '../../models/shipment.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    @if (editable()) {
      <select
        [class]="'badge badge--select badge--' + statusClass()"
        [value]="status()"
        (change)="onStatusSelect($event)"
        [attr.aria-label]="'Update status (currently ' + status() + ')'"
        title="Click to change status"
      >
        @for (s of statuses; track s) {
          <option [value]="s" [selected]="s === status()">{{ s }}</option>
        }
      </select>
    } @else {
      <span [class]="'badge badge--' + statusClass()">{{ status() }}</span>
    }
  `,
  styleUrl: './status-badge.css'
})
export class StatusBadgeComponent {
  readonly status = input.required<ShipmentStatus>();
  readonly editable = input<boolean>(false);
  readonly statusChange = output<ShipmentStatus>();

  protected readonly statuses = SHIPMENT_STATUSES;

  protected statusClass(): string {
    switch (this.status()) {
      case 'Booked':     return 'booked';
      case 'In Transit': return 'in-transit';
      case 'Delivered':  return 'delivered';
      case 'Delayed':    return 'delayed';
      default:           return '';
    }
  }

  protected onStatusSelect(event: Event): void {
    const select = event.target as HTMLSelectElement;
    const nextStatus = select.value as ShipmentStatus;
    if (nextStatus !== this.status()) {
      this.statusChange.emit(nextStatus);
    }
  }
}
