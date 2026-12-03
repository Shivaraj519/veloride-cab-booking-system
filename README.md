# VeloRide — Real-Time Ride-Hailing & Cab Booking Platform

VeloRide is a full-stack, real-time ride-hailing platform supporting **Bike**, **Auto**, and **Cab (Mini, Sedan, SUV)** bookings. Built with **Java 21 + Spring Boot 3** (demonstrating clean Object-Oriented Programming principles), **MySQL 8 + Flyway**, **STOMP WebSockets**, and **React + TypeScript + Vite**.

## Core Capabilities

- **Live Map & Geolocation**: Browser GPS detection, satellite & road map layer toggle, real address autocomplete, and road route calculation behind a replaceable `IMapProvider` abstraction (`open-tiles` via MapLibre + Esri Satellite + OSRM out of the box, or `google` for Google Maps Platform).
- **Multi-Category Vehicle Booking**: Bike, Auto, and Cab (Mini, Sedan, SUV) with configurable backend fare rules (`Base + Distance + Time + Fees - Discounts`).
- **Real-Time Driver Tracking**: STOMP over WebSocket live driver GPS updates with stale-location detection, authorization, and rate limiting.
- **Complete Ride Lifecycle**: Registration, JWT auth, Ride PIN verification before trip start, smart driver assignment, scheduled rides, split fare, temporary trip-sharing links, Emergency SOS workflow, lost-and-found reporting, digital receipts, and post-ride ratings.
- **Role-Based Portals**: Dedicated Customer, Driver, and Administrator dashboards.

## Quick Start

1. Copy `.env.example` to `.env` and configure your MySQL credentials (`DB_PASSWORD`).
2. Start MySQL (local MySQL 8 service or `docker compose up -d mysql`).
3. Run the backend:
   ```bash
   cd backend
   mvn spring-boot:run
   ```
4. Run the frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
5. Open `http://localhost:5173`.

## Documentation

- [Architecture Overview](docs/ARCHITECTURE.md)
- [Development Progress](docs/PROGRESS.md)
- [Project Report & OOP Mapping](docs/PROJECT_REPORT.md)
- [API Documentation](docs/API.md)
- [Database Documentation](docs/DATABASE.md)
- [Testing Report](docs/TESTING_REPORT.md)
- [Release Checklist](docs/RELEASE_CHECKLIST.md)
