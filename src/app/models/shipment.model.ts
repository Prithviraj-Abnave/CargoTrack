export type ShipmentStatus = 'Booked' | 'In Transit' | 'Delivered' | 'Delayed';

export interface Shipment {
  containerId: string;
  customerName: string;
  origin: string;
  destination: string;
  bookingDate: string;    // ISO date string (YYYY-MM-DD)
  expectedArrival: string; // ISO date string (YYYY-MM-DD)
  status: ShipmentStatus;
}

export const SHIPMENT_STATUSES: ShipmentStatus[] = [
  'Booked',
  'In Transit',
  'Delivered',
  'Delayed'
];
