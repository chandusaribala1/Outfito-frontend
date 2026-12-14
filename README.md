# Outfito — fashion shopping app

Outfito is a responsive Angular 20 storefront connected to a Spring Boot 3.5.6 and PostgreSQL backend. The frontend remains in this folder; the API is in `outfito-backend/`.

## Run the app

1. Install JDK 21 and PostgreSQL. Follow the database and environment setup in [`outfito-backend/README.md`](outfito-backend/README.md).
2. Start the backend from `outfito-backend/` with `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
3. In this folder, run `npm start` and open `http://localhost:4200`. The API listens at `http://localhost:8080`.

Run `npm run build` to create a production build. Run frontend specs with `npm test -- --watch=false --browsers=ChromeHeadless` when Chrome is installed.

## Shopping flows

Guests can browse, search, filter, view product details, and use the pincode helper. Sign in or create an account to save products, manage a bag, check out, and view order history. The backend calculates totals, validates stock, simulates payment, and clears the bag as part of order placement.

## Learning map

- `src/app/features/` contains the page components; each page has separate TypeScript, HTML and CSS files.
- `src/app/shared/product-card/` demonstrates parent-to-child `@Input()` and child-to-parent `@Output()` communication.
- `src/app/core/services/` contains HTTP services; the auth interceptor sends the session cookie with API requests.
- `src/app/models/` defines the API response shapes.
- Reactive forms validate login, registration and delivery address fields.
- The header restores a saved session, then loads or clears account-specific bag and wishlist state.

Product image paths are stored in PostgreSQL and point to local files in `public/images/` (for example, `/images/textured-oxford-shirt.jpg`). The homepage carousel uses that folder too.
