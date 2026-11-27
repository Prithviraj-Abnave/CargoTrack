import { Component, input, output } from '@angular/core';
import { Shipment, ShipmentStatus, SHIPMENT_STATUSES } from '../../models/shipment.model';
import { StatusBadgeComponent } from '../status-badge/status-badge';

@Component({
  selector: 'app-shipment-detail-modal',
  standalone: true,
  imports: [StatusBadgeComponent],
  templateUrl: './shipment-detail-modal.html',
  styleUrl: './shipment-detail-modal.css'
})
export class ShipmentDetailModalComponent {
  readonly shipment = input<Shipment | null>(null);
  readonly showEditButton = input<boolean>(false);

  readonly close = output<void>();
  readonly statusChange = output<{ containerId: string; status: ShipmentStatus }>();
  readonly edit = output<Shipment>();

  protected readonly statuses = SHIPMENT_STATUSES;

  protected isStepReached(step: 'Booked' | 'In Transit' | 'Delivered'): boolean {
    const current = this.shipment()?.status;
    if (!current) return false;
    if (step === 'Booked') return true;
    if (step === 'In Transit') return current === 'In Transit' || current === 'Delivered' || current === 'Delayed';
    if (step === 'Delivered') return current === 'Delivered';
    return false;
  }

  protected onSelectStatus(status: ShipmentStatus): void {
    const current = this.shipment();
    if (current && current.status !== status) {
      this.statusChange.emit({ containerId: current.containerId, status });
    }
  }
}
