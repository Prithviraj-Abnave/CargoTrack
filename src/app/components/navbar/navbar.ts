import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ShipmentService } from '../../services/shipment.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css'
})
export class NavbarComponent {
  private readonly shipmentService = inject(ShipmentService);
  readonly apiAvailable = this.shipmentService.apiAvailable;

  retryConnection(): void {
    this.shipmentService.syncFromApi();
  }
}
