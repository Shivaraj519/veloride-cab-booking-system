package com.veloride.service.assignment;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.entity.Driver;
import com.veloride.domain.entity.DriverLocation;
import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.repository.DriverLocationRepository;
import com.veloride.repository.DriverRepository;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

/**
 * Selects the best eligible driver by availability, vehicle subtype, workload,
 * recent GPS proximity, and rating priority.
 */
@Service
public class SmartDriverAssignmentStrategy implements DriverAssignmentStrategy {

    private final DriverRepository driverRepository;
    private final DriverLocationRepository locationRepository;

    public SmartDriverAssignmentStrategy(DriverRepository driverRepository,
                                         DriverLocationRepository locationRepository) {
        this.driverRepository = driverRepository;
        this.locationRepository = locationRepository;
    }

    @Override
    public Optional<Driver> findBestDriver(Booking booking) {
        List<Driver> candidates = driverRepository.findAvailableDriversForSubType(
                DriverAccountStatus.APPROVED, booking.getVehicleSubType());

        if (candidates.isEmpty()) {
            return Optional.empty();
        }

        Instant freshCutoff = Instant.now().minus(10, ChronoUnit.MINUTES);

        return candidates.stream()
                .filter(Driver::isEligibleForDispatch)
                .min(Comparator.comparingDouble(driver -> scoreCandidate(driver, booking, freshCutoff)));
    }

    private double scoreCandidate(Driver driver, Booking booking, Instant freshCutoff) {
        double workloadPenalty = driver.getCurrentWorkload() * 100.0;
        double ratingBonus = (5.0 - driver.getRatingAvg().doubleValue()) * 2.0;

        Optional<DriverLocation> latestLoc = locationRepository.findTopByDriverIdOrderByRecordedAtDesc(driver.getId());
        if (latestLoc.isPresent() && latestLoc.get().getRecordedAt().isAfter(freshCutoff)) {
            double distKm = haversineKm(
                    latestLoc.get().getLatitude(), latestLoc.get().getLongitude(),
                    booking.getPickupLat(), booking.getPickupLng());
            return distKm + workloadPenalty + ratingBonus;
        }

        return 50.0 + workloadPenalty + ratingBonus;
    }

    public static double haversineKm(double lat1, double lon1, double lat2, double lon2) {
        final double r = 6371.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return r * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}
