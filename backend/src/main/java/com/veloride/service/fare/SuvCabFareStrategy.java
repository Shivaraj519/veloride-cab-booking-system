package com.veloride.service.fare;

import com.veloride.domain.enums.VehicleSubType;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;

@Component
public class SuvCabFareStrategy extends AbstractFareStrategy {
    @Override
    public VehicleSubType supportedSubType() {
        return VehicleSubType.SUV;
    }

    @Override
    protected BigDecimal categoryMultiplier() {
        return new BigDecimal("1.05");
    }
}
