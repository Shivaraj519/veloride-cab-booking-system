# VeloRide System Architecture

## 1. High-Level Architecture

VeloRide follows a layered client-server architecture with real-time WebSocket communication:

- **Frontend (`frontend/`)**: React 18+, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide React, React Router, TanStack Query, STOMP.js (`@stomp/stompjs` + `sockjs-client`).
- **Map Abstraction (`frontend/src/services/map/`)**: `IMapProvider` interface decoupling map rendering, satellite/road layer switching, reverse geocoding, place autocomplete, and road routing from specific providers (`OpenTilesMapProvider` using MapLibre GL + Esri World Imagery + OpenStreetMap + Nominatim + OSRM; `GoogleMapsProvider` using Google Maps JS API).
- **Backend (`backend/`)**: Java 21, Spring Boot 3.4, Spring Security (JWT + BCrypt), Spring Data JPA / Hibernate, Spring WebSocket (STOMP), Flyway migrations.
- **Database**: MySQL 8.0 with normalized schema, foreign keys, unique constraints, indexes, and `DECIMAL(10,2)` currency precision.

## 2. Backend Java OOP Architecture

- **Encapsulation**: Domain entities (`User`, `Customer`, `Driver`, `Vehicle`, `Booking`, `Payment`, `FareRule`) keep fields `private` with domain-enforcing methods (e.g., `Booking.transitionTo(BookingStatus, String pin)`).
- **Inheritance**:
  - `User` (`@Inheritance(strategy = InheritanceType.JOINED)`) -> `Customer`, `Driver`, `AdminUser`.
  - `Vehicle` (`@Inheritance(strategy = InheritanceType.SINGLE_TABLE)`) -> `BikeVehicle`, `AutoVehicle`, `CabVehicle`.
  - `RideType` / `Booking` behavior specialization and `DomainException` hierarchy (`InvalidStateTransitionException`, `UnauthorizedActionException`, `ResourceNotFoundException`, `FareValidationException`).
- **Polymorphism & Strategy Pattern**: `FareCalculationStrategy` interface implemented by `BikeFareStrategy`, `AutoFareStrategy`, `MiniCabFareStrategy`, `SedanCabFareStrategy`, `SuvCabFareStrategy`, resolved via `FareStrategyFactory`.
- **Abstraction & Interfaces**: `FareCalculationStrategy`, `NotificationService`, `PaymentGateway`, `DriverAssignmentStrategy`, `LocationTrackingService`.
- **Composition**: `Booking` composes `Customer`, `Driver`, `Vehicle`, `Payment`, `RidePreference`, and `Rating`.
- **Enums**: `UserRole`, `VehicleCategory`, `VehicleSubType`, `BookingStatus`, `PaymentStatus`, `PaymentMethod`, `SosStatus`, `LostItemStatus`.

## 3. Booking State Machine

```
REQUESTED -> ACCEPTED -> ARRIVING -> ARRIVED -> IN_PROGRESS -> COMPLETED
    |            |           |           |
    +------------+-----------+-----------+--> CANCELLED
```

- `IN_PROGRESS` transition requires valid customer-specific 4-digit `ridePin`.
- `CANCELLED` is rejected once `IN_PROGRESS` or `COMPLETED`.

## 4. Real-Time WebSocket Flow

1. Driver connects to `/ws` with JWT in STOMP `CONNECT` headers.
2. Driver publishes GPS coordinates to `/app/driver/location`.
3. Backend validates driver role, active booking ownership, coordinate bounds, and rate limit (minimum interval between updates).
4. Coordinates are persisted to `driver_locations` and broadcast to `/topic/bookings/{bookingId}/location` for the authorized customer.
5. Frontend detects stale updates (>20s without update) and clears live tracking when the trip reaches `COMPLETED` or `CANCELLED`.
