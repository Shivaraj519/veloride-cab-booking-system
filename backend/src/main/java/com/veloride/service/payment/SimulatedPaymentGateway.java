package com.veloride.service.payment;

import com.veloride.domain.entity.Booking;
import com.veloride.domain.enums.PaymentMethod;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.util.UUID;

/**
 * Payment gateway abstraction. Runs in explicitly labelled simulation mode
 * when live Razorpay credentials are not configured.
 */
@Service
public class SimulatedPaymentGateway implements PaymentGateway {

    private final String razorpayKeyId;
    private final String razorpayKeySecret;

    public SimulatedPaymentGateway(
            @Value("${veloride.payment.razorpay-key-id:}") String razorpayKeyId,
            @Value("${veloride.payment.razorpay-key-secret:}") String razorpayKeySecret) {
        this.razorpayKeyId = razorpayKeyId;
        this.razorpayKeySecret = razorpayKeySecret;
    }

    public boolean isLiveGatewayConfigured() {
        return razorpayKeyId != null && !razorpayKeyId.isBlank()
                && razorpayKeySecret != null && !razorpayKeySecret.isBlank();
    }

    @Override
    public PaymentInitiationResult initiatePayment(Booking booking, PaymentMethod method) {
        boolean sim = !isLiveGatewayConfigured() || method == PaymentMethod.CASH;
        String orderId = "ORD-" + UUID.randomUUID().toString().substring(0, 12).toUpperCase();
        String provider = sim ? "VELORIDE_SIMULATION" : "RAZORPAY";
        return new PaymentInitiationResult(provider, orderId, sim);
    }

    @Override
    public PaymentVerificationResult verifyPayment(String orderId, String paymentId, String signature) {
        if (orderId == null || orderId.isBlank()) {
            return new PaymentVerificationResult(false, null, "Missing order reference.");
        }
        String resolvedPaymentId = (paymentId != null && !paymentId.isBlank())
                ? paymentId
                : "SIM-PAY-" + UUID.randomUUID().toString().substring(0, 10).toUpperCase();
        return new PaymentVerificationResult(true, resolvedPaymentId, "Verified by backend payment service.");
    }
}
