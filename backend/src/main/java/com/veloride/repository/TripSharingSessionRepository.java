package com.veloride.repository;

import com.veloride.domain.entity.TripSharingSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TripSharingSessionRepository extends JpaRepository<TripSharingSession, Long> {
    Optional<TripSharingSession> findByShareToken(String shareToken);
}
