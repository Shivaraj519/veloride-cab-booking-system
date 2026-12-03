# VeloRide Testing Report

## 1. Backend Automated Tests (`mvn test` with `test` profile / H2 MySQL Mode + Flyway)
- **Command**: `mvn test`
- **Result**: **4 passed, 0 failed, 0 errors, 0 skipped**
- **Covered Suites**:
  - `FareStrategyTest`: Verifies polymorphic fare strategies (`BikeFareStrategy`, `SuvCabFareStrategy`) and validation exceptions for non-positive distances.
  - `BookingStateMachineTest`: Verifies `ARRIVED -> IN_PROGRESS` Ride PIN enforcement (`UnauthorizedActionException` on invalid PIN, success on matching PIN) and `InvalidStateTransitionException` when cancelling after `IN_PROGRESS`.
  - `RideFlowIntegrationTest`: Full Spring Boot + MockMvc integration test covering customer & driver registration, JWT authentication, driver online toggle, fare estimation, booking creation with smart driver assignment, PIN-verified ride start and completion, and admin RBAC enforcement (`403` for customer, `200` for admin).

## 2. Frontend Automated Tests & Production Build
- **Build Command**: `npm run build` (`tsc -b && vite build`) — **Passed (exit code 0)**.
- **Test Command**: `npm test` (`vitest run`)
- **Result**: **3 passed, 0 failed**
- **Covered Cases**:
  - `LandingPage` renders hero headline, booking controls, and Bike/Auto/Cab service sections.
  - Browser Geolocation permission denied state renders explicit user-facing error fallback without silently assuming coordinates.
  - Map provider factory (`getMapConfig`) defaults cleanly to `open-tiles` when no Google Maps key is set.
