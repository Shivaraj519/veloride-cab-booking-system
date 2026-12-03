package com.veloride.domain.entity;

import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import jakarta.persistence.*;

/**
 * Abstract Vehicle hierarchy using JPA SINGLE_TABLE inheritance.
 */
@Entity
@Table(name = "vehicles")
@Inheritance(strategy = InheritanceType.SINGLE_TABLE)
@DiscriminatorColumn(name = "vehicle_type", discriminatorType = DiscriminatorType.STRING)
public abstract class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id", nullable = false, unique = true)
    private Driver driver;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private VehicleCategory category;

    @Enumerated(EnumType.STRING)
    @Column(name = "sub_type", nullable = false, length = 32)
    private VehicleSubType subType;

    @Column(name = "registration_number", nullable = false, unique = true, length = 32)
    private String registrationNumber;

    @Column(name = "model_name", nullable = false, length = 100)
    private String modelName;

    @Column(nullable = false, length = 40)
    private String color;

    @Column(nullable = false)
    private int capacity;

    @Column(name = "helmet_included", nullable = false)
    private boolean helmetIncluded;

    @Column(name = "ac_available", nullable = false)
    private boolean acAvailable;

    @Column(nullable = false)
    private boolean active = true;

    protected Vehicle() {
    }

    protected Vehicle(Driver driver, VehicleCategory category, VehicleSubType subType,
                      String registrationNumber, String modelName, String color,
                      int capacity, boolean helmetIncluded, boolean acAvailable) {
        this.driver = driver;
        this.category = category;
        this.subType = subType;
        this.registrationNumber = registrationNumber;
        this.modelName = modelName;
        this.color = color;
        this.capacity = capacity;
        this.helmetIncluded = helmetIncluded;
        this.acAvailable = acAvailable;
    }

    public abstract String getVehicleSummary();

    public Long getId() { return id; }
    public Driver getDriver() { return driver; }
    public void setDriver(Driver driver) { this.driver = driver; }
    public VehicleCategory getCategory() { return category; }
    public VehicleSubType getSubType() { return subType; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public int getCapacity() { return capacity; }
    public boolean isHelmetIncluded() { return helmetIncluded; }
    public boolean isAcAvailable() { return acAvailable; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
