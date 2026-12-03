-- VeloRide MySQL 8 Database Schema (Compatible with Flyway & H2 MySQL Mode for tests)

CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(24) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_role ON users(role);

CREATE TABLE customers (
    id BIGINT PRIMARY KEY,
    emergency_contact_name VARCHAR(120),
    emergency_contact_phone VARCHAR(24),
    default_payment_method VARCHAR(32) NOT NULL DEFAULT 'CASH',
    CONSTRAINT fk_customers_user FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE drivers (
    id BIGINT PRIMARY KEY,
    license_number VARCHAR(64) NOT NULL UNIQUE,
    account_status VARCHAR(32) NOT NULL DEFAULT 'APPROVED',
    is_online BOOLEAN NOT NULL DEFAULT FALSE,
    current_workload INT NOT NULL DEFAULT 0,
    rating_avg DECIMAL(3,2) NOT NULL DEFAULT 5.00,
    completed_rides_count INT NOT NULL DEFAULT 0,
    CONSTRAINT fk_drivers_user FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE admins (
    id BIGINT PRIMARY KEY,
    department VARCHAR(64) NOT NULL DEFAULT 'Operations',
    CONSTRAINT fk_admins_user FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_drivers_online_status ON drivers(is_online, account_status);

CREATE TABLE vehicle_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(32) NOT NULL UNIQUE,
    category VARCHAR(24) NOT NULL,
    display_name VARCHAR(64) NOT NULL,
    description VARCHAR(255) NOT NULL,
    capacity INT NOT NULL,
    image_path VARCHAR(255) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE vehicles (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    driver_id BIGINT NOT NULL UNIQUE,
    vehicle_type VARCHAR(32) NOT NULL,
    category VARCHAR(24) NOT NULL,
    sub_type VARCHAR(32) NOT NULL,
    registration_number VARCHAR(32) NOT NULL UNIQUE,
    model_name VARCHAR(100) NOT NULL,
    color VARCHAR(40) NOT NULL,
    capacity INT NOT NULL,
    helmet_included BOOLEAN NOT NULL DEFAULT FALSE,
    ac_available BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_vehicles_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE
);

CREATE INDEX idx_vehicles_sub_type ON vehicles(sub_type, active);

CREATE TABLE fare_rules (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    sub_type VARCHAR(32) NOT NULL UNIQUE,
    base_fare DECIMAL(10,2) NOT NULL,
    per_km_rate DECIMAL(10,2) NOT NULL,
    per_minute_rate DECIMAL(10,2) NOT NULL,
    booking_fee DECIMAL(10,2) NOT NULL,
    minimum_fare DECIMAL(10,2) NOT NULL,
    discount_percent DECIMAL(5,2) NOT NULL DEFAULT 0.00,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_code VARCHAR(32) NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    driver_id BIGINT,
    vehicle_id BIGINT,
    vehicle_category VARCHAR(24) NOT NULL,
    vehicle_sub_type VARCHAR(32) NOT NULL,
    pickup_address VARCHAR(255) NOT NULL,
    pickup_lat DOUBLE NOT NULL,
    pickup_lng DOUBLE NOT NULL,
    destination_address VARCHAR(255) NOT NULL,
    destination_lat DOUBLE NOT NULL,
    destination_lng DOUBLE NOT NULL,
    distance_km DECIMAL(8,2) NOT NULL,
    duration_minutes INT NOT NULL,
    distance_estimated BOOLEAN NOT NULL DEFAULT FALSE,
    base_fare DECIMAL(10,2) NOT NULL,
    distance_charge DECIMAL(10,2) NOT NULL,
    time_charge DECIMAL(10,2) NOT NULL,
    platform_fee DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) NOT NULL DEFAULT 0.00,
    total_fare DECIMAL(10,2) NOT NULL,
    split_count INT NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL,
    ride_pin VARCHAR(6) NOT NULL,
    cancellation_reason VARCHAR(255),
    scheduled_at TIMESTAMP NULL,
    accepted_at TIMESTAMP NULL,
    started_at TIMESTAMP NULL,
    completed_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_bookings_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_bookings_driver FOREIGN KEY (driver_id) REFERENCES drivers(id),
    CONSTRAINT fk_bookings_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE INDEX idx_bookings_customer ON bookings(customer_id, created_at);
CREATE INDEX idx_bookings_driver ON bookings(driver_id, status);
CREATE INDEX idx_bookings_status ON bookings(status);

CREATE TABLE ride_preferences (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    quiet_ride BOOLEAN NOT NULL DEFAULT FALSE,
    extra_luggage BOOLEAN NOT NULL DEFAULT FALSE,
    ac_preferred BOOLEAN NOT NULL DEFAULT TRUE,
    accessibility_needed BOOLEAN NOT NULL DEFAULT FALSE,
    pickup_instructions VARCHAR(255),
    CONSTRAINT fk_preferences_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    payment_method VARCHAR(32) NOT NULL,
    payment_status VARCHAR(32) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'INR',
    provider_name VARCHAR(64) NOT NULL,
    provider_order_id VARCHAR(120),
    provider_payment_id VARCHAR(120),
    simulation_mode BOOLEAN NOT NULL DEFAULT TRUE,
    paid_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE driver_locations (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    driver_id BIGINT NOT NULL,
    booking_id BIGINT,
    latitude DOUBLE NOT NULL,
    longitude DOUBLE NOT NULL,
    heading DOUBLE,
    speed_kmh DOUBLE,
    recorded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_locations_driver FOREIGN KEY (driver_id) REFERENCES drivers(id) ON DELETE CASCADE,
    CONSTRAINT fk_locations_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE SET NULL
);

CREATE INDEX idx_driver_locations_driver_time ON driver_locations(driver_id, recorded_at);
CREATE INDEX idx_driver_locations_booking_time ON driver_locations(booking_id, recorded_at);

CREATE TABLE scheduled_rides (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    scheduled_for TIMESTAMP NOT NULL,
    reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
    dispatched BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_scheduled_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE trip_sharing_sessions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    share_token VARCHAR(64) NOT NULL UNIQUE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sharing_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

CREATE TABLE notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(120) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

CREATE TABLE ratings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL UNIQUE,
    customer_id BIGINT NOT NULL,
    driver_id BIGINT NOT NULL,
    score INT NOT NULL,
    feedback VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_ratings_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_ratings_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_ratings_driver FOREIGN KEY (driver_id) REFERENCES drivers(id)
);

CREATE TABLE emergency_events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    reported_by_user_id BIGINT NOT NULL,
    latitude DOUBLE,
    longitude DOUBLE,
    notes VARCHAR(500),
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    CONSTRAINT fk_emergency_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_emergency_user FOREIGN KEY (reported_by_user_id) REFERENCES users(id)
);

CREATE TABLE lost_item_reports (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    booking_id BIGINT NOT NULL,
    customer_id BIGINT NOT NULL,
    item_description VARCHAR(500) NOT NULL,
    contact_phone VARCHAR(24) NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'REPORTED',
    resolution_notes VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_lost_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_lost_customer FOREIGN KEY (customer_id) REFERENCES customers(id)
);

CREATE TABLE audit_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    actor_user_id BIGINT,
    actor_email VARCHAR(160),
    action VARCHAR(80) NOT NULL,
    entity_type VARCHAR(64) NOT NULL,
    entity_id VARCHAR(64),
    details VARCHAR(1000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_created ON audit_logs(created_at);
