# Outfito — fashion shopping app

Outfito is a responsive Angular 20 storefront connected to a Spring Boot 3.5.6 and PostgreSQL backend. The frontend remains in this folder; the API is in `outfito-backend/`.

## Run the app

1. Install JDK 21 and PostgreSQL. Follow the database and environment setup in [`outfito-backend/README.md`](outfito-backend/README.md).
2. Start the backend from `outfito-backend/` with `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`).
3. In this folder, run `npm start` and open `http://localhost:4200`. The API listens at `http://localhost:8080`.

Run `npm run build` to create a production build. Run frontend specs with `npm test -- --watch=false --browsers=ChromeHeadless` when Chrome is installed.

## Shopping flows

Guests can browse, search, filter, view product details, and use the pincode helper. Sign in or create an account to save products, manage a bag, check out, and view order history. The backend calculates totals, validates stock, simulates payment, and clears the bag as part of order placement.

## Recent implementation notes

- Home, catalogue, and product detail routes are public and do not call `/auth/me` during startup. Session restoration happens when a protected route is entered; Spring Security and role guards remain active.
- Catalogue loads observe both route and query parameters, reset the actual product-grid and filter scroll containers, and ignore stale requests with RxJS `switchMap`. A route-scoped flex layout uses the header's real height instead of fixed pixel subtraction; Home keeps normal document scrolling while the header stays sticky, and product listings and portals scroll inside their content areas. The product grid and filter rail scroll independently.
- Product cards support pointer and keyboard navigation while wishlist, size, add-to-bag and notify controls keep independent behavior. Product and cart API models require `stockQuantity`; the customer API service validates it so a missing field cannot silently become zero stock. A shared stock-status component shows In Stock, Few Items Left (1–5), and Out of Stock across catalogue cards, details, the bag and portals.
- Checkout uses the existing mock payment boundary. Order placement locks product rows in deterministic order, validates aggregate quantities, saves the order and stock changes transactionally, and clears the bag only after payment succeeds. Cancellation restores stock once. Stock is shared across customers; active customer, vendor and admin inventory views refresh on focus and every 30 seconds, and stock lists fetch again when revisited. Admin edits remain intact during background refresh. Stock alerts are deduplicated and appear in the customer notification inbox after inventory returns.
- Vendor delivery duration is validated and used to snapshot expected order-item dates at checkout (checkout day counts as day one). Vendor and admin delivery updates record actual delivery dates. Customer return and replacement requests are limited to seven calendar days after delivery and are visible with each vendor order item.
- Vendor and admin portals share the dashboard layout, charts, KPI styling and table patterns. Orders use server-side Spring Data pagination; inventory and order status changes use role-checked API endpoints. Reports show selected-day order and paid-sales KPIs.

For an existing database, apply `outfito-backend/database/06_delivery_and_order_pages.sql` followed by `outfito-backend/database/07_stock_notifications_and_returns.sql` to the configured application schema before starting the backend. Both migrations are additive; the first backfills expected and delivered dates, while the second adds stock-alert storage and nullable order-item links for existing return/replacement records. The backend uses `ddl-auto=validate`, so apply the scripts once before deployment and retain the existing records.

Known scope limits: payment continues through the existing mock payment client, without separate COD, UPI, debit-card or Pay Later selection. Customer address-book CRUD and last-used-address selection are not part of this update. Inventory is tracked per product because the existing schema has no size-specific stock field. Search matches the persisted name, brand, category, subcategory and description fields; there is no separate product-tags column.

## Learning map

- `src/app/features/` contains the page components; each page has separate TypeScript, HTML and CSS files.
- `src/app/shared/product-card/` demonstrates parent-to-child `@Input()` and child-to-parent `@Output()` communication.
- `src/app/core/services/` contains HTTP services; the auth interceptor sends the session cookie with API requests.
- `src/app/models/` defines the API response shapes.
- Reactive forms validate login, registration and delivery address fields.
- Public home and product pages do not restore a session on startup. Entering a protected route such as Profile triggers session restoration through the existing route guard; customer bag and wishlist data load after an authenticated customer session is known.

Product image paths are stored in PostgreSQL and point to local files in `public/images/` (for example, `/images/textured-oxford-shirt.jpg`). The homepage carousel uses that folder too.
