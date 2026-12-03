package com.veloride.repository;

import com.veloride.domain.entity.EmergencyEvent;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface EmergencyEventRepository extends JpaRepository<EmergencyEvent, Long> {
    List<EmergencyEvent> findAllByOrderByCreatedAtDesc();
}
