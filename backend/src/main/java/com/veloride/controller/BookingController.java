package com.veloride.controller;

import com.veloride.domain.entity.DriverLocation;
import com.veloride.repository.DriverLocationRepository;
import com.veloride.service.BookingService;
import com.veloride.service.location.LocationTrackingService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final DriverLocationRepository driverLocationRepository;

    public BookingController(BookingService bookingService,
                             DriverLocationRepository driverLocationRepository) {
        this.bookingService = bookingService;
        this.driverLocationRepository = driverLocationRepository;
    }

    @PostMapping
    public ResponseEntity<BookingService.BookingDto> createBooking(Authentication auth,
                                                                   @RequestBody BookingService.CreateBookingRequest req) {
        return ResponseEntity.ok(bookingService.createBooking(auth.getName(), req));
    }

    @GetMapping
    public ResponseEntity<List<BookingService.BookingDto>> listCustomerBookings(Authentication auth) {
        return ResponseEntity.ok(bookingService.getCustomerBookings(auth.getName()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BookingService.BookingDto> getBooking(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingForCustomer(auth.getName(), id));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<BookingService.BookingDto> cancelBooking(Authentication auth,
                                                                   @PathVariable Long id,
                                                                   @RequestBody(required = false) CancelRequest req) {
        String reason = req != null ? req.reason() : null;
        return ResponseEntity.ok(bookingService.cancelBooking(auth.getName(), id, reason));
    }

    @PostMapping("/{id}/payment/verify")
    public ResponseEntity<BookingService.PaymentDto> verifyPayment(Authentication auth,
                                                                   @PathVariable Long id,
                                                                   @RequestBody(required = false) VerifyPaymentRequest req) {
        String paymentId = req != null ? req.paymentId() : null;
        String signature = req != null ? req.signature() : null;
        return ResponseEntity.ok(bookingService.verifyPayment(auth.getName(), id, paymentId, signature));
    }

    @PostMapping("/{id}/share")
    public ResponseEntity<BookingService.TripShareDto> shareTrip(Authentication auth, @PathVariable Long id) {
        return ResponseEntity.ok(bookingService.createTripShare(auth.getName(), id));
    }

    @PostMapping("/{id}/rating")
    public ResponseEntity<BookingService.RatingDto> rateTrip(Authentication auth,
                                                             @PathVariable Long id,
                                                             @RequestBody RatingRequest req) {
        return ResponseEntity.ok(bookingService.submitRating(auth.getName(), id, req.score(), req.feedback()));
    }

    @PostMapping("/{id}/sos")
    public ResponseEntity<BookingService.EmergencyEventDto> triggerSos(Authentication auth,
                                                                       @PathVariable Long id,
                                                                       @RequestBody SosRequest req) {
        return ResponseEntity.ok(bookingService.triggerSos(auth.getName(), id, req.latitude(), req.longitude(), req.notes()));
    }

    @PostMapping("/{id}/lost-item")
    public ResponseEntity<BookingService.LostItemDto> reportLostItem(Authentication auth,
                                                                     @PathVariable Long id,
                                                                     @RequestBody LostItemRequest req) {
        return ResponseEntity.ok(bookingService.reportLostItem(auth.getName(), id, req.description(), req.contactPhone()));
    }

    @GetMapping("/lost-items")
    public ResponseEntity<List<BookingService.LostItemDto>> myLostItems(Authentication auth) {
        return ResponseEntity.ok(bookingService.getCustomerLostItems(auth.getName()));
    }

    @GetMapping("/{id}/driver-location")
    public ResponseEntity<LocationTrackingService.LocationBroadcastDto> getLatestDriverLocation(
            Authentication auth, @PathVariable Long id) {
        // Ownership validated inside getBookingForCustomer
        BookingService.BookingDto booking = bookingService.getBookingForCustomer(auth.getName(), id);
        if (booking.driver() == null) {
            return ResponseEntity.noContent().build();
        }
        return driverLocationRepository.findTopByBookingIdOrderByRecordedAtDesc(id)
                .map(loc -> ResponseEntity.ok(new LocationTrackingService.LocationBroadcastDto(
                        id, booking.driver().id(), loc.getLatitude(), loc.getLongitude(),
                        loc.getHeading(), loc.getSpeedKmh(), loc.getRecordedAt(), true)))
                .orElse(ResponseEntity.noContent().build());
    }

    public record CancelRequest(String reason) {}
    public record VerifyPaymentRequest(String paymentId, String signature) {}
    public record RatingRequest(int score, String feedback) {}
    public record SosRequest(Double latitude, Double longitude, String notes) {}
    public record LostItemRequest(String description, String contactPhone) {}
}
