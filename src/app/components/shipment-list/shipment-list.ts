import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';
import { Shipment, ShipmentStatus, SHIPMENT_STATUSES } from '../../models/shipment.model';
import { StatusBadgeComponent } from '../status-badge/status-badge';
import { ShipmentDetailModalComponent } from '../shipment-detail-modal/shipment-detail-modal';
import { dateRangeValidator } from '../../validators/shipment.validators';

type SortField = keyof Shipment;
type SortDirection = 'asc' | 'desc';

@Component({
  selector: 'app-shipment-list',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, StatusBadgeComponent, ShipmentDetailModalComponent],
  templateUrl: './shipment-list.html',
  styleUrl: './shipment-list.css'
})
export class ShipmentListComponent implements OnInit {
  private readonly shipmentService = inject(ShipmentService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder);

  readonly statuses = SHIPMENT_STATUSES;
  readonly searchQuery = signal('');
  readonly statusFilter = signal<ShipmentStatus | ''>('');
  readonly sortField = signal<SortField>('bookingDate');
  readonly sortDirection = signal<SortDirection>('desc');

  readonly selectedContainerId = signal<string | null>(null);
  readonly editTarget = signal<Shipment | null>(null);
  readonly deleteTarget = signal<string | null>(null);
  readonly feedbackMessage = signal<string | null>(null);

  readonly editForm: FormGroup = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(2)]],
    origin: ['', [Validators.required]],
    destination: ['', [Validators.required]],
    bookingDate: ['', [Validators.required]],
    expectedArrival: ['', [Validators.required]],
    status: ['', [Validators.required]]
  }, { validators: dateRangeValidator });

  /** Live shipment object for the open detail modal */
  readonly selectedShipment = computed(() => {
    const id = this.selectedContainerId();
    if (!id) return null;
    return this.shipmentService.shipments().find(s => s.containerId === id) ?? null;
  });

  /** Filtered and sorted shipments */
  readonly filteredShipments = computed(() => {
    let result = [...this.shipmentService.shipments()];
    const query = this.searchQuery().toLowerCase().trim();
    const status = this.statusFilter();
    const field = this.sortField();
    const direction = this.sortDirection();

    if (query) {
      result = result.filter(
        s =>
          s.containerId.toLowerCase().includes(query) ||
          s.customerName.toLowerCase().includes(query)
      );
    }

    if (status) {
      result = result.filter(s => s.status === status);
    }

    result.sort((a, b) => {
      const cmp = a[field].localeCompare(b[field]);
      return direction === 'asc' ? cmp : -cmp;
    });

    return result;
  });

  readonly hasActiveFilters = computed(() =>
    this.searchQuery().trim() !== '' || this.statusFilter() !== ''
  );

  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      const statusParam = params.get('status') as ShipmentStatus | null;
      if (statusParam && SHIPMENT_STATUSES.includes(statusParam)) {
        this.statusFilter.set(statusParam);
      } else {
        this.statusFilter.set('');
      }
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  onStatusChange(value: string): void {
    this.statusFilter.set(value as ShipmentStatus | '');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: value ? { status: value } : {},
      replaceUrl: true
    });
  }

  clearFilters(): void {
    this.searchQuery.set('');
    this.statusFilter.set('');
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {},
      replaceUrl: true
    });
  }

  toggleSort(field: SortField): void {
    if (this.sortField() === field) {
      this.sortDirection.set(this.sortDirection() === 'asc' ? 'desc' : 'asc');
    } else {
      this.sortField.set(field);
      this.sortDirection.set('asc');
    }
  }

  sortIndicator(field: SortField): string {
    if (this.sortField() !== field) return '';
    return this.sortDirection() === 'asc' ? ' ▲' : ' ▼';
  }

  onInlineStatusChange(containerId: string, status: ShipmentStatus): void {
    this.shipmentService.updateStatus(containerId, status);
    this.showFeedback(`Shipment ${containerId} status updated to ${status}.`);
  }

  openDetails(containerId: string): void {
    this.selectedContainerId.set(containerId);
  }

  closeDetails(): void {
    this.selectedContainerId.set(null);
  }

  openEdit(shipment: Shipment): void {
    this.selectedContainerId.set(null);
    this.editTarget.set(shipment);
    this.editForm.reset({
      customerName: shipment.customerName,
      origin: shipment.origin,
      destination: shipment.destination,
      bookingDate: shipment.bookingDate,
      expectedArrival: shipment.expectedArrival,
      status: shipment.status
    });
  }

  cancelEdit(): void {
    this.editTarget.set(null);
  }

  hasEditError(field: string, error: string): boolean {
    const control = this.editForm.get(field);
    return !!(control?.hasError(error) && (control.dirty || control.touched));
  }

  saveEdit(): void {
    if (this.editForm.invalid) {
      this.editForm.markAllAsTouched();
      return;
    }

    const target = this.editTarget();
    if (!target) return;

    const updated: Shipment = {
      containerId: target.containerId,
      ...this.editForm.value
    };

    this.shipmentService.updateShipment(updated);
    this.editTarget.set(null);
    this.showFeedback(`Shipment ${updated.containerId} updated successfully.`);
  }

  confirmDelete(containerId: string): void {
    this.deleteTarget.set(containerId);
  }

  cancelDelete(): void {
    this.deleteTarget.set(null);
  }

  executeDelete(): void {
    const id = this.deleteTarget();
    if (id) {
      this.shipmentService.deleteShipment(id);
      this.deleteTarget.set(null);
      this.showFeedback(`Shipment ${id} has been deleted successfully.`);
    }
  }

  private showFeedback(message: string): void {
    this.feedbackMessage.set(message);
    setTimeout(() => this.feedbackMessage.set(null), 3500);
  }
}
