package com.veloride.controller;

import com.veloride.domain.enums.BookingStatus;
import com.veloride.service.DriverService;
import com.veloride.service.BookingService;
import com.veloride.service.location.LocationTrackingService;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/driver")
public class DriverController {

    private final DriverService driverService;

    public DriverController(DriverService driverService) {
        this.driverService = driverService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DriverService.DriverDashboardDto> dashboard(Authentication auth) {
        return ResponseEntity.ok(driverService.getDashboard(auth.getName()));
    }

    @PostMapping("/availability")
    public ResponseEntity<Map<String, Boolean>> setAvailability(Authentication auth,
                                                                @RequestBody AvailabilityRequest req) {
        boolean online = driverService.setOnlineStatus(auth.getName(), req.online());
        return ResponseEntity.ok(Map.of("online", online));
    }

    @PostMapping("/bookings/{id}/accept")
    public ResponseEntity<BookingService.BookingDto> accept(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(driverService.acceptBooking(auth.getName(), id));
    }

    @PostMapping("/bookings/{id}/status")
    public ResponseEntity<BookingService.BookingDto> updateStatus(Authentication auth,
                                                                  @PathVariable Long id,
                                                                  @RequestBody StatusUpdateRequest req) {
        return ResponseEntity.ok(driverService.updateBookingStatus(auth.getName(), id, req.status(), req.ridePin()));
    }

    @PostMapping("/location")
    public ResponseEntity<LocationTrackingService.LocationBroadcastDto> updateLocationRest(
            Authentication auth, @RequestBody DriverLocationRequest req) {
        return ResponseEntity.ok(driverService.updateLocation(
                auth.getName(), req.bookingId(), req.latitude(), req.longitude(), req.heading(), req.speedKmh()));
    }

    @MessageMapping("/driver/location")
    public void updateLocationWs(DriverLocationRequest req, Principal principal) {
        if (principal != null) {
            driverService.updateLocation(
                    principal.getName(), req.bookingId(), req.latitude(), req.longitude(), req.heading(), req.speedKmh());
        }
    }

    public record AvailabilityRequest(boolean online) {}
    public record StatusUpdateRequest(BookingStatus status, String ridePin) {}
    public record DriverLocationRequest(Long bookingId, double latitude, double longitude, Double heading, Double speedKmh) {}
}
