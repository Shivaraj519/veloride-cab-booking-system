# VeloRide API Reference

Base URL: `/api/v1`

## Authentication
- `POST /auth/register/customer` — Register Customer (`Customer` entity)
- `POST /auth/register/driver` — Register Driver + Vehicle (`BikeVehicle` / `AutoVehicle` / `CabVehicle`)
- `POST /auth/register/admin` — Register AdminUser
- `POST /auth/login` — Authenticate and receive JWT Bearer token
- `GET /auth/me` — Get current user profile (Authenticated)
- `PUT /auth/me` — Update user profile & emergency contact (Authenticated)

## Vehicles & Fares
- `GET /vehicles/categories` — List active vehicle categories (`BIKE`, `AUTO`, `MINI`, `SEDAN`, `SUV`)
- `GET /fares/estimate?distanceKm=..&durationMinutes=..` — Authoritative fare breakdown for all categories
- `GET /fares/recommend?passengers=..&extraLuggage=..&accessibilityNeeded=..&budgetTier=..` — Vehicle recommendation

## Customer Bookings (Authenticated)
- `POST /bookings` — Create immediate or scheduled booking
- `GET /bookings` — List customer bookings
- `GET /bookings/{id}` — Get booking details (ownership verified)
- `POST /bookings/{id}/cancel` — Cancel booking per state machine rules
- `POST /bookings/{id}/payment/verify` — Backend payment verification
- `POST /bookings/{id}/share` — Generate temporary trip-sharing token
- `POST /bookings/{id}/rating` — Submit post-ride rating (1-5)
- `POST /bookings/{id}/sos` — Record Emergency SOS event
- `POST /bookings/{id}/lost-item` — Report lost belonging
- `GET /bookings/{id}/driver-location` — Fetch latest driver GPS for active booking

## Public Trip Sharing
- `GET /public/trip/{token}` — View limited live trip status using temporary share token

## Driver Portal (`ROLE_DRIVER`)
- `GET /driver/dashboard` — Driver summary, incoming requests, assigned rides, earnings
- `POST /driver/availability` — Toggle online/offline
- `POST /driver/bookings/{id}/accept` — Accept a `REQUESTED` booking
- `POST /driver/bookings/{id}/status` — Transition state (`ARRIVING`, `ARRIVED`, `IN_PROGRESS` [requires `ridePin`], `COMPLETED`)
- `POST /driver/location` — Send GPS coordinates (rate-limited)
- STOMP `/app/driver/location` -> Broadcasts to `/topic/bookings/{bookingId}/location`

## Admin Portal (`ROLE_ADMIN`)
- `GET /admin/overview` — Live DB metrics
- `GET /admin/drivers` / `PATCH /admin/drivers/{id}/status` — Manage drivers
- `GET /admin/customers` — List customers
- `GET /admin/bookings` — List all bookings
- `GET /admin/fare-rules` / `PUT /admin/fare-rules/{subType}` — Configure pricing rules
- `GET /admin/sos` / `PATCH /admin/sos/{id}` — Manage SOS events
- `GET /admin/lost-items` / `PATCH /admin/lost-items/{id}` — Manage lost items
- `GET /admin/audit-logs` — View audit trail
