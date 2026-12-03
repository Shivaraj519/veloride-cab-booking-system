package com.veloride.domain.entity;

import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("BIKE")
public class BikeVehicle extends Vehicle {

    protected BikeVehicle() {
    }

    public BikeVehicle(Driver driver, String registrationNumber, String modelName, String color) {
        super(driver, VehicleCategory.BIKE, VehicleSubType.BIKE, registrationNumber, modelName, color, 1, true, false);
    }

    @Override
    public String getVehicleSummary() {
        return getColor() + " " + getModelName() + " (Two-Wheeler, Helmet Provided)";
    }
}
