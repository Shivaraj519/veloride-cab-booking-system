package com.veloride.domain.entity;

import com.veloride.domain.enums.BookingStatus;
import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import com.veloride.domain.exception.InvalidStateTransitionException;
import com.veloride.domain.exception.UnauthorizedActionException;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;

/**
 * Core Booking aggregate composing Customer, Driver, Vehicle, Payment, RidePreference, and Rating.
 * Enforces state machine transitions and Ride PIN verification.
 */
@Entity
@Table(name = "bookings")
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "booking_code", nullable = false, unique = true, length = 32)
    private String bookingCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    private Driver driver;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_category", nullable = false, length = 24)
    private VehicleCategory vehicleCategory;

    @Enumerated(EnumType.STRING)
    @Column(name = "vehicle_sub_type", nullable = false, length = 32)
    private VehicleSubType vehicleSubType;

    @Column(name = "pickup_address", nullable = false)
    private String pickupAddress;

    @Column(name = "pickup_lat", nullable = false)
    private double pickupLat;

    @Column(name = "pickup_lng", nullable = false)
    private double pickupLng;

    @Column(name = "destination_address", nullable = false)
    private String destinationAddress;

    @Column(name = "destination_lat", nullable = false)
    private double destinationLat;

    @Column(name = "destination_lng", nullable = false)
    private double destinationLng;

    @Column(name = "distance_km", nullable = false, precision = 8, scale = 2)
    private BigDecimal distanceKm;

    @Column(name = "duration_minutes", nullable = false)
    private int durationMinutes;

    @Column(name = "distance_estimated", nullable = false)
    private boolean distanceEstimated;

    @Column(name = "base_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal baseFare;

    @Column(name = "distance_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal distanceCharge;

    @Column(name = "time_charge", nullable = false, precision = 10, scale = 2)
    private BigDecimal timeCharge;

    @Column(name = "platform_fee", nullable = false, precision = 10, scale = 2)
    private BigDecimal platformFee;

    @Column(name = "discount_amount", nullable = false, precision = 10, scale = 2)
    private BigDecimal discountAmount = BigDecimal.ZERO;

    @Column(name = "total_fare", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalFare;

    @Column(name = "split_count", nullable = false)
    private int splitCount = 1;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private BookingStatus status;

    @Column(name = "ride_pin", nullable = false, length = 6)
    private String ridePin;

    @Column(name = "cancellation_reason")
    private String cancellationReason;

    @Column(name = "scheduled_at")
    private Instant scheduledAt;

    @Column(name = "accepted_at")
    private Instant acceptedAt;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "cancelled_at")
    private Instant cancelledAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private RidePreference preference;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Payment payment;

    @OneToOne(mappedBy = "booking", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private Rating rating;

    @PrePersist
    protected void onCreate() {
        Instant now = Instant.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public void assignDriver(Driver driver, Vehicle vehicle) {
        if (this.status != BookingStatus.REQUESTED && this.status != BookingStatus.SCHEDULED) {
            throw new InvalidStateTransitionException("Cannot assign driver when booking is in state " + this.status);
        }
        this.driver = driver;
        this.vehicle = vehicle;
        this.status = BookingStatus.ACCEPTED;
        this.acceptedAt = Instant.now();
    }

    public void transitionTo(BookingStatus targetStatus, String providedPin) {
        if (!this.status.canTransitionTo(targetStatus)) {
            throw new InvalidStateTransitionException(
                    "Invalid booking status transition from " + this.status + " to " + targetStatus);
        }
        if (targetStatus == BookingStatus.IN_PROGRESS) {
            if (providedPin == null || !this.ridePin.equals(providedPin.trim())) {
                throw new UnauthorizedActionException("Invalid Ride PIN. Please verify the 4-digit PIN with the customer.");
            }
            this.startedAt = Instant.now();
        } else if (targetStatus == BookingStatus.COMPLETED) {
            this.completedAt = Instant.now();
        } else if (targetStatus == BookingStatus.ACCEPTED) {
            this.acceptedAt = Instant.now();
        }
        this.status = targetStatus;
    }

    public void cancel(String reason) {
        if (!this.status.canTransitionTo(BookingStatus.CANCELLED)) {
            throw new InvalidStateTransitionException("Cannot cancel booking in status " + this.status);
        }
        this.status = BookingStatus.CANCELLED;
        this.cancellationReason = reason;
        this.cancelledAt = Instant.now();
    }

    public BigDecimal getSplitFareAmount() {
        int divisor = Math.max(1, this.splitCount);
        return this.totalFare.divide(BigDecimal.valueOf(divisor), 2, RoundingMode.HALF_UP);
    }

    public Long getId() { return id; }
    public String getBookingCode() { return bookingCode; }
    public void setBookingCode(String bookingCode) { this.bookingCode = bookingCode; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public Driver getDriver() { return driver; }
    public void setDriver(Driver driver) { this.driver = driver; }
    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }
    public VehicleCategory getVehicleCategory() { return vehicleCategory; }
    public void setVehicleCategory(VehicleCategory vehicleCategory) { this.vehicleCategory = vehicleCategory; }
    public VehicleSubType getVehicleSubType() { return vehicleSubType; }
    public void setVehicleSubType(VehicleSubType vehicleSubType) { this.vehicleSubType = vehicleSubType; }
    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }
    public double getPickupLat() { return pickupLat; }
    public void setPickupLat(double pickupLat) { this.pickupLat = pickupLat; }
    public double getPickupLng() { return pickupLng; }
    public void setPickupLng(double pickupLng) { this.pickupLng = pickupLng; }
    public String getDestinationAddress() { return destinationAddress; }
    public void setDestinationAddress(String destinationAddress) { this.destinationAddress = destinationAddress; }
    public double getDestinationLat() { return destinationLat; }
    public void setDestinationLat(double destinationLat) { this.destinationLat = destinationLat; }
    public double getDestinationLng() { return destinationLng; }
    public void setDestinationLng(double destinationLng) { this.destinationLng = destinationLng; }
    public BigDecimal getDistanceKm() { return distanceKm; }
    public void setDistanceKm(BigDecimal distanceKm) { this.distanceKm = distanceKm; }
    public int getDurationMinutes() { return durationMinutes; }
    public void setDurationMinutes(int durationMinutes) { this.durationMinutes = durationMinutes; }
    public boolean isDistanceEstimated() { return distanceEstimated; }
    public void setDistanceEstimated(boolean distanceEstimated) { this.distanceEstimated = distanceEstimated; }
    public BigDecimal getBaseFare() { return baseFare; }
    public void setBaseFare(BigDecimal baseFare) { this.baseFare = baseFare; }
    public BigDecimal getDistanceCharge() { return distanceCharge; }
    public void setDistanceCharge(BigDecimal distanceCharge) { this.distanceCharge = distanceCharge; }
    public BigDecimal getTimeCharge() { return timeCharge; }
    public void setTimeCharge(BigDecimal timeCharge) { this.timeCharge = timeCharge; }
    public BigDecimal getPlatformFee() { return platformFee; }
    public void setPlatformFee(BigDecimal platformFee) { this.platformFee = platformFee; }
    public BigDecimal getDiscountAmount() { return discountAmount; }
    public void setDiscountAmount(BigDecimal discountAmount) { this.discountAmount = discountAmount; }
    public BigDecimal getTotalFare() { return totalFare; }
    public void setTotalFare(BigDecimal totalFare) { this.totalFare = totalFare; }
    public int getSplitCount() { return splitCount; }
    public void setSplitCount(int splitCount) { this.splitCount = Math.max(1, splitCount); }
    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }
    public String getRidePin() { return ridePin; }
    public void setRidePin(String ridePin) { this.ridePin = ridePin; }
    public String getCancellationReason() { return cancellationReason; }
    public Instant getScheduledAt() { return scheduledAt; }
    public void setScheduledAt(Instant scheduledAt) { this.scheduledAt = scheduledAt; }
    public Instant getAcceptedAt() { return acceptedAt; }
    public Instant getStartedAt() { return startedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public Instant getCancelledAt() { return cancelledAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public RidePreference getPreference() { return preference; }
    public void setPreference(RidePreference preference) { this.preference = preference; }
    public Payment getPayment() { return payment; }
    public void setPayment(Payment payment) { this.payment = payment; }
    public Rating getRating() { return rating; }
    public void setRating(Rating rating) { this.rating = rating; }
}
