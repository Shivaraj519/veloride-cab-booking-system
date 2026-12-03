package com.veloride.service.payment;

public record PaymentInitiationResult(
        String providerName,
        String orderId,
        boolean simulationMode
) {}
