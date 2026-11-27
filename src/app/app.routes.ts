import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { ShipmentListComponent } from './components/shipment-list/shipment-list';
import { AddShipmentComponent } from './components/add-shipment/add-shipment';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent, title: 'Dashboard — CargoTrack' },
  { path: 'shipments', component: ShipmentListComponent, title: 'Shipments — CargoTrack' },
  { path: 'add-shipment', component: AddShipmentComponent, title: 'Add Shipment — CargoTrack' },
  { path: '**', redirectTo: 'dashboard' },
];
