package com.veloride.service.location;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.entity.Driver;
import com.veloride.domain.entity.DriverLocation;
import com.veloride.domain.entity.TripSharingSession;
import com.veloride.domain.enums.BookingStatus;
import com.veloride.domain.exception.FareValidationException;
import com.veloride.domain.exception.RateLimitExceededException;
import com.veloride.domain.exception.ResourceNotFoundException;
import com.veloride.domain.exception.UnauthorizedActionException;
import com.veloride.repository.BookingRepository;
import com.veloride.repository.DriverLocationRepository;
import com.veloride.repository.DriverRepository;
import com.veloride.repository.TripSharingSessionRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class RealTimeLocationService implements LocationTrackingService {

    private final DriverRepository driverRepository;
    private final BookingRepository bookingRepository;
    private final DriverLocationRepository locationRepository;
    private final SimpMessagingTemplate messagingTemplate;
    private final long minUpdateIntervalMs;
    private final Map<Long, Instant> lastUpdateByDriver = new ConcurrentHashMap<>();

    public RealTimeLocationService(
            DriverRepository driverRepository,
            BookingRepository bookingRepository,
            DriverLocationRepository locationRepository,
            SimpMessagingTemplate messagingTemplate,
            @Value("${veloride.location.min-update-interval-ms:2000}") long minUpdateIntervalMs) {
        this.driverRepository = driverRepository;
        this.bookingRepository = bookingRepository;
        this.locationRepository = locationRepository;
        this.messagingTemplate = messagingTemplate;
        this.minUpdateIntervalMs = minUpdateIntervalMs;
    }

    @Override
    @Transactional
    public LocationBroadcastDto recordAndBroadcast(Long driverId, Long bookingId,
                                                     double latitude, double longitude,
                                                     Double heading, Double speedKmh) {
        if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new FareValidationException("Invalid GPS coordinates.");
        }

        Instant now = Instant.now();
        Instant prev = lastUpdateByDriver.get(driverId);
        if (prev != null && minUpdateIntervalMs > 0 && now.toEpochMilli() - prev.toEpochMilli() < minUpdateIntervalMs) {
            throw new RateLimitExceededException("Location updates are rate-limited.");
        }
        lastUpdateByDriver.put(driverId, now);

        Driver driver = driverRepository.findById(driverId)
                .orElseThrow(() -> new ResourceNotFoundException("Driver not found."));

        Booking booking = null;
        if (bookingId != null) {
            booking = bookingRepository.findById(bookingId)
                    .orElseThrow(() -> new ResourceNotFoundException("Booking not found."));
            if (booking.getDriver() == null || !booking.getDriver().getId().equals(driverId)) {
                throw new UnauthorizedActionException("Driver is not assigned to this booking.");
            }
            if (booking.getStatus() == BookingStatus.COMPLETED || booking.getStatus() == BookingStatus.CANCELLED) {
                throw new UnauthorizedActionException("Live tracking has ended for this booking.");
            }
        }

        DriverLocation loc = new DriverLocation();
        loc.setDriver(driver);
        loc.setBooking(booking);
        loc.setLatitude(latitude);
        loc.setLongitude(longitude);
        loc.setHeading(heading);
        loc.setSpeedKmh(speedKmh);
        loc.setRecordedAt(now);
        locationRepository.save(loc);

        LocationBroadcastDto dto = new LocationBroadcastDto(
                booking != null ? booking.getId() : null,
                driverId,
                latitude,
                longitude,
                heading,
                speedKmh,
                now,
                booking != null
        );

        if (booking != null) {
            messagingTemplate.convertAndSend("/topic/bookings/" + booking.getId() + "/location", dto);
        }

        return dto;
    }
}
