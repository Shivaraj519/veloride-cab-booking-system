package com.veloride.service.fare;

import com.veloride.domain.entity.FareRule;
import com.veloride.domain.enums.VehicleSubType;
import java.math.BigDecimal;

public interface FareCalculationStrategy {
    VehicleSubType supportedSubType();
    FareBreakdown calculate(FareRule rule, BigDecimal distanceKm, int durationMinutes);
}
