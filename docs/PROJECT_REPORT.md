# VeloRide: Real-Time Ride-Hailing & Cab Booking Platform — Project Report

## 1. Abstract
VeloRide is a full-stack, real-time urban ride-hailing platform supporting **Bike**, **Auto**, and **Cab (Mini, Sedan, SUV)** transportation categories. Built with **Java 21 + Spring Boot 3**, **MySQL 8 + Flyway**, **STOMP WebSockets**, and **React + TypeScript + Vite**, the system provides browser GPS location detection, genuine satellite and road map visualization, real road-network routing, backend-authoritative fare calculation, smart driver dispatch, Ride PIN verification, live GPS tracking, and role-based Customer, Driver, and Administrator portals.

## 2. Introduction & Problem Statement
Urban commuters frequently face fragmented booking experiences, opaque pricing, and lack of real-time ride verification across two-wheelers, three-wheelers, and four-wheelers. VeloRide solves this by unifying all three mobility categories under one platform with transparent itemized fare breakdowns, verified 4-digit Ride PINs, live WebSocket driver tracking, and an auditable administrative control plane.

## 3. Objectives
1. Provide multi-modal ride booking across **BIKE**, **AUTO**, and **CAB** (Mini, Sedan, SUV).
2. Integrate genuine interactive satellite/road maps, browser GPS detection, place autocomplete, and road routing behind a replaceable `IMapProvider` abstraction.
3. Demonstrate authentic **Java Object-Oriented Programming** (Encapsulation, Inheritance, Polymorphism, Abstraction, Interfaces, Composition, Collections, Enums, Domain Exceptions).
4. Enforce role-based security (JWT, BCrypt, ownership checks) and ACID MySQL persistence.

## 4. Java OOP Architecture Mapping

| OOP Concept | Java Implementation | Purpose |
| :--- | :--- | :--- |
| **Encapsulation** | `Booking`, `Driver`, `User` | Private fields with controlled domain methods (`Booking.transitionTo`, `Driver.incrementWorkload`) |
| **Inheritance** | `User` -> `Customer`, `Driver`, `AdminUser`; `Vehicle` -> `BikeVehicle`, `AutoVehicle`, `CabVehicle` | JPA `JOINED` and `SINGLE_TABLE` hierarchies |
| **Polymorphism** | `FareCalculationStrategy` -> `BikeFareStrategy`, `AutoFareStrategy`, `MiniCabFareStrategy`, `SedanCabFareStrategy`, `SuvCabFareStrategy` | Vehicle-specific fare calculation resolved by `FareStrategyFactory` |
| **Abstraction** | `AbstractFareStrategy`, `User.getDashboardPath()`, `Vehicle.getVehicleSummary()`, `DomainException` | Shared template logic with subclass specialization |
| **Interfaces** | `FareCalculationStrategy`, `DriverAssignmentStrategy`, `PaymentGateway`, `NotificationService`, `LocationTrackingService` | Decoupled, testable service contracts |
| **Composition** | `Booking` composes `Customer`, `Driver`, `Vehicle`, `Payment`, `RidePreference`, `Rating` | Aggregate root managing trip lifecycle |
| **Collections** | `EnumMap<VehicleSubType, FareCalculationStrategy>`, `ConcurrentHashMap<Long, Instant>`, `List<Driver>` | Strategy registry, rate-limit tracking, candidate lists |
| **Enums** | `BookingStatus` (with `canTransitionTo()`), `VehicleCategory`, `VehicleSubType`, `UserRole`, `PaymentMethod`, `PaymentStatus`, `DriverAccountStatus`, `SosStatus`, `LostItemStatus` | Type-safe domain states |
| **Exceptions** | `DomainException` -> `InvalidStateTransitionException`, `UnauthorizedActionException`, `ResourceNotFoundException`, `FareValidationException`, `RateLimitExceededException` | Domain-specific HTTP error mapping |

## 5. System Diagrams

### 5.1 Class Diagram
```mermaid
classDiagram
    class User {
        <<abstract>>
        -Long id
        -String fullName
        -String email
        -UserRole role
        +getDashboardPath()* String
    }
    class Customer
    class Driver {
        -String licenseNumber
        -boolean online
        -int currentWorkload
        +isEligibleForDispatch() boolean
    }
    class AdminUser
    User <|-- Customer
    User <|-- Driver
    User <|-- AdminUser

    class Vehicle {
        <<abstract>>
        -String registrationNumber
        -VehicleSubType subType
        +getVehicleSummary()* String
    }
    class BikeVehicle
    class AutoVehicle
    class CabVehicle
    Vehicle <|-- BikeVehicle
    Vehicle <|-- AutoVehicle
    Vehicle <|-- CabVehicle

    class Booking {
        -String bookingCode
        -BookingStatus status
        -String ridePin
        +assignDriver(Driver, Vehicle)
        +transitionTo(BookingStatus, String)
        +cancel(String)
    }
    Booking --> Customer
    Booking --> Driver
    Booking --> Vehicle
```

