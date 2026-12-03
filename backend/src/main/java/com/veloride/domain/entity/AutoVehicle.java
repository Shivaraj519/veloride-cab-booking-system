package com.veloride.domain.entity;

import com.veloride.domain.enums.VehicleCategory;
import com.veloride.domain.enums.VehicleSubType;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;

@Entity
@DiscriminatorValue("AUTO")
public class AutoVehicle extends Vehicle {

    protected AutoVehicle() {
    }

    public AutoVehicle(Driver driver, String registrationNumber, String modelName, String color) {
        super(driver, VehicleCategory.AUTO, VehicleSubType.AUTO, registrationNumber, modelName, color, 3, false, false);
    }

    @Override
    public String getVehicleSummary() {
        return getColor() + " " + getModelName() + " (Auto-Rickshaw, Up to 3 Passengers)";
    }
}
