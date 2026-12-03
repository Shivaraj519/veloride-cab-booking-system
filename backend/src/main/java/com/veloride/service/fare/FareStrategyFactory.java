package com.veloride.service.fare;

import com.veloride.domain.enums.VehicleSubType;
import com.veloride.domain.exception.ResourceNotFoundException;
import org.springframework.stereotype.Component;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Component
public class FareStrategyFactory {

    private final Map<VehicleSubType, FareCalculationStrategy> strategies = new EnumMap<>(VehicleSubType.class);

    public FareStrategyFactory(List<FareCalculationStrategy> strategyList) {
        for (FareCalculationStrategy strategy : strategyList) {
            strategies.put(strategy.supportedSubType(), strategy);
        }
    }

    public FareCalculationStrategy getStrategy(VehicleSubType subType) {
        FareCalculationStrategy strategy = strategies.get(subType);
        if (strategy == null) {
            throw new ResourceNotFoundException("No fare strategy configured for " + subType);
        }
        return strategy;
    }
}
