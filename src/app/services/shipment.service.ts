import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Shipment, ShipmentStatus } from '../models/shipment.model';

const API_URL = 'http://localhost:5000/api/shipments';
const STORAGE_KEY = 'cargotrack_shipments';

const SAMPLE_SHIPMENTS: Shipment[] = [
  {
    containerId: 'MSCU1234567',
    customerName: 'Global Traders',
    origin: 'Mumbai',
    destination: 'Singapore',
    bookingDate: '2026-11-20',
    expectedArrival: '2026-12-05',
    status: 'In Transit'
  },
  {
    containerId: 'HLCU7654321',
    customerName: 'Pacific Imports',
    origin: 'Shanghai',
    destination: 'Los Angeles',
    bookingDate: '2026-11-15',
    expectedArrival: '2026-12-10',
    status: 'In Transit'
  },
  {
    containerId: 'EISU9988776',
    customerName: 'Atlas Logistics',
    origin: 'Rotterdam',
    destination: 'New York',
    bookingDate: '2026-10-28',
    expectedArrival: '2026-11-18',
    status: 'Delivered'
  },
  {
    containerId: 'CMAU5566778',
    customerName: 'Oceanic Freight Co.',
    origin: 'Dubai',
    destination: 'Hamburg',
    bookingDate: '2026-11-10',
    expectedArrival: '2026-12-01',
    status: 'Delayed'
  },
  {
    containerId: 'TRHU3344556',
    customerName: 'Nordic Shipping',
    origin: 'Busan',
    destination: 'Felixstowe',
    bookingDate: '2026-11-25',
    expectedArrival: '2026-12-20',
    status: 'Booked'
  },
  {
    containerId: 'MSKU2233445',
    customerName: 'Sahara Exports',
    origin: 'Cape Town',
    destination: 'Barcelona',
    bookingDate: '2026-10-15',
    expectedArrival: '2026-11-10',
    status: 'Delivered'
  },
  {
    containerId: 'OOLU8877665',
    customerName: 'Summit Trading',
    origin: 'Tokyo',
    destination: 'Vancouver',
    bookingDate: '2026-11-18',
    expectedArrival: '2026-12-08',
    status: 'In Transit'
  },
  {
    containerId: 'YMLU4455667',
    customerName: 'Meridian Cargo',
    origin: 'Santos',
    destination: 'Antwerp',
    bookingDate: '2026-11-22',
    expectedArrival: '2026-12-15',
    status: 'Booked'
  }
];

@Injectable({ providedIn: 'root' })
export class ShipmentService {
  private readonly http = inject(HttpClient);

  /** Whether the .NET backend is reachable */
  readonly apiAvailable = signal(false);

  /** Central shipment state managed as a signal */
  private readonly shipmentsSignal = signal<Shipment[]>(this.loadFromStorage());

  /** Public read-only signal */
  readonly shipments = this.shipmentsSignal.asReadonly();

  /** Computed dashboard statistics */
  readonly totalCount = computed(() => this.shipmentsSignal().length);
  readonly inTransitCount = computed(() => this.countByStatus('In Transit'));
  readonly deliveredCount = computed(() => this.countByStatus('Delivered'));
  readonly delayedCount = computed(() => this.countByStatus('Delayed'));
  readonly bookedCount = computed(() => this.countByStatus('Booked'));

  /** Recent shipments for dashboard (last 5 by booking date) */
  readonly recentShipments = computed(() => {
    return [...this.shipmentsSignal()]
      .sort((a, b) => b.bookingDate.localeCompare(a.bookingDate))
      .slice(0, 5);
  });

  constructor() {
    // Try to connect to the .NET backend on startup
    this.syncFromApi();
  }

  /** Attempt to load shipments from the .NET API */
  syncFromApi(): void {
    this.http.get<Shipment[]>(API_URL).subscribe({
      next: (shipments) => {
        this.apiAvailable.set(true);
        this.shipmentsSignal.set(shipments);
        this.saveToStorage(shipments);
      },
      error: () => {
        this.apiAvailable.set(false);
        // Silently fall back to LocalStorage — already loaded in constructor
      }
    });
  }

