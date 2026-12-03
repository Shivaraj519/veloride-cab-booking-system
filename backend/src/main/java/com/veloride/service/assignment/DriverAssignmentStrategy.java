package com.veloride.service.assignment;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.entity.Driver;
import java.util.Optional;

public interface DriverAssignmentStrategy {
    Optional<Driver> findBestDriver(Booking booking);
}
