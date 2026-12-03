package com.veloride.service;

import com.veloride.domain.enums.VehicleSubType;
import org.springframework.stereotype.Service;

@Service
public class RideRecommendationService {

    public VehicleSubType recommend(int passengers, boolean extraLuggage, boolean accessibilityNeeded, String budgetTier) {
        if (passengers >= 5) {
            return VehicleSubType.SUV;
        }
        if (accessibilityNeeded || extraLuggage) {
            return passengers >= 4 ? VehicleSubType.SUV : VehicleSubType.SEDAN;
        }
        if (passengers <= 1 && "LOW".equalsIgnoreCase(budgetTier)) {
            return VehicleSubType.BIKE;
        }
        if (passengers <= 3 && !"PREMIUM".equalsIgnoreCase(budgetTier)) {
            return VehicleSubType.AUTO;
        }
        if ("PREMIUM".equalsIgnoreCase(budgetTier)) {
            return VehicleSubType.SEDAN;
        }
        return VehicleSubType.MINI;
    }
}
