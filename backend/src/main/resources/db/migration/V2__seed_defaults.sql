-- Seed default vehicle categories and configurable fare rules

INSERT INTO vehicle_categories (code, category, display_name, description, capacity, image_path, active) VALUES
('BIKE', 'BIKE', 'VeloBike', 'Quick two-wheeler commute for solo riders through city traffic.', 1, '/images/bike-rider.jpg', TRUE),
('AUTO', 'AUTO', 'VeloAuto', 'Convenient three-wheeler auto-rickshaw for everyday neighborhood and station rides.', 3, '/images/auto-rickshaw.jpg', TRUE),
('MINI', 'CAB', 'Cab Mini', 'Compact air-conditioned hatchback for economical city travel.', 4, '/images/sedan-cab.jpg', TRUE),
('SEDAN', 'CAB', 'Cab Sedan', 'Comfortable four-door sedan with extra legroom and trunk space.', 4, '/images/sedan-cab.jpg', TRUE),
('SUV', 'CAB', 'Cab SUV', 'Spacious six-seater SUV suited for families, groups, and airport luggage.', 6, '/images/suv-cab.jpg', TRUE);

INSERT INTO fare_rules (sub_type, base_fare, per_km_rate, per_minute_rate, booking_fee, minimum_fare, discount_percent) VALUES
('BIKE', 20.00, 8.00, 1.00, 5.00, 25.00, 0.00),
('AUTO', 30.00, 12.00, 1.50, 8.00, 40.00, 0.00),
('MINI', 45.00, 15.00, 2.00, 12.00, 65.00, 0.00),
('SEDAN', 60.00, 18.00, 2.50, 15.00, 85.00, 0.00),
('SUV', 85.00, 24.00, 3.00, 20.00, 120.00, 0.00);
