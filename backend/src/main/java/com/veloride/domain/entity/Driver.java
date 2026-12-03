package com.veloride.domain.entity;

import com.veloride.domain.enums.DriverAccountStatus;
import com.veloride.domain.enums.UserRole;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "drivers")
@PrimaryKeyJoinColumn(name = "id")
public class Driver extends User {

    @Column(name = "license_number", nullable = false, unique = true, length = 64)
    private String licenseNumber;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_status", nullable = false, length = 32)
    private DriverAccountStatus accountStatus = DriverAccountStatus.APPROVED;

    @Column(name = "is_online", nullable = false)
    private boolean online = false;

    @Column(name = "current_workload", nullable = false)
    private int currentWorkload = 0;

    @Column(name = "rating_avg", nullable = false, precision = 3, scale = 2)
    private BigDecimal ratingAvg = new BigDecimal("5.00");

    @Column(name = "completed_rides_count", nullable = false)
    private int completedRidesCount = 0;

    @OneToOne(mappedBy = "driver", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Vehicle vehicle;

    protected Driver() {
    }

    public Driver(String fullName, String email, String phone, String passwordHash, String licenseNumber) {
        super(fullName, email, phone, passwordHash, UserRole.DRIVER);
        this.licenseNumber = licenseNumber;
    }

    @Override
    public String getDashboardPath() {
        return "/driver";
    }

    public boolean isEligibleForDispatch() {
        return isActive() && accountStatus == DriverAccountStatus.APPROVED && online && currentWorkload == 0 && vehicle != null && vehicle.isActive();
    }

    public void incrementWorkload() {
        this.currentWorkload++;
    }

    public void decrementWorkload() {
        if (this.currentWorkload > 0) {
            this.currentWorkload--;
        }
    }

    public void recordCompletedRide(int newRatingScore) {
        int prevCount = this.completedRidesCount;
        BigDecimal total = this.ratingAvg.multiply(BigDecimal.valueOf(prevCount)).add(BigDecimal.valueOf(newRatingScore));
        this.completedRidesCount = prevCount + 1;
        this.ratingAvg = total.divide(BigDecimal.valueOf(this.completedRidesCount), 2, java.math.RoundingMode.HALF_UP);
    }

    public String getLicenseNumber() { return licenseNumber; }
    public void setLicenseNumber(String licenseNumber) { this.licenseNumber = licenseNumber; }
    public DriverAccountStatus getAccountStatus() { return accountStatus; }
    public void setAccountStatus(DriverAccountStatus accountStatus) { this.accountStatus = accountStatus; }
    public boolean isOnline() { return online; }
    public void setOnline(boolean online) { this.online = online; }
    public int getCurrentWorkload() { return currentWorkload; }
    public void setCurrentWorkload(int currentWorkload) { this.currentWorkload = currentWorkload; }
    public BigDecimal getRatingAvg() { return ratingAvg; }
    public int getCompletedRidesCount() { return completedRidesCount; }
    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
}
