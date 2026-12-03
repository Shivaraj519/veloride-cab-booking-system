package com.veloride.service.payment;

public record PaymentVerificationResult(
        boolean verified,
        String providerPaymentId,
        String message
) {}
