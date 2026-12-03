package com.veloride.repository;

import com.veloride.domain.entity.FareRule;
import com.veloride.domain.enums.VehicleSubType;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface FareRuleRepository extends JpaRepository<FareRule, Long> {
    Optional<FareRule> findBySubType(VehicleSubType subType);
}
