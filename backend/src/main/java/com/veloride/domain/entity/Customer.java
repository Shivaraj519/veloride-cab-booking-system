package com.veloride.domain.entity;

import com.veloride.domain.enums.PaymentMethod;
import com.veloride.domain.enums.UserRole;
import jakarta.persistence.*;

@Entity
@Table(name = "customers")
@PrimaryKeyJoinColumn(name = "id")
public class Customer extends User {

    @Column(name = "emergency_contact_name", length = 120)
    private String emergencyContactName;

    @Column(name = "emergency_contact_phone", length = 24)
    private String emergencyContactPhone;

    @Enumerated(EnumType.STRING)
    @Column(name = "default_payment_method", nullable = false, length = 32)
    private PaymentMethod defaultPaymentMethod = PaymentMethod.CASH;

    protected Customer() {
    }

    public Customer(String fullName, String email, String phone, String passwordHash) {
        super(fullName, email, phone, passwordHash, UserRole.CUSTOMER);
    }

    @Override
    public String getDashboardPath() {
        return "/book";
    }

    public String getEmergencyContactName() { return emergencyContactName; }
    public void setEmergencyContactName(String emergencyContactName) { this.emergencyContactName = emergencyContactName; }
    public String getEmergencyContactPhone() { return emergencyContactPhone; }
    public void setEmergencyContactPhone(String emergencyContactPhone) { this.emergencyContactPhone = emergencyContactPhone; }
    public PaymentMethod getDefaultPaymentMethod() { return defaultPaymentMethod; }
    public void setDefaultPaymentMethod(PaymentMethod defaultPaymentMethod) { this.defaultPaymentMethod = defaultPaymentMethod; }
}
