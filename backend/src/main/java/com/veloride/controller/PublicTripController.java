package com.veloride.controller;

import com.veloride.service.BookingService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/public/trip")
public class PublicTripController {

    private final BookingService bookingService;

    public PublicTripController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    @GetMapping("/{token}")
    public ResponseEntity<BookingService.PublicTripViewDto> getSharedTrip(@PathVariable String token) {
        return ResponseEntity.ok(bookingService.getPublicSharedTrip(token));
    }
}
