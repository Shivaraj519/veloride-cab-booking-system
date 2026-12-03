package com.veloride.service.fare;

import java.math.BigDecimal;

public record FareBreakdown(
        BigDecimal baseFare,
        BigDecimal distanceCharge,
        BigDecimal timeCharge,
        BigDecimal platformFee,
        BigDecimal discountAmount,
        BigDecimal totalFare
) {}
