# 📦 CargoTrack — Shipment Management Dashboard

A clean, fully functional shipment management web application with an **Angular** frontend and **ASP.NET Core** backend. Designed as a portfolio project to demonstrate full-stack development with modern web technologies.

---

## ✨ Features

- **Dashboard** — Four clickable summary cards (Total, In Transit, Delivered, Delayed) that update in real time and navigate to filtered shipments, a status breakdown bar, and an interactive recent shipments table.
- **Shipment Listing** — View all shipments in a sortable table with combined search (Container ID / Customer Name) and status filtering.
- **Interactive Tracking & Inline Updates** — Change shipment status inline directly in tables, click any Container ID to inspect its route progress stepper, or edit full shipment details in a modal.
- **Add Shipment** — Reactive form with field-level validation (required fields, Container ID format & uniqueness, date range check).
- **Delete Shipment** — Remove a shipment with a confirmation modal dialog.
- **Status Badges** — Colour-coded badges for Booked, In Transit, Delivered, and Delayed.
- **REST API Backend** — ASP.NET Core Web API with Entity Framework Core and SQLite for server-side persistence.
- **Offline Fallback** — The Angular frontend works with LocalStorage when the .NET backend is not running.
- **API Status Indicator** — The navbar shows whether the app is connected to the backend API or running in offline mode.
- **Swagger UI** — Interactive API documentation available at `/swagger` during development.
- **Responsive UI** — Works on desktop, tablet, and mobile screens.

---

## 🛠 Technology Stack

### Frontend
| Technology | Purpose |
|---|---|
| Angular (latest) | Frontend framework |
| TypeScript | Type-safe application code |
| Angular Signals | Reactive state management |
| Angular Reactive Forms | Form handling and validation |
| Angular Router | Client-side navigation |
| Angular HttpClient | REST API communication |
| CSS3 | Styling (no external UI library) |
| LocalStorage | Offline fallback persistence |

### Backend
| Technology | Purpose |
|---|---|
| ASP.NET Core 8 | Web API framework |
| C# | Backend language |
| Entity Framework Core 8 | ORM / data access |
| SQLite | Lightweight file-based database |
| Swagger / OpenAPI | API documentation |

---

## 📁 Project Structure

```
Angular Proejct/
├── src/                          # Angular frontend source
│   ├── app/
│   │   ├── components/
│   │   │   ├── navbar/                # Top navigation bar with API indicator
│   │   │   ├── status-badge/          # Reusable static/editable status badge
│   │   │   ├── shipment-detail-modal/ # Route stepper & quick status modal
│   │   │   ├── dashboard/             # Dashboard with clickable cards & breakdown
│   │   │   ├── shipment-list/         # Sortable, filterable, editable table
│   │   │   └── add-shipment/          # Add shipment form
│   │   ├── models/
│   │   │   └── shipment.model.ts
│   │   ├── services/
│   │   │   └── shipment.service.ts    # API + LocalStorage service
│   │   ├── validators/
│   │   │   └── shipment.validators.ts # Shared form validators
│   │   ├── app.config.ts
│   │   ├── app.routes.ts
│   │   ├── app.ts
│   │   └── app.html
│   ├── styles.css                # Global styles
│   └── index.html
│
├── backend/                      # .NET Web API backend
│   ├── Controllers/
│   │   └── ShipmentsController.cs    # REST API endpoints
│   ├── Data/
│   │   ├── AppDbContext.cs           # EF Core database context
│   │   └── SeedData.cs              # Sample data seeding
│   ├── DTOs/
│   │   └── ShipmentDtos.cs          # Data transfer objects
│   ├── Models/
│   │   └── Shipment.cs              # Shipment entity
│   ├── Program.cs                    # App startup & configuration
│   ├── appsettings.json
│   └── CargoTrack.Api.csproj
│
├── package.json
├── angular.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm** 9+
- **Angular CLI** (`npm install -g @angular/cli`)
- **.NET 8 SDK** ([download](https://dotnet.microsoft.com/download/dotnet/8.0))

### 1. Install Frontend Dependencies

```bash
npm install
```

### 2. Start the .NET Backend (Terminal 1)

```bash
cd backend
dotnet run
```

The API will start at **http://localhost:5000**. Swagger UI is available at **http://localhost:5000/swagger**.

### 3. Start the Angular Frontend (Terminal 2)

```bash
ng serve
```

Open **http://localhost:4200** in your browser.

> **Note:** The Angular app works without the backend too — it falls back to LocalStorage automatically. The navbar shows "API" (green) when connected, or "Offline" (grey) when the backend is unavailable.

### Production Build

```bash
# Frontend
ng build

