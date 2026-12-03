package com.veloride.service.fare;

import com.veloride.domain.entity.FareRule;
import com.veloride.domain.exception.FareValidationException;
import java.math.BigDecimal;
import java.math.RoundingMode;

/**
 * Template-method abstract fare calculator enforcing positive inputs and minimum fare rules.
 */
public abstract class AbstractFareStrategy implements FareCalculationStrategy {

    protected BigDecimal categoryMultiplier() {
        return BigDecimal.ONE;
    }

    @Override
    public FareBreakdown calculate(FareRule rule, BigDecimal distanceKm, int durationMinutes) {
        if (distanceKm == null || distanceKm.compareTo(BigDecimal.ZERO) <= 0) {
            throw new FareValidationException("Distance must be greater than zero km.");
        }
        if (durationMinutes < 1) {
            throw new FareValidationException("Estimated duration must be at least 1 minute.");
        }

        BigDecimal base = rule.getBaseFare().setScale(2, RoundingMode.HALF_UP);
        BigDecimal distCharge = distanceKm.multiply(rule.getPerKmRate())
                .multiply(categoryMultiplier())
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal timeCharge = BigDecimal.valueOf(durationMinutes)
                .multiply(rule.getPerMinuteRate())
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal fee = rule.getBookingFee().setScale(2, RoundingMode.HALF_UP);

        BigDecimal subtotal = base.add(distCharge).add(timeCharge).add(fee);
        BigDecimal discount = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        if (rule.getDiscountPercent() != null && rule.getDiscountPercent().compareTo(BigDecimal.ZERO) > 0) {
            discount = subtotal.multiply(rule.getDiscountPercent())
                    .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        }

        BigDecimal total = subtotal.subtract(discount);
        if (total.compareTo(rule.getMinimumFare()) < 0) {
            total = rule.getMinimumFare().setScale(2, RoundingMode.HALF_UP);
        }

        return new FareBreakdown(base, distCharge, timeCharge, fee, discount, total.setScale(2, RoundingMode.HALF_UP));
    }
}