  /** Add a new shipment */
  addShipment(shipment: Shipment): void {
    if (this.apiAvailable()) {
      this.http.post<Shipment>(API_URL, shipment).subscribe({
        next: () => this.refreshFromApi(),
        error: () => this.addLocally(shipment)
      });
    } else {
      this.addLocally(shipment);
    }
  }

  /** Quickly update a shipment's status */
  updateStatus(containerId: string, status: ShipmentStatus): void {
    this.updateStatusLocally(containerId, status);

    if (this.apiAvailable()) {
      this.http.patch<Shipment>(`${API_URL}/${containerId}/status`, { status }).subscribe({
        next: () => this.refreshFromApi(),
        error: (err) => {
          if (err?.status === 0) {
            this.apiAvailable.set(false);
          }
        }
      });
    }
  }

  /** Update full shipment details */
  updateShipment(updated: Shipment): void {
    this.updateShipmentLocally(updated);

    if (this.apiAvailable()) {
      const payload = {
        customerName: updated.customerName,
        origin: updated.origin,
        destination: updated.destination,
        bookingDate: updated.bookingDate,
        expectedArrival: updated.expectedArrival,
        status: updated.status
      };
      this.http.put<Shipment>(`${API_URL}/${updated.containerId}`, payload).subscribe({
        next: () => this.refreshFromApi(),
        error: (err) => {
          if (err?.status === 0) {
            this.apiAvailable.set(false);
          }
        }
      });
    }
  }

  /** Delete a shipment by container ID */
  deleteShipment(containerId: string): void {
    if (this.apiAvailable()) {
      this.http.delete(`${API_URL}/${containerId}`).subscribe({
        next: () => this.refreshFromApi(),
        error: () => this.deleteLocally(containerId)
      });
    } else {
      this.deleteLocally(containerId);
    }
  }

  /** Check if a container ID already exists */
  isContainerIdTaken(containerId: string): boolean {
    const normalized = containerId.trim().toUpperCase();
    return this.shipmentsSignal().some(s => s.containerId.toUpperCase() === normalized);
  }

  // ── Private helpers ───────────────────────────────

  private refreshFromApi(): void {
    this.http.get<Shipment[]>(API_URL).subscribe({
      next: (shipments) => {
        this.shipmentsSignal.set(shipments);
        this.saveToStorage(shipments);
      }
    });
  }

  private addLocally(shipment: Shipment): void {
    const current = this.shipmentsSignal();
    const updated = [...current, shipment];
    this.shipmentsSignal.set(updated);
    this.saveToStorage(updated);
  }

  private updateStatusLocally(containerId: string, status: ShipmentStatus): void {
    const updated = this.shipmentsSignal().map(s =>
      s.containerId === containerId ? { ...s, status } : s
    );
    this.shipmentsSignal.set(updated);
    this.saveToStorage(updated);
  }

  private updateShipmentLocally(updatedShipment: Shipment): void {
    const updated = this.shipmentsSignal().map(s =>
      s.containerId === updatedShipment.containerId ? updatedShipment : s
    );
    this.shipmentsSignal.set(updated);
    this.saveToStorage(updated);
  }

  private deleteLocally(containerId: string): void {
    const current = this.shipmentsSignal();
    const updated = current.filter(s => s.containerId !== containerId);
    this.shipmentsSignal.set(updated);
    this.saveToStorage(updated);
  }

  /** Load shipments from LocalStorage, falling back to sample data */
  private loadFromStorage(): Shipment[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // Ignore parse errors
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_SHIPMENTS));
    return [...SAMPLE_SHIPMENTS];
  }

  /** Persist to LocalStorage */
  private saveToStorage(data: Shipment[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  /** Count shipments matching a given status */
  private countByStatus(status: ShipmentStatus): number {
    return this.shipmentsSignal().filter(s => s.status === status).length;
  }
}
