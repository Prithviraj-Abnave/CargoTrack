import { Component, inject, signal, computed } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { ShipmentStatus } from '../../models/shipment.model';
import { StatusBadgeComponent } from '../status-badge/status-badge';
import { ShipmentDetailModalComponent } from '../shipment-detail-modal/shipment-detail-modal';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent, ShipmentDetailModalComponent],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class DashboardComponent {
  private readonly shipmentService = inject(ShipmentService);

  readonly totalCount = this.shipmentService.totalCount;
  readonly inTransitCount = this.shipmentService.inTransitCount;
  readonly deliveredCount = this.shipmentService.deliveredCount;
  readonly delayedCount = this.shipmentService.delayedCount;
  readonly bookedCount = this.shipmentService.bookedCount;
  readonly recentShipments = this.shipmentService.recentShipments;

  readonly selectedContainerId = signal<string | null>(null);
  readonly statusMessage = signal<string | null>(null);

  /** Live shipment object for the open detail modal */
  readonly selectedShipment = computed(() => {
    const id = this.selectedContainerId();
    if (!id) return null;
    return this.shipmentService.shipments().find(s => s.containerId === id) ?? null;
  });

  percentOf(count: number): number {
    const total = this.totalCount();
    return total > 0 ? Math.round((count / total) * 100) : 0;
  }

  onStatusChange(containerId: string, status: ShipmentStatus): void {
    this.shipmentService.updateStatus(containerId, status);
    this.statusMessage.set(`Updated ${containerId} status to ${status}.`);
    setTimeout(() => this.statusMessage.set(null), 3000);
  }

  openDetails(containerId: string): void {
    this.selectedContainerId.set(containerId);
  }

  closeDetails(): void {
    this.selectedContainerId.set(null);
  }
}
