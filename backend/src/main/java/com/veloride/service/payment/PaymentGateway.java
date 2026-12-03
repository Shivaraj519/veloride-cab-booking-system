package com.veloride.service.payment;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.enums.PaymentMethod;

public interface PaymentGateway {
    PaymentInitiationResult initiatePayment(Booking booking, PaymentMethod method);
    PaymentVerificationResult verifyPayment(String orderId, String paymentId, String signature);
}
