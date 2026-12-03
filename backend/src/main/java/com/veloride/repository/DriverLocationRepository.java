package com.veloride.repository;

import com.veloride.domain.entity.DriverLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface DriverLocationRepository extends JpaRepository<DriverLocation, Long> {
    Optional<DriverLocation> findTopByDriverIdOrderByRecordedAtDesc(Long driverId);
    Optional<DriverLocation> findTopByBookingIdOrderByRecordedAtDesc(Long bookingId);
}