### 5.2 ER Diagram
```mermaid
erDiagram
    USERS ||--o| CUSTOMERS : extends
    USERS ||--o| DRIVERS : extends
    USERS ||--o| ADMINS : extends
    DRIVERS ||--|| VEHICLES : owns
    CUSTOMERS ||--o{ BOOKINGS : places
    DRIVERS ||--o{ BOOKINGS : fulfills
    BOOKINGS ||--|| RIDE_PREFERENCES : has
    BOOKINGS ||--|| PAYMENTS : settles
    BOOKINGS ||--o| RATINGS : receives
    BOOKINGS ||--o{ DRIVER_LOCATIONS : tracks
    BOOKINGS ||--o{ TRIP_SHARING_SESSIONS : shares
    BOOKINGS ||--o{ EMERGENCY_EVENTS : logs
    BOOKINGS ||--o{ LOST_ITEM_REPORTS : logs
```

### 5.3 Booking & Live Tracking Sequence Diagram
```mermaid
sequenceDiagram
    participant C as Customer (React)
    participant M as MapProvider (OSRM/Nominatim)
    participant B as Spring Boot API
    participant D as Driver (React)
    C->>M: Detect GPS + Search Destination + Route
    M-->>C: Road Distance, Duration & Geometry
    C->>B: POST /api/v1/bookings
    B->>B: Calculate Authoritative Fare & Assign Driver
    B-->>C: Booking + 4-digit Ride PIN
    D->>B: STOMP /app/driver/location (GPS)
    B-->>C: STOMP /topic/bookings/{id}/location
    D->>B: POST /driver/bookings/{id}/status (IN_PROGRESS + PIN)
    B-->>C: Ride Started & Completed
```

### 5.4 Booking State Activity Diagram
```mermaid
flowchart LR
    S[SCHEDULED] --> R[REQUESTED]
    R --> A[ACCEPTED]
    A --> ARV[ARRIVING]
    ARV --> ARD[ARRIVED]
    ARD -->|Valid 4-digit PIN| IP[IN_PROGRESS]
    IP --> C[COMPLETED]
    R --> X[CANCELLED]
    A --> X
    ARD --> X
```

## 6. Five-Member Academic Contribution Plan
1. **Member 1 (Backend Core & OOP Architecture)**: Domain entities (`User`, `Vehicle`, `Booking`), OOP inheritance/polymorphism, `FareCalculationStrategy` & `SmartDriverAssignmentStrategy`.
2. **Member 2 (Database, Security & Payments)**: MySQL 8 schema, Flyway migrations (`V1`, `V2`), Spring Security JWT, BCrypt, ownership checks, `SimulatedPaymentGateway`, `AuditService`.
3. **Member 3 (Real-Time WebSockets & Driver Portal)**: `WebSocketConfig`, `RealTimeLocationService` rate limiting, `DriverController`, `DriverDashboardPage`.
4. **Member 4 (Frontend UI/UX & Live Map Integration)**: `IMapProvider`, `OpenTilesMapProvider`, `InteractiveMap` (Satellite/Road toggle, GPS detection, OSRM routing), `LandingPage`, `BookRidePage`.
5. **Member 5 (Admin Console, Testing & Documentation)**: `AdminDashboardPage`, JUnit 5/Mockito & Vitest tests, UML/ER diagrams, API/Database docs, and demo script.

## 7. Faculty Demonstration Script
1. **Landing Page & Map**: Open `http://localhost:5173`, click **Detect My Location** (or enter pickup/destination), demonstrate Satellite vs. Road Map toggle and OSRM road route calculation.
2. **Fare Comparison**: Show Bike, Auto, Mini, Sedan, and SUV cards with transparent fare breakdown computed by the Java backend.
3. **Driver Registration & Online Status**: Register/login as a Driver in a second browser window, toggle **Online**, and show live GPS status.
4. **Booking & Auto-Assignment**: Book a ride as Customer -> show immediate driver assignment and 4-digit **Ride PIN**.
5. **PIN Verification & Completion**: In Driver Console, advance `ARRIVED`, demonstrate rejection on wrong PIN, then enter the real 4-digit PIN to start (`IN_PROGRESS`) and complete (`COMPLETED`).
6. **Receipt, Rating & Admin**: Download the digital receipt, submit a rating, and open `/admin` to show live DB metrics and configurable pricing rules.

## 8. Conclusion & Future Enhancements
VeloRide demonstrates a complete, security-conscious, OOP-driven ride-hailing platform. Future enhancements include native Android/iOS background GPS apps, live Razorpay webhook verification in production, and dynamic surge pricing.
