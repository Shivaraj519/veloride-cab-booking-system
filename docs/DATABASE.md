# VeloRide Database Documentation (MySQL 8 + Flyway)

Migrations are located in `backend/src/main/resources/db/migration/`:
- `V1__init_schema.sql`: Creates all 18 normalized tables with foreign keys, unique constraints, indexes, `DECIMAL(10,2)` currency columns, and UTC `TIMESTAMP` columns.
- `V2__seed_defaults.sql`: Seeds `vehicle_categories` and `fare_rules` for `BIKE`, `AUTO`, `MINI`, `SEDAN`, and `SUV`.

## Tables
1. `users` — Base user credentials & role
2. `customers` — Customer emergency contact & default payment method
3. `drivers` — License number, account status, online flag, workload, rating average
4. `admins` — Admin department metadata
5. `vehicle_categories` — Active categories and capacity
6. `vehicles` — Single-table inheritance (`BIKE`, `AUTO`, `CAB`) linked 1:1 to `drivers`
7. `fare_rules` — Configurable base, per-km, per-minute, booking fee, minimum fare, discount
8. `bookings` — Ride lifecycle, coordinates, fare breakdown, split count, Ride PIN, timestamps
9. `ride_preferences` — Quiet ride, extra luggage, AC, accessibility, pickup instructions
10. `payments` — Payment method, status, provider order/payment IDs, simulation flag
11. `driver_locations` — Timestamped GPS coordinates indexed by `(driver_id, recorded_at)` and `(booking_id, recorded_at)`
12. `scheduled_rides` — Future ride dispatch queue
13. `trip_sharing_sessions` — Expiring random share tokens
14. `notifications` — User notifications
15. `ratings` — Post-ride 1-5 rating and feedback
16. `emergency_events` — SOS alerts with coordinates and resolution status
17. `lost_item_reports` — Lost belonging reports linked to bookings
18. `audit_logs` — Security and administrative action audit trail
