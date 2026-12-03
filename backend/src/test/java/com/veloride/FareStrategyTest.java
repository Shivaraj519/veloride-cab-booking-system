package com.veloride;

import com.veloride.domain.entity.FareRule;
import com.veloride.domain.enums.VehicleSubType;
import com.veloride.domain.exception.FareValidationException;
import com.veloride.service.fare.*;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class FareStrategyTest {

    private FareRule rule(VehicleSubType type, String base, String perKm, String perMin, String fee, String min) {
        FareRule r = new FareRule();
        r.setSubType(type);
        r.setBaseFare(new BigDecimal(base));
        r.setPerKmRate(new BigDecimal(perKm));
        r.setPerMinuteRate(new BigDecimal(perMin));
        r.setBookingFee(new BigDecimal(fee));
        r.setMinimumFare(new BigDecimal(min));
        r.setDiscountPercent(BigDecimal.ZERO);
        return r;
    }

    @Test
    void bikeAndSuvStrategiesApplyPolymorphicRules() {
        FareStrategyFactory factory = new FareStrategyFactory(List.of(
                new BikeFareStrategy(),
                new AutoFareStrategy(),
                new MiniCabFareStrategy(),
                new SedanCabFareStrategy(),
                new SuvCabFareStrategy()
        ));

        FareBreakdown bike = factory.getStrategy(VehicleSubType.BIKE)
                .calculate(rule(VehicleSubType.BIKE, "20", "8", "1", "5", "25"), new BigDecimal("5.00"), 15);
        assertEquals(new BigDecimal("80.00"), bike.totalFare());

        FareBreakdown suv = factory.getStrategy(VehicleSubType.SUV)
                .calculate(rule(VehicleSubType.SUV, "85", "24", "3", "20", "120"), new BigDecimal("10.00"), 20);
        // 85 + (10 * 24 * 1.05 = 252) + (20 * 3 = 60) + 20 = 417.00
        assertEquals(new BigDecimal("417.00"), suv.totalFare());
    }

    @Test
    void rejectsNonPositiveDistance() {
        BikeFareStrategy bike = new BikeFareStrategy();
        FareRule r = rule(VehicleSubType.BIKE, "20", "8", "1", "5", "25");
        assertThrows(FareValidationException.class, () -> bike.calculate(r, BigDecimal.ZERO, 10));
    }
}
