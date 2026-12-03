package com.veloride.service.fare;

import com.veloride.domain.enums.VehicleSubType;
import org.springframework.stereotype.Component;

@Component
public class MiniCabFareStrategy extends AbstractFareStrategy {
    @Override
    public VehicleSubType supportedSubType() {
        return VehicleSubType.MINI;
    }
}
