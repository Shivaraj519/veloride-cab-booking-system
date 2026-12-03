package com.veloride.domain.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "ride_preferences")
public class RidePreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "booking_id", nullable = false, unique = true)
    private Booking booking;

    @Column(name = "quiet_ride", nullable = false)
    private boolean quietRide;

    @Column(name = "extra_luggage", nullable = false)
    private boolean extraLuggage;

    @Column(name = "ac_preferred", nullable = false)
    private boolean acPreferred = true;

    @Column(name = "accessibility_needed", nullable = false)
    private boolean accessibilityNeeded;

    @Column(name = "pickup_instructions")
    private String pickupInstructions;

    public Long getId() { return id; }
    public Booking getBooking() { return booking; }
    public void setBooking(Booking booking) { this.booking = booking; }
    public boolean isQuietRide() { return quietRide; }
    public void setQuietRide(boolean quietRide) { this.quietRide = quietRide; }
    public boolean isExtraLuggage() { return extraLuggage; }
    public void setExtraLuggage(boolean extraLuggage) { this.extraLuggage = extraLuggage; }
    public boolean isAcPreferred() { return acPreferred; }
    public void setAcPreferred(boolean acPreferred) { this.acPreferred = acPreferred; }
    public boolean isAccessibilityNeeded() { return accessibilityNeeded; }
    public void setAccessibilityNeeded(boolean accessibilityNeeded) { this.accessibilityNeeded = accessibilityNeeded; }
    public String getPickupInstructions() { return pickupInstructions; }
    public void setPickupInstructions(String pickupInstructions) { this.pickupInstructions = pickupInstructions; }
}
