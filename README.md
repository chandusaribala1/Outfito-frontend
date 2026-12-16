# Outfito — Frontend

A responsive e-commerce storefront and role-based management application built with Angular. Outfito connects customers, vendors and administrators through a shared shopping and fulfilment platform.

[Backend repository](https://github.com/chandusaribala1/Outfito-Backend) · [Getting started](#getting-started) · [Features](#features)

## Features

| Customer | Vendor | Administrator |
| --- | --- | --- |
| Browse, search and filter products | Manage own product catalogue | Manage vendors and products |
| Product details, wishlist and shopping bag | Upload product images and manage stock | Monitor platform orders |
| Checkout and order history | Track orders and update delivery dates | Update order status |
| Delivery tracking, return and replacement requests | Sales and order reports | Platform dashboard |
| Restock notifications | View item-level stock | Role-based management |

Guests can explore the catalogue without signing in. Account-specific actions require authentication. Payment processing is simulated for development.

## Technology stack

| Technology | Purpose |
| --- | --- |
| Angular 20.3 | Component-based frontend |
| TypeScript 5.9 | Typed application logic |
| RxJS 7.8 | Reactive HTTP and asynchronous operations |
| Bootstrap 5.3, HTML, CSS/SCSS | Responsive interface |
| Angular Router | Navigation |
| Angular Reactive Forms | Input validation |
| Jasmine and Karma | Frontend testing |

## Architecture

```mermaid
flowchart LR
    U[Customer / Vendor / Admin] --> A[Angular application]
    A --> S[HTTP services and auth interceptor]
    S --> B[Spring Boot REST API]
    B --> D[(PostgreSQL)]
    B --> I[Product image storage]
```

The frontend handles presentation, navigation and user interaction. The backend owns authorization, pricing, stock validation and order persistence.

## Getting started

### Prerequisites

- Node.js 22.12 or later within the 22.x series and npm
- Git
- Running Outfito backend with its PostgreSQL database configured

### Installation

```bash
git clone https://github.com/chandusaribala1/Outfito-frontend.git
cd Outfito-frontend
npm ci
npm start
```

Open http://localhost:4200. The backend API is expected at http://localhost:8080/api. Start the backend using its own README before testing shopping flows.

## Project structure

```text
Outfito-frontend/
├── public/                 # Public assets and catalogue images
├── src/
│   └── app/
│       ├── core/services/  # API communication and shared services
│       ├── features/       # Application pages and role-specific views
│       ├── models/         # Typed API data contracts
│       └── shared/         # Reusable UI, including product-card
├── angular.json
├── package.json
└── README.md
```

## Application design

- Shared product cards use component inputs and outputs to communicate with parent views.
- HTTP services separate API communication from presentation logic.
- Reactive forms validate registration, login and delivery information.
- The authentication interceptor includes session credentials with relevant requests. The header restores account state and synchronizes the bag and wishlist.
- Public assets and backend-served product images should be referenced through their configured URLs rather than hardcoded machine-specific paths.

## Shopping workflow

```mermaid
flowchart TD
    A[Browse products] --> B[Select product and size if applicable]
    B --> C[Shopping bag]
    C --> D[Sign in and enter delivery details]
    D --> E[Checkout]
    E --> F[Backend validates stock and processes mock payment]
    F --> G[Order history and tracking]
```

## Build and testing

```bash
npm run build
npm test -- --watch=false --browsers=ChromeHeadless
```

Chrome must be installed for the headless test command. The production build is written to the output directory configured in `angular.json`.

## Troubleshooting

| Issue | Check |
| --- | --- |
| API requests fail | Backend is running on port 8080 |
| CORS or session errors | Backend allows the frontend origin and credentialed requests |
| Images do not display | Image URL, backend upload configuration and file availability |
| Checkout fails | Authentication, stock availability and backend response |

## Roadmap

- Broader multi-category catalogue and icon-based navigation
- Enhanced category-aware search and bulk catalogue import
- Further accessibility and performance improvements

## Author

Chandana Saribali — [GitHub](https://github.com/chandusaribala1)