# Backend
cd backend
dotnet publish -c Release
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/shipments` | List all shipments (supports `?search=` and `?status=` query params) |
| `GET` | `/api/shipments/summary` | Dashboard statistics |
| `GET` | `/api/shipments/recent` | 5 most recent shipments |
| `GET` | `/api/shipments/{id}` | Get a shipment by Container ID |
| `POST` | `/api/shipments` | Create a new shipment |
| `PUT` | `/api/shipments/{id}` | Update a shipment's details |
| `PATCH` | `/api/shipments/{id}/status` | Quickly update a shipment's status |
| `DELETE` | `/api/shipments/{id}` | Delete a shipment |

---

## 🧩 Angular Concepts Demonstrated

| Concept | Where It's Used |
|---|---|
| **Standalone Components** | Every component uses `standalone: true` — no NgModules |
| **Signals** | `ShipmentService` stores state in a `signal<Shipment[]>` |
| **Computed Signals** | Dashboard counts (`totalCount`, `inTransitCount`, etc.) and filtered lists |
| **Input Signals** | `StatusBadgeComponent` uses `input.required<ShipmentStatus>()` |
| **Dependency Injection** | `ShipmentService` with `providedIn: 'root'`; injected via `inject()` |
| **Reactive Forms** | `AddShipmentComponent` uses `FormGroup` with validators |
| **Custom Validators** | Date range validation and unique Container ID check |
| **Routing** | `app.routes.ts` with `provideRouter()`; `RouterLink` and `RouterLinkActive` |
| **HttpClient** | `ShipmentService` calls the .NET API with automatic offline fallback |
| **Built-in Control Flow** | `@if` and `@for` blocks throughout all templates |
| **Component Reuse** | `StatusBadgeComponent` used in both dashboard and shipment list |

---

## ⚙️ How the Shipment Service Works

`ShipmentService` (`src/app/services/shipment.service.ts`) is a dual-mode service:

1. **On startup**, it tries to fetch shipments from the .NET API (`http://localhost:5000/api/shipments`).
2. **If the API responds**, it sets `apiAvailable = true` and uses the API for all subsequent operations.
3. **If the API is unreachable**, it falls back to LocalStorage — the app works fully offline.
4. **State** is managed via Angular Signals (`signal`, `computed`) so the UI automatically updates.
5. **CRUD operations** (add, delete) go to the API when available, or update LocalStorage directly.

---

## 🗄️ How the .NET Backend Works

The backend follows a standard ASP.NET Core Web API architecture:

1. **Entity Framework Core** with **SQLite** provides lightweight, file-based persistence (`cargotrack.db`).
2. **`AppDbContext`** defines the database schema and seeds 8 sample shipments on first run.
3. **`ShipmentsController`** exposes RESTful endpoints with server-side search, filter, and validation.
4. **CORS** is configured to allow requests from `http://localhost:4200` (Angular dev server).
5. **Swagger UI** provides interactive API documentation at `/swagger`.
6. **Model validation** includes Container ID format, required fields, date range, and duplicate checks.

---

## ⚠️ Current Limitations

- **No authentication** — There is no login or user management.
- **No unit tests** — Tests were excluded to keep the project focused on fundamentals.
- **SQLite for development** — In production, you would switch to SQL Server or PostgreSQL.

These are intentional simplifications for a portfolio demonstration project.

---

## 📄 License

This project is for educational and portfolio purposes.
