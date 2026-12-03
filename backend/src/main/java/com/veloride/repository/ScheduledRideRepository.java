package com.veloride.repository;

import com.veloride.domain.entity.*;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface ScheduledRideRepository extends JpaRepository<ScheduledRide, Long> {
    List<ScheduledRide> findByDispatchedFalseAndScheduledForBefore(Instant cutoff);
}
